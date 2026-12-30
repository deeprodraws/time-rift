// Chapter 27, talk: Mexico City, late in 2000. A muralist and you ask an old caretaker for the blank wall of his building.
// Facts: Stearns 27.1.1 (pages 793 and 794), figure 27.4 (page 795), "Murals and Posters" (page 796) and 23.2.2 (page 709). The caretaker, the wall and the talk are invented.
import { rng, sh } from '../../../fight/paint.js';
import { part } from '../talk.js';

const LINE = '#150c18', W = 480, H = 270;

// ---------- people ----------
// a knitted vest over a work shirt with an open collar; the sleeves are the shirt
const vest = (q, { m, d2, shirt, skin, trim }) => {
  const v = trim, vd = sh(v, -0.9);
  q.P(LINE, m([[-27, 9], [-9, 4], [0, 38], [9, 4], [27, 9], [31, 100], [-31, 100]])); q.P(vd, m([[-26, 10], [-10, 6], [-1, 38], [-1, 100], [-30, 100], [-28, 40]])); q.P(v, m([[-15, 22], [-6, 26], [0, 40], [10, 6], [26, 10], [28, 40], [30, 100], [-13, 100]]));
  for (let y = 48; y < 90; y += 6) q.P(vd, m([[-12, y], [28, y], [28, y + 1], [-12, y + 1]])); q.P(sh(v, 0.6), m([[20, 10], [26, 11], [29, 60], [26, 60]])); q.P(d2, m([[0, 40], [1, 40], [1, 100], [0, 100]]));
  for (const y of [52, 64, 76]) q.R(LINE, ...m([[3, y]])[0], 3, 3);
  q.P(shirt, m([[-9, 3], [9, 3], [0, 37]])); q.P(sh(shirt, -1), m([[-9, 3], [-2, 3], [-1, 35]])); q.P(sh(skin, -0.9), m([[-7, 0], [7, 0], [0, 16]])); q.P(shirt, m([[8, 0], [14, 6], [7, 18], [0, 13]])); q.P(sh(shirt, -1), m([[-8, 0], [-14, 6], [-7, 18], [0, 13]]));
};
// blue overalls with paint on them
const overalls = (q, { m, trim }) => { q.P(LINE, m([[-15, 13], [-10, 13], [-9, 30], [11, 30], [12, 13], [17, 13], [18, 100], [-18, 100]])); q.P(sh(trim, -0.9), m([[-14, 13], [-11, 13], [-10, 31], [0, 31], [0, 100], [-17, 100]])); q.P(trim, m([[-3, 31], [12, 31], [13, 13], [16, 13], [17, 100], [-3, 100]])); };
const CARETAKER = { key: 'plazaman', skin: '#a56e4b', hair: '#c6bfb8', browC: '#a69e98', coat: '#c3b9a2', shirt: '#d9d0ba', trim: '#5c6e5e', style: 'bald', beard: 'moustache', beardC: '#cfc8c0', old: true, clothes: vest, build: 0.95 };
const MURALIST = { key: 'plazaartist', skin: '#c08a60', hair: '#2a1c22', coat: '#b85a40', trim: '#4a648c', style: 'long', soft: true, ear: '#d8b050', clothes: overalls };

// ---------- a courtyard in bright morning sun: an old stone arcade, and one long blank wall ----------
const WX = 222, WY = 44, WW = 258, WH = 122;
const ROOM = {
  key: 'plazawall',
  back(p) {
    const { R, P, E } = p, r = rng(14); const SKY = ['#4d87ae', '#5f97b8', '#78a9c2', '#94bccb'];
    for (let y = 0; y < 90; y++) R(SKY[Math.min(3, Math.max(0, Math.floor((y - 26) / 9)))], 0, y, W, 1);
    // red volcanic stone, a cornice, two arches with deep shade behind them
    R('#8e5a4c', 0, 50, 214, 130); for (let y = 58; y < 180; y += 11) { R('#7a4a42', 0, y, 214, 1); for (let x = (y % 2) * 14; x < 214; x += 28) R('#7a4a42', x, y, 1, 11); } for (let i = 0; i < 80; i++) R(i % 2 ? '#9e6856' : '#825046', r() * 210, 60 + r() * 116, 3 + r() * 9, 2);
    R(LINE, 0, 43, 217, 9); R('#c0a48a', 0, 44, 216, 7); R('#dcc4a4', 0, 44, 216, 2); R('#94786a', 0, 49, 216, 2); for (let x = 4; x < 214; x += 10) R('#94786a', x, 51, 5, 3);
    for (const x of [48, 160]) {
      const arch = (col, q) => { E(col, x, 100, 34 - q, 34 - q); R(col, x - 34 + q, 100, 68 - q * 2, 80); }; arch(LINE, -7); arch('#c0a48a', -6); arch('#94786a', -1); arch('#2c2232', 0);
      R('#dcc4a4', x + 36, 100, 4, 80); R('#a88c78', x - 40, 100, 5, 80); for (let k = 0; k < 9; k++) { const a = Math.PI + (k + 0.5) * Math.PI / 9; P('#94786a', [[x + Math.cos(a) * 34, 100 + Math.sin(a) * 34], [x + Math.cos(a) * 40, 100 + Math.sin(a) * 40], [x + Math.cos(a + 0.03) * 40, 100 + Math.sin(a + 0.03) * 40], [x + Math.cos(a + 0.06) * 34, 100 + Math.sin(a + 0.06) * 34]]); }
      R('#b09480', x - 41, 98, 8, 4); R('#dcc4a4', x + 34, 98, 8, 4); R('#3a2c3a', x - 34, 162, 68, 18);
    }
    // inside the left arch: a green door
    R(LINE, 28, 96, 34, 84); R('#3f5a50', 29, 97, 32, 83); R('#2e443f', 29, 97, 10, 83); R('#567468', 58, 97, 2, 83); for (const y of [104, 142]) for (const x of [33, 47]) { R('#263a38', x, y, 10, 30); R('#567468', x, y + 29, 10, 1); } R('#c8a050', 45, 138, 2, 4);
    // the end of the arcade, and the top of the wall with tiles
    R(LINE, 214, 44, 1, 136); R('#7a4a42', 208, 54, 6, 126);

  },
  // the morning sun climbs down the stone
  light({ P, R }) { P('#c4826a', [[84, 54], [208, 54], [208, 180], [199, 180], [199, 96], [190, 74], [170, 62], [150, 62], [130, 74], [121, 92], [121, 180], [89, 180], [89, 90], [80, 72]]); for (let y = 58; y < 180; y += 11) { R('#a86a58', 121 - 32, y, 32, 1); R('#a86a58', 199, y, 9, 1); } R('#f0dcb8', 0, 44, 216, 3); R('#f0dcb8', 197, 102, 3, 78); R('#f0dcb8', 85, 102, 3, 78); },
  shut(p) { wall(p); const { R, P } = p, r = rng(4); // fresh white plaster, a ladder and a scaffold waiting
    for (let i = 0; i < 46; i++) R(i % 3 ? '#ddd3c0' : '#c9bda9', WX + r() * WW, WY + 6 + r() * (WH - 10), 8 + r() * 26, 1); P('#c2b5a4', [[WX, WY + 4], [WX + 34, WY + 4], [WX + 6, WY + WH], [WX, WY + WH]]); scaffold(p); },
  open(p) { wall(p); mural(p); },
  chair(p) {
    const { P, E } = p;
    // a clay pot with a plant beside the other arch
    for (const [a, b, c] of [[196, 148, 9], [188, 154, 8], [204, 154, 8], [197, 157, 9]]) { E('#33533e', a, b, c, c * 0.8); E('#5e8450', a + 2, b - 2, c * 0.6, c * 0.4); } P(LINE, [[184, 162], [209, 162], [206, 181], [187, 181]]); P('#a8604a', [[185, 163], [208, 163], [205, 181], [188, 181]]); P('#7c4440', [[185, 163], [193, 163], [194, 181], [188, 181]]);
  },
  // a plank on trestles with the paints
  desk_(p) {
    const { R, P } = p, r = rng(15); R(LINE, 0, 177, W, 93); for (let i = 0; i < 3; i++) { const y = 178 + i * 16, c = ['#a07e5c', '#957352', '#886849'][i]; R(c, 0, y, W, 15); R('#c4a078', 0, y, W, 1); R('#5e4438', 0, y + 15, W, 1); for (let k = 0; k < 20; k++) R(k % 2 ? '#b08c66' : '#7e5e48', r() * W, y + 2 + r() * 11, 14 + r() * 40, 1); }
    for (const [x, y, c, w] of [[126, 186, '#b0483c', 7], [222, 184, '#d0a03c', 9], [206, 214, '#3c6a8c', 6], [300, 200, '#b0483c', 8], [410, 188, '#4c7a50', 9], [360, 214, '#d0a03c', 7]]) { p.E(c, x, y, w, 2); R(c, x + w, y + 1, 3, 1); }
    R(LINE, 0, 226, W, 44); R('#4a3a40', 0, 227, W, 43); R('#5e4a4c', 0, 227, W, 5); for (const x of [20, 196, 462]) { P(LINE, [[x, 226], [x + 14, 226], [x + 6, 270], [x - 10, 270]]); P('#886849', [[x + 1, 227], [x + 13, 227], [x + 5, 270], [x - 8, 270]]); }
    // the sketch, and pots of paint
    P(LINE, [[74, 190], [130, 187], [138, 220], [68, 222]]); P('#e0d4ba', [[75, 191], [129, 188], [136, 219], [70, 221]]); P('#b8a78e', [[75, 191], [82, 191], [78, 221], [70, 221]]); for (const pts of [[[84, 214], [96, 200], [108, 214]], [[104, 214], [114, 198], [128, 213]]]) P('#8c7a6c', pts); p.E('#c07850', 118, 196, 4, 4); for (let i = 0; i < 5; i++) R('#6a4a44', 84 + i * 9, 208, 4, 8);
    const pot = (x, y, c, s = 1) => part(p, W, H, ({ P: Q, E, R: S }, cut) => { Q('#8b8790', [[x - 10 * s, y - 18 * s], [x + 10 * s, y - 18 * s], [x + 10 * s, y], [x - 10 * s, y]]); E('#8b8790', x, y, 10 * s, 3); E('#8b8790', x, y - 18 * s, 10 * s, 3); cut(); S('#625e6c', x - 11, y - 18 * s, 7, 24); S('#b8b2b4', x + 6 * s, y - 16 * s, 2, 18 * s); E(sh(c, -1), x, y - 18 * s, 8 * s, 2.4); E(c, x + 1, y - 18 * s, 6 * s, 1.6); S(c, x - 2, y - 16 * s, 3, 8); S(sh(c, -0.8), x + 2, y - 16 * s, 1, 4); });
    pot(20, 214, '#b0483c'); pot(46, 210, '#d0a03c', 0.9); pot(34, 224, '#3c6a8c'); pot(164, 216, '#4c7a50'); pot(188, 208, '#d9cdb4', 0.9);
    P(LINE, [[146, 222], [184, 218], [184, 222], [146, 225]]); P('#c49a66', [[147, 223], [174, 220], [174, 222], [147, 224]]); R('#8b8790', 174, 219, 5, 3); R('#b0483c', 179, 218, 6, 4);
  },
};
function wall(p) { // the wall of the next building, whitewashed, with a tiled edge and the paving under it
  const { R } = p; R(LINE, WX - 6, WY - 4, W, 180); R('#d3c8b4', WX - 5, WY, W, WH); R('#e8dfcc', W - 60, WY, 60, WH); R('#dcd2be', W - 100, WY, 40, WH); R('#a8563f', WX - 5, WY - 3, W, 5); for (let x = WX - 5; x < W; x += 7) { R('#c9785a', x + 3, WY - 3, 3, 5); R('#7a3c36', x, WY - 3, 1, 5); } R('#8a7c74', WX - 5, WY + 2, W, 2);
  R('#9a7a66', WX - 5, WY + WH, W, 14); R('#b8947a', WX - 5, WY + WH, W, 1); for (let x = WX; x < W; x += 24) R('#7c5e54', x, WY + WH + 1, 1, 13);
}
function scaffold({ R, P }) {
  const pole = (x, y, h) => { R(LINE, x - 1, y - 1, 5, h + 2); R('#8a6a50', x, y, 3, h); R('#c4a078', x + 2, y, 1, h); };
  for (const x of [262, 344, 426]) pole(x, 62, 114); for (const y of [92, 136]) { R(LINE, 254, y - 1, 184, 6); R('#a8845e', 255, y, 182, 4); R('#d4b084', 255, y, 182, 1); }
  P(LINE, [[264, 134], [267, 134], [345, 98], [342, 97]]); P('#8a6a50', [[265, 133], [267, 133], [344, 98], [342, 98]]);
  // a ladder
  for (const d of [0, 14]) { P(LINE, [[388 + d, 86], [392 + d, 86], [380 + d, 178], [375 + d, 178]]); P('#b08a62', [[389 + d, 87], [391 + d, 87], [379 + d, 178], [376 + d, 178]]); } for (let i = 0; i < 9; i++) { R(LINE, 389 - i * 1.4, 95 + i * 9, 14, 3); R('#d4b084', 390 - i * 1.4, 96 + i * 9, 12, 1); }
}
// the finished picture: the land and its farmers on the left, the city and its voters on the right, one sun over both
function mural(p) {
  const M = document.createElement('canvas'); M.width = WW; M.height = WH; const c = M.getContext('2d'), R = (col, x, y, w, h) => { c.fillStyle = col; c.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };
  const poly = (col, pts) => { let a = 1e9, b = -1e9; for (const q of pts) { a = Math.min(a, q[1]); b = Math.max(b, q[1]); } for (let y = Math.floor(a); y < b; y++) { const xs = []; pts.forEach(([x1, y1], i) => { const [x2, y2] = pts[(i + 1) % pts.length], yy = y + 0.5; if ((y1 <= yy) !== (y2 <= yy)) xs.push(x1 + (yy - y1) / (y2 - y1) * (x2 - x1)); }); xs.sort((q, w) => q - w); for (let i = 0; i + 1 < xs.length; i += 2) R(col, xs[i], y, xs[i + 1] - xs[i], 1); } };
  const disc = (col, x, y, q) => { for (let j = -q; j < q; j++) { const w = Math.sqrt(q * q - (j + 0.5) ** 2); R(col, x - w, y + j, w * 2, 1); } }, r = rng(77);
  R('#c8743f', 0, 0, WW, WH); for (let i = 0; i < 18; i++) { const a = Math.PI + i * Math.PI / 17, b = a + Math.PI / 34; poly(i % 2 ? '#dc9048' : '#d4843f', [[129, 58], [129 + Math.cos(a) * 200, 58 + Math.sin(a) * 200], [129 + Math.cos(b) * 200, 58 + Math.sin(b) * 200]]); } disc('#8c3c34', 129, 54, 27); disc('#e8b450', 129, 54, 25); disc('#f4d47c', 129, 54, 18);
  // mountains and fields; houses and towers
  poly('#5c3c50', [[0, 66], [34, 34], [66, 62], [90, 50], [118, 74], [0, 80]]); poly('#7c5060', [[34, 34], [66, 62], [90, 50], [118, 74], [60, 76]]); poly('#4c6a48', [[0, 72], [60, 66], [129, 74], [129, 122], [0, 122]]); poly('#6c8a50', [[0, 84], [70, 74], [129, 82], [129, 88], [60, 82], [0, 92]]);
  for (const [x, w, h, k] of [[146, 16, 40, 0], [164, 20, 58, 1], [186, 15, 34, 2], [203, 22, 52, 0], [227, 14, 40, 1], [242, 18, 62, 2]]) { const col = ['#7c4440', '#3f5a74', '#8a6a48'][k]; R('#2c1e2c', x - 1, 84 - h, w + 2, h + 40); R(col, x, 85 - h, w, h + 40); R(sh(col, 0.8), x + w - 4, 85 - h, 4, h + 40); for (let b = 90 - h; b < 84; b += 6) for (let a = x + 2; a < x + w - 5; a += 4) R(r() < 0.5 ? '#f0cc74' : sh(col, -1), a, b, 2, 3); }
  // corn between the two halves
  for (const x of [8, 26, 118, 136]) { R('#2f4a38', x, 56, 3, 62); for (const [a, b] of [[-3, 52], [0, 49], [3, 52]]) R('#e0b860', x + 1 + a, b, 1, 7); for (const s of [-1, 1]) for (const y of [70, 84, 98]) poly(s < 0 ? '#3f6444' : '#86a858', [[x + 1, y + 8], [x + 1 + s * 11, y - 4], [x + 1 + s * 13, y + 2], [x + 1, y + 13]]); R('#2f4a38', x + 2, 71, 7, 14); R('#ecc65a', x + 3, 69, 5, 13); R('#f8e08c', x + 6, 70, 2, 11); R('#86a858', x + 3, 78, 5, 6); }
  // people, big and simple: farmers with hats, and city people holding up their ballots
  const man = (x, s, coat, skin, hat, up) => { const y = 122 - s, w = s * 0.34, h = s * 0.2, L = '#2c1e2c'; const body = [[x - w, 124], [x - w, y + s * 0.5], [x - w * 0.6, y + s * 0.4], [x + w * 0.6, y + s * 0.4], [x + w, y + s * 0.5], [x + w, 124]]; poly(L, body.map(([a, b]) => [a + Math.sign(a - x) * 1.4, b - 1.4])); poly(sh(coat, -0.9), body); poly(coat, [[x - w * 0.3, 124], [x - w * 0.1, y + s * 0.4], [x + w * 0.6, y + s * 0.4], [x + w, y + s * 0.5], [x + w, 124]]);
    if (up) { poly(L, [[x + w - 4, y + s * 0.62], [x + w - 1, y + s * 0.42], [x + w + 1, y - 1], [x + w + 8, y - 1], [x + w + 7, y + s * 0.62]]); poly(coat, [[x + w - 3, y + s * 0.6], [x + w, y + s * 0.42], [x + w + 2, y + 6], [x + w + 7, y + 6], [x + w + 6, y + s * 0.6]]); R(skin, x + w + 2, y, 5, 6); R(L, x + w - 3, y - 14, 15, 14); R('#f0e6cc', x + w - 2, y - 13, 13, 12); R('#8c3c34', x + w + 1, y - 9, 7, 1); R('#8c3c34', x + w + 1, y - 6, 5, 1); }
    R(L, x - h - 1, y + s * 0.02, h * 2 + 2, s * 0.44); R(sh(skin, -1), x - h, y + s * 0.03, h * 2, s * 0.4); R(skin, x - h * 0.2, y + s * 0.03, h * 1.2, s * 0.4); R(L, x - h * 0.7, y + s * 0.2, h * 0.5, 2); R(L, x + h * 0.3, y + s * 0.2, h * 0.5, 2); R(L, x - h * 0.3, y + s * 0.33, h * 0.8, 1);
    if (hat) { poly(L, [[x - h * 2.5, y + s * 0.12], [x - h * 1.1, y + 1], [x - h * 0.8, y - s * 0.16], [x + h * 0.8, y - s * 0.16], [x + h * 1.1, y + 1], [x + h * 2.5, y + s * 0.12]]); poly('#e4c888', [[x - h * 2.2, y + s * 0.09], [x - h, y + 1], [x - h * 0.7, y - s * 0.14], [x + h * 0.7, y - s * 0.14], [x + h, y + 1], [x + h * 2.2, y + s * 0.09]]); poly('#a8844e', [[x - h * 2.2, y + s * 0.09], [x - h, y + 1], [x - h * 0.7, y - s * 0.14], [x - h * 0.1, y - s * 0.14], [x - h * 0.2, y + s * 0.09]]); }
    else { R('#2a1a22', x - h - 1, y - 1, h * 2 + 2, s * 0.1); if (hat === null) { R('#2a1a22', x - h - 2, y, 3, s * 0.42); R('#2a1a22', x + h - 1, y, 3, s * 0.42); } } };
  man(48, 56, '#e0d4b8', '#8c5438', true); man(94, 50, '#b8503c', '#a4683f', true); man(70, 42, '#3f6a80', '#9c6040', null); man(154, 44, '#c89a3c', '#b07a50', null, true); man(188, 54, '#e0d4b8', '#8c5438', false, true); man(222, 46, '#8a4a5c', '#a4683f', null, true);
  R('#5c3a34', 0, 0, WW, 2); R('#5c3a34', 0, WH - 2, WW, 2); p.c.drawImage(M, WX, WY + 4);
}

export const SCENE = {
  kind: 'talk', who: CARETAKER, friend: MURALIST, room: ROOM, keepOrder: true, ending: 'stay', steps: ['doubt', 'scowl', 'away', 'sad', 'give'],
  title: 'A Wall for Everyone',
  goal: 'Mexico City, 2000: ask for a wall to paint',
  intro: 'I paint murals, huge pictures on walls. He looks after this building. Help me ask.',
  items: [
    { // 23.2.2: Rivera and Orozco, murals on public buildings to inform, convince and entertain; 27, Visualizing the Past: murals expensive and slow
      say: 'Pictures are for museums. Why paint them on my wall?',
      tip: 'After our revolution of 1910, painters used public walls to tell everybody our story.',
      replies: [
        { t: 'So that everybody can see our story.', ok: true, back: 'My father once showed me such a wall.' },
        { t: 'So that only rich people see it.', back: 'Rich people? They never walk through here.' },
        { t: 'Because nobody looks at walls.', back: 'Then you would only waste your paint.' },
      ],
      why: 'Diego Rivera and José Clemente Orozco were two famous mural painters.',
    },
    { // 27.1.1: the PRI ruled from the 1940s; corruption and a lack of social improvement; many believed little remained of the principles of 1910
      say: 'The revolution of 1910 is long over. We won. What is left to say?',
      tip: 'One party has ruled since the 1940s. Many say it forgot the promises of 1910.',
      replies: [
        { t: 'Many promises were not kept.', ok: true, back: 'Hm. My village is still waiting for some.' },
        { t: 'Every promise has been kept.', back: 'Then there is nothing left to paint.' },
        { t: 'That party lost power in the 1940s.', back: 'Lost? That is when its long rule began.' },
      ],
      why: 'That party, the PRI, kept Mexico calm. But officials took dirty money.',
    },
    { // 27.1.1 and figure 27.4: the Zapatistas, Chiapas, 1994, "no land, no work ... no education"
      say: 'But who is still angry today? I see nobody.',
      tip: 'In 1994 rebels rose up in the poor south. They said: no land, no work, no schools.',
      replies: [
        { t: 'The poor people of the south.', ok: true, back: 'The south, yes. It was on the radio for days.' },
        { t: 'Nobody. The south has all it needs.', back: 'Then my wall can stay white.' },
        { t: 'Rich people who want more land.', back: 'The rich? They have land enough already.' },
      ],
      why: 'They were called Zapatistas, after Zapata, a farmers\' hero of 1910.',
    },
    { // 27.1.1: Vicente Fox, July 2000, the first opposition candidate elected (figure 27.3); PRI voted back in 2012
      say: 'Paint what you like. Nothing changes. The same party always wins.',
      tip: 'Not this year! In July the voters picked a president from another party.',
      replies: [
        { t: 'This year another party won.', ok: true, back: 'I voted too. All right. Paint that as well!' },
        { t: 'Yes, the same party won in July.', back: 'You see? Nothing ever changes here.' },
        { t: 'There was no vote this year.', back: 'There was. I stood in line for it.' },
      ],
      why: 'The new president was Vicente Fox. In 2012 voters brought the PRI back.',
    },
  ],
  end: 'Mexico City: the blank wall tells a story',
  learn: [
    'Murals are slow and cost a lot, but a whole city can see them.',
    'One party, the PRI, ruled Mexico from the 1940s until the vote of 2000',
    'In 1994 the Zapatistas rose up in the poor south for land, work and schools',
    'After 1910 painters like Rivera told Mexico\'s story on public walls',
  ],
};

// Pictures for the spice monopoly game, painted once. Light comes from the
// upper left: lit tops and left sides, shadows down and to the right.
import { tex, hash, sh } from './art.js';

export const SEA = { x: 44, y: 62, w: 392, h: 146 };

const INK = '#120a18';

// The whole sea, with the shallows around each island baked in.
export function paintSea(scene, isles) {
  tex(scene, 'c16_mono_sea', SEA.w, SEA.h, ({ R, A, c }) => {
    const { w, h } = SEA;
    // deep water, lighter towards the far top, banded with a dithered edge
    const BANDS = ['#3f8a98', '#347c90', '#2c6e88', '#25617e', '#1f5474', '#1a4868', '#163e5c'];
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const t = y / h * (BANDS.length - 1) + (((x + y * 2) % 4) - 1.5) * 0.12 + Math.sin(x / 31 + y / 9) * 0.18;
      R(BANDS[Math.max(0, Math.min(BANDS.length - 1, Math.round(t)))], x, y);
    }
    // swell: a light crest with its shadow, longer and stronger nearer the eye
    for (let i = 0; i < 150; i++) {
      const x = Math.floor(hash(i, 1, 9) * w), y = 18 + Math.floor(hash(i, 2, 9) * (h - 22)), l = 4 + Math.floor(y / h * 9 + hash(i, 3, 9) * 3);
      A('#9ad4d0', 0.16 + y / h * 0.2, x + 2, y, l - 4, 1);
      A('#9ad4d0', 0.14 + y / h * 0.16, x, y + 1, 3, 1); A('#9ad4d0', 0.14 + y / h * 0.16, x + l - 3, y + 1, 3, 1);
      A('#08243c', 0.3, x + 2, y + 2, l - 2, 1);
    }
    // reefs and shallows round every island
    const ring = (col, cx, cy, rx, ry, a) => {
      c.globalAlpha = a; c.fillStyle = col;
      for (let y = -ry - 2; y <= ry + 2; y++) for (let x = -rx - 3; x <= rx + 3; x++) {
        const d = Math.hypot(x / rx, y / ry) + (hash(cx + x >> 2, cy + y >> 1, 5) - 0.5) * 0.2;
        if (d < 1 || (d < 1.09 && (x + y) % 2)) c.fillRect(cx + x, cy + y, 1, 1);
      }
      c.globalAlpha = 1;
    };
    for (const [ix, iy] of isles) {
      const cx = ix - SEA.x, cy = iy - SEA.y + 4;
      ring('#0c2c46', cx + 6, cy + 6, 42, 19, 0.5);
      ring('#2f8f92', cx, cy, 43, 19, 0.75);
      ring('#46aa9e', cx, cy + 1, 37, 15, 0.85);
      ring('#86cdb4', cx, cy + 1, 32, 12, 0.75);
    }
    // the wooden shelf the gauges stand on
    R('#3a2418', 0, 0, w, 17); R('#5a3a24', 0, 0, w, 14); R('#7a5434', 0, 0, w, 2);
    for (let i = 0; i < 90; i++) A(i % 2 ? '#2a1810' : '#8a6440', 0.5, hash(i, 4, 3) * w, 3 + hash(i, 5, 3) * 9, 6 + hash(i, 6, 3) * 16, 1);
    for (const x of [130, 262]) { R('#2a1810', x, 0, 1, 14); R('#8a6440', x + 1, 0, 1, 14); }
    for (const x of [3, 124, 134, 256, 266, 386]) { R('#c8a060', x, 6, 2, 2); R(INK, x + 1, 8, 2, 1); }
    A(INK, 0.35, 0, 17, w, 2); A(INK, 0.18, 0, 19, w, 2);
    // gilt frame with a shadow just inside it
    A(INK, 0.3, 2, 17, 3, h - 19); A(INK, 0.2, 2, h - 5, w - 4, 3);
    for (const [col, d] of [['#e8b84a', 0], ['#8a5a22', 1], [INK, 2]]) {
      R(col, d, h - 1 - d, w - d * 2, 1); R(col, w - 1 - d, d, 1, h - d * 2); R(d ? col : '#ffe6a0', d, d, w - d * 2, 1); R(d ? col : '#ffe6a0', d, d, 1, h - d * 2);
    }
  }, { noLine: true });
}

// a round leafy clump: dark underside, bright upper left
function clump({ E }, x, y, rx, ry, col = '#2f7a44') {
  E(sh(col, -1.4), x + 1, y + 2, rx, ry);
  E(col, x, y, rx, ry);
  E(sh(col, 0.9), x - rx * 0.3, y - ry * 0.35, rx * 0.55, ry * 0.5);
  E(sh(col, 1.8), x - rx * 0.45, y - ry * 0.5, rx * 0.2, ry * 0.2);
}

function palm(p, x, y, lean) {
  const { R, A } = p;
  A('#2a1408', 0.3, x + 1, y - 1, 10, 3);
  for (let i = 0; i < 17; i++) { const bx = x + Math.round(lean * (i / 17) ** 2 * 7); R('#6a4228', bx, y - i, 2, 1); R('#a8784a', bx, y - i, 1, 1); if (i % 3 === 0) R('#4a2c1a', bx, y - i, 2, 1); }
  const tx = x + lean * 7, ty = y - 17;
  for (const [dx, dy, col] of [[-1, 0.5, '#1f6038'], [1, 0.6, '#1a5432'], [-1, -0.3, '#3a8a48'], [1, -0.2, '#2f7a40'], [-0.3, -0.8, '#4aa054']])
    for (let i = 0; i < 10; i++) { const lx = tx + dx * i, ly = ty + dy * i * 0.6 + (i * i) / 22; R(col, lx, ly, 2, 2); R(sh(col, -1), lx, ly + 2, 1, 1); }
  R('#8a5a30', tx - 1, ty + 1, 3, 2);
}

// sand with a shaded bank, grass above it and speckled grain
function land(p) {
  const { R, E } = p;
  E('#6a4630', 40, 36, 32, 12);           // wet foot of the bank
  E('#a8784a', 40, 34, 32, 12);
  E('#d8b074', 39, 31, 31, 11);
  E('#f0d49a', 36, 29, 25, 8);
  E('#d8b074', 40, 31, 24, 8);
  for (let i = 0; i < 46; i++) R(i % 3 ? '#b88c58' : '#fce8b8', 14 + hash(i, 1, 4) * 52, 25 + hash(i, 2, 4) * 17);
  E('#24583a', 40, 29, 23, 8);            // grass
  E('#38804a', 38, 27, 21, 7);
  E('#4c9852', 33, 25, 12, 4);
}

function rock({ E }, x, y, r) { E('#3a3a52', x + 1, y + 1, r, r * 0.7); E('#7a7890', x, y, r, r * 0.7); E('#b8b4c4', x - 1, y - 1, r * 0.45, r * 0.35); }

function hut({ R, A }, x, y) {
  A('#1a0c2a', 0.35, x + 3, y - 1, 13, 3);
  R('#8a5a34', x, y - 7, 11, 7); R('#b88050', x, y - 7, 6, 7); R('#2a1810', x + 4, y - 4, 3, 4);
  for (let i = 0; i < 6; i++) { R('#c89048', x - 2 + i, y - 8 - i, 15 - i * 2, 1); R('#8a5a2a', x + 5.5, y - 8 - i, 7.5 - i, 1); }
  R('#e8b868', x + 3, y - 13, 5, 1);
}

export function paintMonopolyArt(scene) {
  // three islands, each with room in front for a spice tree
  [[[20, 24, 8], [29, 20, 7], [58, 24, 8]], [[22, 22, 9], [52, 20, 8], [61, 26, 7]], [[18, 27, 7], [47, 19, 9], [57, 22, 7]]].forEach((bush, v) => {
    tex(scene, 'c16_mono_isle' + v, 80, 52, p => {
      land(p);
      if (v === 0) palm(p, 56, 27, 1);
      if (v === 1) { palm(p, 20, 28, -1); palm(p, 27, 25, -0.4); }
      if (v === 2) hut(p, 50, 30);
      for (const [x, y, r] of bush) clump(p, x, y, r, r * 0.7, v === 1 ? '#2c7452' : '#2f7a44');
      rock(p, 14 + v * 2, 37, 4); rock(p, 64 - v * 3, 36, 3); rock(p, 20 + v * 3, 40, 2);
    });
  });

  // the Dutch island: a stone fort with a tower, a jetty and stacked crates
  tex(scene, 'c16_mono_fort', 80, 62, p => {
    const { R, A } = p;
    p.c.translate(0, 10);
    land(p);
    clump(p, 17, 26, 8, 6); clump(p, 63, 26, 7, 5);
    A('#1a0c2a', 0.35, 30, 29, 36, 6);
    R('#8a8a9c', 25, 16, 30, 16); R('#b4b2c0', 25, 16, 20, 16); R('#dcd8e0', 25, 16, 30, 2);
    for (let y = 21; y < 32; y += 4) { R('#6a687e', 25, y, 30, 1); for (let x = 27 + (y % 8); x < 54; x += 8) R('#6a687e', x, y - 3, 1, 3); }
    for (let x = 25; x < 55; x += 6) { R('#c8c4d0', x, 13, 4, 3); R('#8a8a9c', x + 3, 13, 1, 3); }
    R('#9a98aa', 34, 4, 13, 14); R('#c4c0cc', 34, 4, 8, 14); R('#c8262c', 32, 1, 17, 4); R('#e86050', 32, 1, 10, 2); R('#8a1c24', 41, 3, 8, 2);
    R('#2a1c28', 38, 9, 4, 5); R('#2a1c28', 36, 24, 8, 8); R('#2a1c28', 37, 22, 6, 2); R('#6a4228', 37, 25, 6, 7); R('#e8b84a', 41, 28, 1, 2);
    for (let i = 0; i < 4; i++) { R('#8a5a34', 56 + i * 5, 36 + i, 5, 3); R('#c89060', 56 + i * 5, 36 + i, 5, 1); R('#3a2418', 58 + i * 5, 39 + i, 1, 4); }
    for (const [x, y] of [[20, 32], [27, 34], [23, 27]]) { R('#a8743f', x, y, 7, 6); R('#d8a468', x, y, 7, 2); R('#6a4228', x + 3, y, 1, 6); }
  });
  for (const k of [0, 1]) tex(scene, 'c16_mono_flag' + k, 20, 22, ({ R }) => {
    R('#3a2418', 1, 1, 2, 21); R('#ffd75e', 0, 0, 4, 2);
    ['#e8802e', '#f4f1e8', '#2f5fa8'].forEach((col, i) => { for (let x = 0; x < 14; x++) { const d = Math.round(Math.sin(x / 2.4 + k * 3) * (x / 8)); R(col, 3 + x, 3 + i * 3 + d, 1, 3); if (Math.sin(x / 2.4 + k * 3 + 1) < -0.3) R(sh(col, -0.8), 3 + x, 3 + i * 3 + d, 1, 3); } });
  });

  // the spice tree: a shoot, then a bushy tree, then one heavy with red fruit
  [0, 1, 2].forEach(stage => tex(scene, 'c16_mono_tree' + stage, 32, 36, p => {
    const { R, A, E } = p;
    E('#1a0c2a', 19, 33, stage ? 11 : 6, 3, 0.35);
    R('#5a3622', 15, stage ? 20 : 27, 3, stage ? 13 : 6); R('#a8743f', 15, stage ? 20 : 27, 1, stage ? 13 : 6);
    if (!stage) { clump(p, 13, 26, 4, 3, '#5aa84a'); clump(p, 20, 24, 4, 3, '#5aa84a'); return; }
    const col = stage === 2 ? '#3f8a44' : '#4c9c48';
    clump(p, 10, 19, 7, 6, col); clump(p, 23, 19, 7, 6, col); clump(p, 16, 12, 10, 8, col);
    for (let i = 0; i < 22; i++) R(i % 2 ? '#8ac860' : '#1f5434', 7 + hash(i, 1, 8) * 18, 7 + hash(i, 2, 8) * 17, 2, 1);
    if (stage === 2) for (const [x, y] of [[9, 17], [14, 9], [21, 13], [24, 21], [15, 19]]) { E('#8a1420', x + 1, y + 1, 2.4, 2.4); E('#e8343c', x, y, 2.2, 2.2); A('#ffd0a0', 1, x - 1, y - 1, 1, 1); }
  }));

  // our ship: a tall-sterned merchantman with two bellied sails
  tex(scene, 'c16_mono_ship', 46, 42, p => {
    const { R } = p;
    R('#3a2418', 16, 4, 2, 26); R('#3a2418', 30, 8, 2, 22); R('#3a2418', 36, 26, 9, 1);
    const sail = (x, y, w, h) => { for (let j = 0; j < h; j++) { const belly = Math.round(Math.sin((j + 0.5) / h * Math.PI) * 3); R('#f8f0dc', x + belly, y + j, w, 1); R('#d0c0a4', x + belly + w - 4, y + j, 4, 1); R('#fffaf0', x + belly + 1, y + j, 3, 1); if (j % 5 === 4) R('#c8b494', x + belly, y + j, w, 1); } };
    sail(9, 8, 14, 16); sail(25, 11, 11, 13);
    R('#e8802e', 18, 1, 9, 2); R('#f4f1e8', 18, 3, 9, 1); R('#2f5fa8', 18, 4, 8, 2);
    R('#6a3e24', 3, 25, 10, 6); R('#8a5a34', 3, 25, 10, 2); R('#ffd75e', 5, 28, 2, 2); R('#ffd75e', 9, 28, 2, 2);
    for (let j = 0; j < 8; j++) R(j < 2 ? '#c89060' : j < 5 ? '#8a5230' : '#5a3020', 4 + j, 30 + j, 38 - j * 2 - (j > 3 ? j - 3 : 0), 1);
    R('#e8b84a', 6, 32, 33, 1); for (let x = 12; x < 34; x += 6) R(INK, x, 34, 2, 2);
  });
  // a rival trader's boat with a woven sail
  tex(scene, 'c16_mono_rival', 34, 30, ({ R }) => {
    R('#3a2418', 15, 3, 2, 20);
    for (let j = 0; j < 16; j++) { R('#d87840', 17, 3 + j, 14 - Math.abs(j - 5), 1); R('#a85028', 17, 3 + j, 3, 1); if (j % 4 === 3) R('#f0a860', 17, 3 + j, 14 - Math.abs(j - 5), 1); }
    for (let j = 0; j < 6; j++) R(j < 2 ? '#c89060' : '#6a4228', 3 + j * 2, 22 + j, 28 - j * 4, 1);
    R('#c89060', 1, 19, 3, 3); R('#c89060', 30, 19, 3, 3);
  });
  tex(scene, 'c16_mono_foam', 6, 4, ({ R }) => { R('#e8fcf4', 1, 1, 4, 2); R('#e8fcf4', 0, 2, 1, 1); R('#bfe4e0', 5, 1, 1, 1); }, { noLine: true });
  tex(scene, 'c16_mono_glint', 7, 7, ({ A }) => { A('#ffffff', 1, 3, 1, 1, 5); A('#ffffff', 1, 1, 3, 5, 1); A('#ffffff', 0.5, 2, 2, 3, 3); }, { noLine: true });
  tex(scene, 'c16_mono_bit', 3, 3, ({ R }) => { R('#ffffff', 0, 0, 3, 3); }, { noLine: true });
  tex(scene, 'c16_mono_coin', 11, 11, ({ R, E }) => { E('#8a5a12', 5.5, 6, 5, 5); E('#ffd75e', 5.5, 5, 5, 5); E('#c8921e', 5.5, 5, 3, 3); R('#fff0b0', 3, 2, 3, 1); R('#fff0b0', 5, 4, 1, 3); }, { noLine: true });
}

// Chapter 30's landmark props, drawn large and close: the cathedral, the burger
// restaurant and its kitchen, the fountain, market stalls, the bank, the tank,
// the climate chart. Painted in code, original art. Light from the top left.
import { sh, hash } from './art.js';

const SHD = '#1a1030', LAMP = '#ffd98a', PALE = '#fff2c0', INK = '#1c1828';

// a lit shop window with people behind it
function pane(p, x, y, w, h, s) {
  const { R, A, E } = p;
  R('#4a2a22', x - 1, y - 1, w + 2, h + 2); R(LAMP, x, y, w, h); R(PALE, x, y + 1, w, 4); A('#d8803a', 0.35, x, y + h - 5, w, 5);
  R('#b85a3a', x, y + 7, w, 1); for (let i = 2; i + 4 < w; i += 7) { R('#8a3a2a', x + i, y, 1, 4); E('#fff8d8', x + i + 0.5, y + 5, 2, 1.5); }            // hanging lamps
  for (let i = 0; i < Math.floor(w / 9); i++) { const px = x + 3 + i * 9 + hash(i, s, 2) * 3, c = ['#7a4a3a', '#4a5a7a', '#6a6a4a', '#8a3a4a'][(i + s) % 4]; R(c, px, y + h - 8, 5, 6); E('#e8b890', px + 2.5, y + h - 10, 2, 2); R(['#3a2a22', '#8a6a3a', '#2a2a30'][(i + s) % 3], px + 1, y + h - 12, 3, 1); }
  R('#f4ecd8', x, y + h - 3, w, 1); R('#9a5a3a', x, y + h - 2, w, 2);                                                                                         // the table edge
  A('#ffffff', 0.35, x + 2, y + 2, 1, h - 6); A('#ffffff', 0.2, x + 4, y + 2, 2, h - 9);
}

function fountain(T, key, f) {
  T(key, 72, 66, p => {
    const { R, A, E } = p, ST = '#c8bca4', cx = 36;
    E(SHD, 39, 58, 34, 7, 0.3);
    // the pool: an eight sided stone wall with a carved band
    const ring = (y, rx, ry, col) => { for (let j = -ry; j <= ry; j++) { const k = Math.abs(j) / ry, w = k < 0.45 ? rx : Math.round(rx - (k - 0.45) / 0.55 * rx * 0.42); R(col, cx - w, y + j, w * 2, 1); } };
    ring(52, 33, 11, sh(ST, -1.3)); ring(51, 33, 11, sh(ST, -0.6)); ring(47, 33, 11, ST); ring(46, 33, 11, sh(ST, 0.9)); ring(47, 32, 10, sh(ST, 0.2));
    for (let i = -20; i <= 18; i += 6) { R(sh(ST, -1.2), cx + i, 59, 1, 4); R(sh(ST, 0.5), cx + i + 2, 60, 2, 2); }
    ring(47, 28, 8, sh(ST, -1.4)); ring(48, 28, 8, '#1f5a86'); ring(49, 26, 6, '#2f78a8');
    // light on the water, and rings spreading from where it falls
    for (const [sx, ph] of [[-15, 0], [15, 2]]) for (let q = 0; q < 2; q++) { const r = ((f + ph + q * 2) % 4) + 1; for (let a = 0; a < 20; a++) R(r < 4 ? '#a8dcf0' : '#5a9ec4', cx + sx + Math.cos(a / 20 * 6.283) * r * 2.2, 50 + Math.sin(a / 20 * 6.283) * r * 0.9, 1, 1); }
    for (let i = 0; i < 9; i++) R(i % 2 ? '#8ccbe6' : '#4a94bc', cx - 25 + (i * 13 + f * 2) % 48, 44 + (i * 5) % 10, 3 + i % 3, 1);
    // the pedestal
    R(sh(ST, -0.9), cx - 6, 46, 12, 4); R(ST, cx - 5, 45, 9, 4);
    for (let y = 30; y < 46; y++) { const w = y > 40 ? 5 : 3 + (y % 5 === 0 ? 1 : 0); R(ST, cx - w, y, w * 2, 1); R(sh(ST, 1), cx - w, y, 1, 1); R(sh(ST, -1), cx + w - 2, y, 2, 1); }
    // a bowl: water brims in it and slips over the lip
    const bowl = (y, rx, dep, fall) => {
      for (let j = 0; j < dep; j++) { const w = Math.round(rx * Math.sqrt(1 - (j / dep) ** 2)); R(sh(ST, -0.2 - j / dep), cx - w, y + j, w * 2, 1); R(sh(ST, 0.8), cx - w, y + j, Math.max(1, w >> 2), 1); R(sh(ST, -1.4), cx + Math.round(w * 0.6), y + j, Math.round(w * 0.4), 1); }
      E(sh(ST, 1), cx, y, rx, Math.max(2, rx * 0.22)); E('#3a86b4', cx, y, rx - 1.5, Math.max(1.4, rx * 0.16)); R('#c8ecf8', cx - rx * 0.6, y - 1, rx * 0.5, 1);
      for (let i = -rx + 1; i < rx; i += 2) {                                                                                                                         // thin falling strands, brighter and darker as they move
        const edge = Math.abs(i) / rx; if (edge < 0.35) continue;
        const y0 = y + Math.round(Math.sqrt(1 - edge * edge) * rx * 0.2);
        for (let j = 0; j < fall; j++) { const on = (j * 1 - f * 2 + i * 3 + 64) % 8; R(on < 2 ? '#ffffff' : on < 5 ? '#bfe6f6' : '#7cbfde', cx + i, y0 + j, 1, 1); }
      }
    };
    bowl(27, 19, 8, 21);
    R(ST, cx - 2, 14, 5, 13); R(sh(ST, 1), cx - 2, 14, 1, 13); R(sh(ST, -1), cx + 2, 14, 1, 13); R(sh(ST, 0.5), cx - 3, 20, 7, 2);
    bowl(12, 9, 5, 14);
    // the stone bud on top, water welling up round it
    R(ST, cx - 1, 5, 3, 6); E(ST, cx + 0.5, 5, 2.5, 3); R(sh(ST, 1.1), cx - 1, 3, 1, 4); R('#e8f8ff', cx - 3 + (f % 2), 10, 2, 1); R('#e8f8ff', cx + 2 - (f % 2), 10, 2, 1);
    // foam where the strands land
    for (let i = 0; i < 12; i++) { const a = (i * 5 + f * 3) % 12, sx = (i % 2 ? 1 : -1) * (12 + (i * 3) % 7); R(a < 6 ? '#ffffff' : '#d0eef8', cx + sx, 47 + (i * 7 + f) % 4, 2, 1); }
  });
}

export function paintProps(T) {
  for (let f = 0; f < 4; f++) fountain(T, 'c30_fountain_' + f, f);
  fountain(T, 'c30_fountain', 0);

  // the cathedral: two bell towers, a carved stone front, a rose window and open doors
  T('c30_cathedral', 176, 136, p => {
    const { R, A, E } = p, ST = '#e6d8ba', DK = sh(ST, -1), yb = 130;
    p.cast(6, 132, 164, 4);
    p.wall(ST, 34, 46, 108, 84);
    // a stepped gable with scrolls and a cross
    for (let j = 0; j < 26; j++) { const w = j < 8 ? 10 + j * 2 : j < 12 ? 28 : 28 + Math.round((j - 12) * 1.9); R(j % 13 === 8 ? sh(ST, 1) : sh(ST, 0.2), 88 - w, 20 + j, w * 2, 1); R(sh(ST, 0.9), 88 - w, 20 + j, 2, 1); R(DK, 88 + w - 3, 20 + j, 3, 1); }
    R(sh(ST, 1.1), 36, 46, 104, 2); R(DK, 36, 48, 104, 2); for (let i = 38; i < 138; i += 5) R(sh(ST, 0.7), i, 50, 3, 2);
    R('#e8b84a', 87, 8, 2, 12); R('#e8b84a', 84, 11, 8, 2);
    E(DK, 88, 36, 4, 5); E('#3a2a3a', 88, 36, 3, 4);
    for (const x of [4, 142]) {                                                                                   // the towers, three storeys each, bells in the top one
      p.wall(sh(ST, -0.1), x, 30, 30, 100);
      for (const y of [30, 60, 94]) { R(sh(ST, 1.1), x - 2, y, 34, 2); R(DK, x - 2, y + 2, 34, 2); }
      for (const sx of [x + 1, x + 25]) for (let y = 34; y < yb; y += 5) { R(sh(ST, 0.6), sx, y, 4, 3); R(sh(ST, -0.7), sx, y + 3, 4, 1); }
      const arch = (y, h) => { R(sh(ST, 0.9), x + 8, y - 1, 14, h + 2); E(sh(ST, 0.9), x + 15, y, 7, 6); R('#241a2a', x + 10, y, 10, h); E('#241a2a', x + 15, y, 5, 4.5); };
      arch(40, 17); arch(72, 18); arch(106, 14);
      E('#c89a3a', x + 15, 49, 3.5, 4); R('#e8c86a', x + 12, 47, 2, 4); R('#8a6a2a', x + 11, 52, 9, 2); R('#4a3a2a', x + 11, 42, 9, 1);                               // the bell
      A(LAMP, 0.55, x + 11, 80, 8, 10); R('#3a2a3a', x + 14, 73, 1, 17); R('#3a2a3a', x + 10, 81, 10, 1);
      p.dome('#b8664a', x + 15, 30, 13); for (let q = 2; q < 12; q += 3) R('#d8866a', x + 6 + q, 30 - Math.sqrt(169 - (q - 9) ** 2) * 0.8, 1, 8);
      R(sh(ST, 0.6), x + 12, 12, 7, 5); E('#b8664a', x + 15.5, 12, 4, 3); R('#e8b84a', x + 15, 3, 1, 7); R('#e8b84a', x + 13, 5, 5, 1);
    }
    // niches with saints between pairs of columns
    for (const x of [46, 112]) {
      p.column(sh(ST, 0.4), x, 56, 70, 5); p.column(sh(ST, 0.4), x + 15, 56, 70, 5);
      for (const y of [62, 92]) { R('#8a7a66', x + 6, y, 8, 20); E('#8a7a66', x + 10, y, 4, 4); R('#d8ccb0', x + 8, y + 5, 5, 14); E('#e8dcc0', x + 10.5, y + 3, 2, 2.2); R('#f4ecd8', x + 8, y + 6, 1, 12); R('#a89a80', x + 12, y + 6, 1, 12); R(sh(ST, 0.9), x + 5, y + 20, 11, 2); }
    }
    // the rose window
    E(DK, 88, 64, 13, 13); E(sh(ST, 0.8), 88, 64, 12, 12); E('#2a1e34', 88, 64, 10, 10);
    for (let a = 0; a < 8; a++) { const t = a / 8 * 6.283; E(['#e84a5a', '#f2c24a', '#4a8ad8', '#5ac08a'][a % 4], 88 + Math.cos(t) * 6.4, 64 + Math.sin(t) * 6.4, 2.8, 2.8); } E('#fff0b0', 88, 64, 3, 3);
    // the doorway, arch inside arch, warm light and pews behind
    for (let q = 0; q < 4; q++) { const w = 17 - q * 2, c = [sh(ST, 0.8), DK, sh(ST, 0.4), '#4a3226'][q]; R(c, 88 - w, 92 + q * 2, w * 2, yb - 92 - q * 2); E(c, 88, 92 + q * 2, w, 10 - q); }
    R(LAMP, 78, 98, 20, yb - 98); E(LAMP, 88, 98, 10, 6); R(PALE, 80, 100, 16, 10); A('#c8702a', 0.4, 78, 120, 20, 10);
    R('#e8b84a', 87, 101, 2, 9); R('#e8b84a', 84, 104, 8, 1); for (let y = 114; y < 126; y += 4) { R('#6a3a22', 79, y, 6, 2); R('#6a3a22', 91, y, 6, 2); } R('#b83a3a', 86, 110, 4, 20);
    for (const x of [72, 99]) { R('#5a3424', x, 98, 5, yb - 98); R('#7a4a32', x, 98, 1, yb - 98); for (let y = 102; y < yb; y += 8) R('#e8b84a', x + 2, y, 1, 1); }   // the doors folded back
    for (let i = 0; i < 70; i++) { const x = 36 + hash(i, 1) * 102, y = 52 + hash(i, 2) * 74; A(i % 2 ? '#fff4dc' : '#8a7458', 0.3, x, y, 2 + hash(i, 3) * 3, 1); }
    p.steps('#d8ccb0', 66, 128, 44);
  });

  // the burger restaurant: a bright modern front with big windows and a lit roof sign
  T('c30_restaurant', 112, 92, p => {
    const { R, A, E } = p, yb = 86;
    p.cast(6, 88, 100, 4);
    p.wall('#e8dcc4', 3, 26, 106, 60);
    R('#8a5a44', 3, yb - 9, 106, 9); for (let i = 3; i < 109; i += 6) { R('#a87054', i, yb - 8, 5, 3); R('#a87054', i - 3 < 3 ? 3 : i - 3, yb - 4, 5, 3); }
    // the sloping red roof with lit ribs
    for (let j = 0; j < 14; j++) { R(sh('#c8372a', 0.7 - j * 0.11), 1 + (13 - j) * 0.4, 13 + j, 110 - (13 - j) * 0.8, 1); }
    for (let x = 10; x < 106; x += 13) { R('#ffd85a', x, 13, 2, 14); R('#fff4b0', x, 13, 1, 14); }
    R('#7a1e1a', 1, 27, 110, 2); A(SHD, 0.4, 3, 29, 106, 3);
    // the sign: a round board with a burger on it
    R('#3a3440', 46, 10, 2, 8); R('#3a3440', 64, 10, 2, 8); p.block('#c8372a', 40, 0, 32, 14); R('#ffd85a', 41, 1, 30, 1); R('#ffd85a', 41, 12, 30, 1);
    E('#e8a850', 56, 5, 6, 3); R('#fff0c8', 53, 3, 1, 1); R('#fff0c8', 57, 3, 1, 1); R('#4aa83a', 50, 7, 12, 1); R('#7a3a20', 50, 8, 12, 2); E('#d89040', 56, 11, 6, 1.4);
    for (let x = 43; x < 50; x += 3) R('#ffffff', x, 6, 1, 1); for (let x = 64; x < 70; x += 3) R('#ffffff', x, 6, 1, 1);
    pane(p, 8, 35, 36, 34, 1); pane(p, 69, 35, 36, 34, 2);
    R('#c8372a', 7, 70, 38, 3); R('#c8372a', 68, 70, 38, 3); R('#e8655a', 7, 70, 38, 1); R('#e8655a', 68, 70, 38, 1);
    // the doors, tall enough for a customer, with a menu board each side of them
    R('#7a1e1a', 47, 42, 19, yb - 42); R('#ffd85a', 47, 42, 19, 2); for (const x of [49, 57]) { R(LAMP, x, 46, 7, yb - 48); R(PALE, x, 46, 7, 8); A('#ffffff', 0.5, x + 1, 48, 1, 26); R('#c8c0c0', x + (x < 52 ? 5 : 1), 62, 1, 8); }
    A('#5a3a3a', 0.6, 50, 66, 4, 18); E('#5a3a3a', 52, 64, 2, 2);
    R('#b8aca0', 43, yb - 1, 27, 2); R('#d8ccc0', 43, yb - 1, 27, 1);
    A(LAMP, 0.18, 4, yb - 14, 104, 14);
  });

  // the kitchen window by the street: a hot griddle under a hood, and the pass
  T('c30_grill', 42, 48, p => {
    const { R, A, E } = p;
    p.cast(2, 46, 36, 3);
    R('#8a8e98', 4, 12, 2, 18); R('#8a8e98', 36, 12, 2, 18);
    for (let j = 0; j < 10; j++) R(sh('#a8aeb8', 0.6 - j * 0.14), 6 - j * 0.5, 4 + j, 30 + j, 1); R('#5a5e68', 1, 14, 40, 2); R('#6a6e78', 15, 0, 12, 5);                                          // the hood
    R('#c8372a', 8, 8, 26, 2);
    p.block('#7a7e88', 2, 28, 38, 18); R('#3a3c46', 2, 26, 38, 4); R('#1e1c24', 3, 25, 36, 3); R('#4a4c58', 3, 25, 36, 1);
    for (let i = 0; i < 3; i++) { E('#5a2e1a', 10 + i * 11, 25, 4, 1.8); E('#8a4e2e', 9 + i * 11, 24.5, 2.5, 1); }
    for (let i = 0; i < 4; i++) { E('#2a2a32', 8 + i * 9, 35, 2.5, 2.5); R('#ff6a3a', 8 + i * 9, 33, 1, 2); }
    R('#ff9a4a', 4, 41, 34, 2); R('#ffd87a', 8, 41, 8, 1); R('#4a4c56', 4, 44, 34, 1);
    R('#d8dce4', 31, 16, 1, 8); R('#d8dce4', 28, 22, 5, 2); R('#8a5a3a', 31, 12, 1, 5);                                                                                                                    // a spatula
  });
  T('c30_pass', 50, 48, p => {
    const { R, A, E } = p;
    p.cast(2, 46, 44, 3);
    R('#8a8e98', 3, 8, 2, 22); R('#8a8e98', 45, 8, 2, 22); for (let x = 1; x < 49; x += 6) { R((x / 6 | 0) % 2 ? '#ffd85a' : '#c8372a', x, 4, 6, 8); R((x / 6 | 0) % 2 ? '#fff0a0' : '#e8655a', x, 4, 6, 1); E((x / 6 | 0) % 2 ? '#e8b83a' : '#a82a20', x + 3, 12, 3, 1.6); }
    R('#e0d8cc', 3, 18, 44, 1); for (let i = 0; i < 4; i++) { R('#f8f4e8', 7 + i * 10, 18, 6, 7); R('#8a8a94', 8 + i * 10, 20, 4, 1); R('#8a8a94', 8 + i * 10, 22, 3, 1); }                           // order slips on a rail
    p.block('#d8d4cc', 1, 30, 48, 16); R('#f4f0e8', 0, 28, 50, 3); R('#c8372a', 1, 38, 48, 3); R('#ffd85a', 1, 41, 48, 1);
    for (const x of [8, 24, 40]) { R('#b83a2a', x - 5, 27, 11, 1); E('#e8a850', x, 23, 3.6, 2); R('#4aa83a', x - 3, 25, 7, 1); R('#6a3a20', x - 3, 26, 7, 1); }
  });

  // a market stall: an awning on poles, woven cloth, fruit piled in baskets
  T('c30_stall', 60, 56, p => {
    const { R, A, E } = p;
    p.cast(4, 53, 50, 3);
    for (const x of [5, 52]) { R('#6a4a32', x, 12, 3, 42); R('#8a6a4a', x, 12, 1, 42); }
    for (let j = 0; j < 11; j++) for (let x = 1 + (10 - j) * 0.3; x < 59 - (10 - j) * 0.3; x++) { const c = ((x / 7) | 0) % 2 ? '#f4ecd8' : '#2a8aa8'; R(sh(c, 0.6 - j * 0.12), x, 4 + j, 1, 1); }
    for (let x = 2; x < 58; x += 7) E(((x / 7) | 0) % 2 ? '#d8d0bc' : '#1f6a84', x + 3, 15, 3.2, 2.2);
    A(SHD, 0.45, 8, 17, 44, 4);
    // cloth hung from a line, each with its own woven bands
    for (let i = 0; i < 4; i++) { const x = 10 + i * 11, c = ['#b8262c', '#2a4fa8', '#7a2a7a', '#2f7a4a'][i]; R(c, x, 18, 9, 15); R(sh(c, 0.7), x, 18, 1, 15); for (let j = 0; j < 3; j++) { R('#f2c24a', x, 21 + j * 4, 9, 1); for (let q = (j % 2); q < 9; q += 2) R(['#ffffff', '#ff8aa0', '#8ae0c0'][j], x + q, 22 + j * 4, 1, 1); } for (let q = 0; q < 9; q += 2) R(c, x + q, 33, 1, 2); }
    p.block('#8a6444', 3, 40, 54, 13); for (let x = 5; x < 56; x += 8) R('#6a4830', x, 41, 1, 11); R('#b08a5a', 2, 38, 56, 3);
    const pile = (x, cols) => { E('#a8783e', x, 38, 7, 3.4); for (let q = 0; q < 6; q++) { const c = cols[q % cols.length], fx = x - 5 + (q % 4) * 3.3, fy = 35.5 - (q > 3 ? 2.6 : 0) + (q > 3 ? 0 : 0); E(sh(c, -0.5), fx + 0.5, fy + 0.5, 2, 2); E(c, fx, fy, 1.8, 1.8); R(sh(c, 1), fx - 1, fy - 1, 1, 1); } };
    pile(11, ['#e84a3a', '#d8382a']); pile(26, ['#f2a03a', '#ffb84a']); pile(40, ['#6ab04a', '#8ac85a']); pile(51, ['#f2d040', '#e8c030']);
    for (let i = 0; i < 4; i++) { R('#e8b84a', 14 + i * 11, 44, 3, 4); R('#c84a6a', 15 + i * 11, 45, 1, 2); }
  });

  // the bank: stone columns, a carved gable, and a ticker running red
  T('c30_bankfront', 96, 104, p => {
    const { R, A, E } = p, ST = '#cfc7b6', yb = 98;
    p.cast(4, 100, 88, 4);
    p.wall(ST, 4, 30, 88, 68);
    for (let j = 0; j < 18; j++) { const w = Math.round(48 * (j + 1) / 18); R(j > 15 ? sh(ST, 1) : sh(ST, 0.3), 48 - w, 4 + j, w * 2, 1); if (j > 4 && j < 15) R(sh(ST, -0.8), 48 - w + 6, 4 + j, Math.max(0, w * 2 - 12), 1); }
    E('#e8b84a', 48, 15, 4, 4); E('#b8862a', 48, 15, 2.5, 2.5); R('#e8b84a', 47, 12, 1, 7);                                                                                     // a gold coin in the gable
    R(sh(ST, 1), 0, 22, 96, 2); R(sh(ST, -1), 0, 24, 96, 1);
    R('#14141c', 5, 26, 86, 8); for (let i = 0; i < 17; i++) { const up = hash(i, 3) < 0.2, c = up ? '#6aff8a' : '#ff5a4a', x = 8 + i * 5; R(c, x, 28, 2, 1); R(c, x, 30, 3, 1); R(c, up ? x + 1 : x + 1, up ? 28 : 31, 1, 2); }   // falling prices
    A('#ff5a4a', 0.2, 5, 34, 86, 4);
    for (let x = 9; x < 88; x += 15) if (Math.abs(x + 3 - 48) > 10) { R('#2e3a50', x + 8, 46, 6, 34); R('#ffd98a', x + 8, 60, 6, 12); A('#9ab4e0', 0.4, x + 8, 46, 2, 14); for (let y = 50; y < 80; y += 6) R('#8a8478', x + 8, y, 6, 1); }
    for (const x of [6, 21, 66, 81]) { p.column('#e8e0d0', x, 38, 56, 8); for (let k = 2; k < 7; k += 2) R('#bfb6a4', x + k, 41, 1, 50); R('#f4ecdc', x - 2, 37, 12, 3); R('#b0a896', x - 2, 93, 12, 3); }
    R('#8a8070', 34, 44, 28, yb - 44); R('#efe7d6', 34, 44, 28, 2); R('#2a1e1a', 37, 48, 22, yb - 48);
    for (const x of [39, 49]) { R(LAMP, x, 52, 8, yb - 54); R(PALE, x, 52, 8, 8); R('#b8862a', x, 70, 8, 1); R('#b8862a', x + 3, 52, 1, yb - 54); A('#ffffff', 0.5, x + 1, 54, 1, 36); }
    p.steps('#d0c8ba', 30, yb - 2, 36);
  });

  // August 1991: a tank seen from the side, tracks, rivets, a crewman looking out
  T('c30_tank', 72, 46, p => {
    const { R, A, E } = p, G = '#56643e';
    E(SHD, 35, 42, 34, 4, 0.45);
    for (let j = 0; j < 13; j++) { const k = j < 4 ? 3 - j : j > 9 ? (j - 9) * 2 : 0; R('#24281e', 2 + k, 28 + j, 62 - k * 2, 1); }                                                                                                 // the track
    for (let x = 5; x < 62; x += 3) { R('#4e5640', x, 28, 2, 1); R('#3a4030', x, 40, 2, 1); }
    for (let i = 0; i < 6; i++) { const x = 9 + i * 9.6; E('#161a12', x, 35, 4.6, 4.6); E('#4a5438', x, 35, 3.7, 3.7); E('#6a7650', x - 0.5, 34.5, 2, 2); E('#2a3020', x, 35, 1, 1); }
    for (let j = 0; j < 8; j++) R(sh(G, 0.7 - j * 0.2), 3 + (j < 4 ? 4 - j : 0), 20 + j, 60 - (j < 4 ? 4 - j : 0), 1); R(sh(G, 1), 8, 20, 54, 1); R(sh(G, -1.3), 3, 28, 60, 1);
    for (let x = 8; x < 62; x += 6) R(sh(G, -0.9), x, 25, 1, 1); p.block(sh(G, -0.2), 4, 22, 10, 4); R('#8a5a3a', 16, 22, 12, 2); R('#c8ccd0', 27, 22, 3, 2);                                                                  // tools strapped to the side
    for (let j = 0; j < 10; j++) { const w = 12 + Math.round(Math.sqrt(1 - ((9 - j) / 11) ** 2) * 9); R(sh(G, 0.9 - j * 0.2), 33 - w, 10 + j, w * 2, 1); } R(sh(G, 1.2), 22, 10, 18, 1);                                                            // the round turret
    R(sh(G, -0.6), 49, 13, 22, 3); R(sh(G, 0.8), 49, 13, 22, 1); R(sh(G, -0.3), 59, 12, 5, 5); R('#14160e', 70, 13, 2, 3); R(sh(G, -0.4), 46, 12, 5, 6);
    R(sh(G, -1), 26, 7, 12, 3); R(sh(G, 0.5), 26, 7, 12, 1); R('#e8b890', 30, 2, 5, 4); R('#2a3020', 29, 0, 7, 3); R('#3a4a30', 28, 5, 9, 3); R('#22222a', 18, 0, 1, 12);                                              // the crewman and the aerial
    R('#ffe6a0', 62, 22, 3, 3); R('#ffffff', 63, 23, 1, 1);
    for (let i = 0; i < 26; i++) A('#8a7a5a', 0.4, 4 + hash(i, 1) * 58, 24 + hash(i, 2) * 8, 2, 1);                                                                                                                              // dust
  });

  // the climate chart on its stand: the line the scientist points at
  T('c30_screen', 76, 68, p => {
    const { R, A, E } = p;
    p.cast(8, 64, 58, 3);
    for (const x of [16, 56]) { R('#3a3a46', x, 48, 4, 18); R('#5a5a68', x, 48, 1, 18); R('#2a2a34', x - 3, 64, 10, 3); }
    p.block('#23232e', 0, 0, 76, 50); R('#0d1c30', 3, 3, 70, 44);
    for (let x = 10; x < 72; x += 10) A('#4a76a8', 0.4, x, 5, 1, 38); for (let y = 10; y < 44; y += 8) A('#4a76a8', 0.4, 6, y, 66, 1);
    R('#b8d0e8', 7, 6, 1, 37); R('#b8d0e8', 7, 42, 64, 1);
    let py = 37; for (let x = 8; x < 71; x++) { const u = (x - 8) / 62, y = Math.round(37 - u * 4 - Math.max(0, u - 0.45) ** 1.7 * 72 + Math.sin(x * 1.3) * 0.9); for (let q = Math.min(y, py); q <= Math.max(y, py); q++) R(u > 0.6 ? '#ff5a3a' : '#ffa04a', x, q, 1, 2); A('#ff5a3a', 0.16, x, y + 2, 1, 42 - y - 2); py = y; }
    E('#ffffff', 70, py + 1, 2, 2); E('#ff5a3a', 70, py + 1, 1.2, 1.2);
    A('#ffffff', 0.12, 3, 3, 70, 8); R('#ff4a3a', 70, 47, 2, 1);
  });

  // a coconut palm: ringed trunk, long split fronds and a clutch of nuts
  T('c30_palm', 64, 92, p => {
    const { R, E } = p, at = y => 30 + Math.round(Math.sin((y - 18) / 30) * 4);
    E(SHD, 38, 88, 16, 3, 0.35);
    for (let y = 22; y < 88; y++) { const w = y > 80 ? 8 : y > 70 ? 6 : 5, x = at(y); R('#9a7a54', x, y, w, 1); R('#c0a078', x, y, 1, 1); R('#6a5038', x + w - 2, y, 2, 1); if (y % 4 === 0) R('#5a4430', x, y, w, 1); if (y % 4 === 1) R('#b89468', x, y, w - 2, 1); }
    const cx = at(22) + 2, cy = 21;
    [[-3.0, 26, 0], [-2.45, 24, 1], [-1.95, 18, 2], [-1.2, 18, 2], [-0.7, 24, 1], [-0.15, 26, 0], [2.75, 20, 0], [0.4, 20, 0]].forEach(([a, len, l], i) => {
      for (let q = 0; q < len; q++) {
        const t = q / len, x = cx + Math.cos(a) * q, y = cy + Math.sin(a) * q * 0.75 + t * t * 15, c = ['#2a6a3a', '#3a8246', '#4f9a52'][l];
        R(sh(c, 0.6), x, y, 2, 1);
        const d = Math.round(Math.sin(Math.min(1, t * 1.2) * Math.PI) * 5) + 1;
        for (let k = 1; k <= d; k++) if ((q + k) % 3) { R(sh(c, -k * 0.16), x - Math.sign(Math.cos(a)) * k * 0.4, y + k, 1, 1); if (k < d - 1) R(sh(c, 0.2), x - Math.sign(Math.cos(a)) * k * 0.4, y - k * 0.5, 1, 1); }
      }
    });
    for (const [x, y] of [[-3, 3], [1, 4], [4, 2]]) { E('#4a3020', cx + x, cy + y, 2.6, 2.8); R('#8a6040', cx + x - 1, cy + y - 2, 1, 1); }
  });
}

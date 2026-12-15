// Chapter 23's boss, the Architect of Order. A made-up strongman who stands for
// a system, not a real person. He promises order and jobs and feeds on despair.
// One rule runs the whole fight: the Depression fed on itself, and you reverse
// the spiral by building, not by blocking.
//  The meter  The jobless meter behind him climbs on its own and climbs faster
//             as time goes on. While it is above the line he is shielded and
//             fires harder. Below the line, the shield breaks and your shots land.
//  Sites      A public works site takes 4 seconds of standing on it. Finished, it
//             drops the meter, slows the spiral and leaves a dam you can hide behind.
//  Walls      A tariff wall pops up the moment you step on its plate and blocks his
//             fire, but while it stands the meter climbs faster.
//  1 The slump: leaflet rain and his megaphone's aimed shot.
//  2 Hard times: banner rows sweep the square. A wall or a dam blocks them.
//  3 Propaganda: he repaints the signs, so the walls read JOBS and the sites read
//    WASTE. They still do what they did. Go by the shape, not the word.
// Each phase shows its trick first. (Stearns ch23: the Depression "fed on itself",
// p. 682; jobless workers could not buy goods that would give others jobs, p. 681;
// tariffs "curbed sales for everyone", p. 683; New Deal jobs on public works, p. 684;
// Takahashi's spending to provide jobs in Japan, p. 692; despair fed movements
// calling for a strong leader, p. 683, and "well-staged propaganda", p. 685.)
// Design: docs/boss-designs/ch23.md.
// 1 to 4 players (src/fight/team.js): build progress on a site adds up from every
// hero on it (each computer counts its own hero, two heroes build twice as fast,
// no faster), and a wall raised by anyone stands on every screen. With more heroes
// the meter climbs a little faster and there are more sites, so nobody waits.

import { W, H } from '../../config.js';
import { rect, poly, oval, stroke, rnd, wash, cloud, onto, mix } from '../../core/anime.js';
import { burst, floatText, txt } from '../../core/ui.js';
import { sfx } from '../../core/sfx.js';

const AREA = { top: 156, bottom: 248 };
const BODY = { x: 240, y: 98 };          // where your shots land on him
const MOUTH = { x: 253, y: 60 };         // his megaphone, where his fire comes from
const DIAL = { x: 240, y: 104, r: 78 };  // the jobless meter behind him
const LINE = 50, START = 66, DROP = 38, NEED = 4000, HIT = 5;
const CLIMB = { 1: 1.5, 2: 1.7, 3: 1.9 };          // meter points a second, before the spiral
const SPIRAL = 0.6;                                 // how much faster it gets, at most
const STEP_MS = 300, WALL_RATE = 2.4, WALL_MS = 7000, WALL_HP = 6, REARM = 3000, COVER_HP = 8, GAP_MS = 1600;
const PADS = [{ x: 100, y: 200 }, { x: 380, y: 200 }];
// Each slot cycles through its own spots, so every computer puts site k in the same place.
const SLOTS = [
  [{ x: 150, y: 174 }, { x: 70, y: 234 }, { x: 186, y: 230 }],
  [{ x: 330, y: 174 }, { x: 410, y: 234 }, { x: 294, y: 230 }],
  [{ x: 240, y: 214 }, { x: 240, y: 182 }]
];

// ---------------------------------------------------------------- a tiny pixel font

const GL = {
  A: ['.#.', '#.#', '###', '#.#', '#.#'], B: ['##.', '#.#', '##.', '#.#', '##.'], C: ['.##', '#..', '#..', '#..', '.##'],
  D: ['##.', '#.#', '#.#', '#.#', '##.'], E: ['###', '#..', '##.', '#..', '###'], F: ['###', '#..', '##.', '#..', '#..'],
  G: ['.##', '#..', '#.#', '#.#', '.##'], H: ['#.#', '#.#', '###', '#.#', '#.#'], I: ['###', '.#.', '.#.', '.#.', '###'],
  J: ['..#', '..#', '..#', '#.#', '.#.'], K: ['#.#', '#.#', '##.', '#.#', '#.#'], L: ['#..', '#..', '#..', '#..', '###'],
  N: ['#..#', '##.#', '#.##', '#..#', '#..#'], O: ['.#.', '#.#', '#.#', '#.#', '.#.'], P: ['##.', '#.#', '##.', '#..', '#..'],
  R: ['##.', '#.#', '##.', '#.#', '#.#'], S: ['.##', '#..', '.#.', '..#', '##.'], T: ['###', '.#.', '.#.', '.#.', '.#.'],
  U: ['#.#', '#.#', '#.#', '#.#', '###'], W: ['#...#', '#...#', '#.#.#', '##.##', '#...#'], Y: ['#.#', '#.#', '.#.', '.#.', '.#.'],
  M: ['#...#', '##.##', '#.#.#', '#...#', '#...#'], V: ['#####', '.###.', '..#..', '.....', '.....'], '-': ['...', '...', '###', '...', '...'],
  ' ': ['..', '..', '..', '..', '..']
};
const textW = (s, k = 1) => [...s].reduce((a, ch) => a + ((GL[ch] || GL[' '])[0].length + 1) * k, -k);
function words(c, s, x, y, col, k = 1) {
  c.fillStyle = col;
  x = Math.round(x); y = Math.round(y);
  for (const ch of s) {
    const g = GL[ch] || GL[' '];
    g.forEach((row, j) => [...row].forEach((p, i) => { if (p === '#') c.fillRect(x + i * k, y + j * k, k, k); }));
    x += (g[0].length + 1) * k;
  }
}

// ---------------------------------------------------------------- painting

const STONE = { deep: '#2c2f38', dark: '#3c3f49', base: '#545761', lit: '#6c6f78', hi: '#8a8c94' };
const WARM = { glow: '#ffb050', lamp: '#ffd58a', hot: '#fff0c8' };

function glowAt(c, col, x, y, rx, ry, n = 8, a = 0.06) {
  for (let i = n; i >= 1; i--) { c.globalAlpha = a; oval(c, col, x, y, rx * i / n, ry * i / n); }
  c.globalAlpha = 1;
}

function paintFactory(c, x, w, h, base, col, roof, r) {
  rect(c, col, x, base - h, w, h);
  for (let k = x; k < x + w - 6; k += 12) poly(c, col, [[k, base - h], [k + 12, base - h], [k + 12, base - h - 8]]);
  for (let k = x; k < x + w - 6; k += 12) rect(c, roof, k + 11, base - h - 8, 1, 8);
  for (let wy = base - h + 6; wy < base - 8; wy += 9) for (let wx = x + 4; wx < x + w - 6; wx += 8) {
    rect(c, '#262830', wx, wy, 5, 5);
    if (r() < 0.3) rect(c, '#1a1c22', wx + 1, wy + 1, 2, 3);   // broken panes
  }
}

function paintSquare(c) {
  // a flat overcast sky, smog in bands
  wash(c, ['#1a1c24', '#262933', '#363a45', '#4a4e58', '#5a5d66'], 0, 150);
  const r = rnd(23), q = rnd(7);
  for (let y = 24; y < 140; y += 3) for (let x = -20; x < W; x += 30 + q() * 70) if (q() < 0.35) rect(c, y < 80 ? '#2e313b' : '#50535c', x, y, 20 + q() * 60, 1);
  cloud(c, 70, 44, 1.1, ['#24262e', '#30333c', '#3e414b'], 4);
  cloud(c, 420, 38, 1.2, ['#24262e', '#30333c', '#3e414b'], 11);
  // far side: shut factories with cold chimneys, no smoke at all
  for (const [x, h] of [[0, 52], [52, 40], [92, 60], [330, 56], [380, 44], [426, 64]]) paintFactory(c, x, 50, h, 146, '#32353f', '#3c3f49', r);
  for (const x of [30, 118, 352, 452]) { rect(c, '#2a2d36', x, 40, 9, 100); rect(c, '#3a3d47', x, 40, 2, 100); rect(c, '#24262e', x - 1, 38, 11, 3); }
  // the plank nailed over a factory gate
  rect(c, '#5a4a38', 98, 124, 34, 9); rect(c, '#6e5c46', 98, 124, 34, 1); words(c, 'CLOSED', 101, 126, '#1c1814');
  stroke(c, '#5a4a38', [[96, 120], [134, 136]], 2);

  // left: a tenement with the bread line along its wall
  rect(c, STONE.dark, 0, 86, 132, 64); rect(c, STONE.deep, 0, 86, 132, 3);
  for (let y = 94; y < 132; y += 13) for (let x = 6; x < 124; x += 14) { rect(c, '#24262e', x, y, 8, 9); if (r() < 0.18) { rect(c, '#c88a40', x + 1, y + 1, 6, 7); rect(c, '#ffd08a', x + 2, y + 2, 2, 3); } }
  // the soup kitchen door, the one warm light on this side
  rect(c, '#1c1d24', 36, 122, 18, 28); rect(c, '#e09a48', 38, 125, 14, 25); rect(c, '#ffd08a', 40, 128, 6, 22);
  glowAt(c, '#ffb050', 45, 142, 30, 18, 8, 0.05);
  rect(c, '#3a2a20', 30, 112, 30, 9); words(c, 'BREAD', 33, 114, '#ffd08a');
  for (let i = 0; i < 6; i++) {   // people waiting: hats, long coats, heads down
    const x = 62 + i * 11 + (r() * 3 | 0), y = 150, coat = i % 2 ? '#4a4c56' : '#555863';
    rect(c, '#1e2028', x - 4, y - 1, 9, 2);
    poly(c, coat, [[x - 4, y], [x - 3, y - 11], [x + 3, y - 11], [x + 4, y]]);
    rect(c, mix(coat, '#000000', 0.3), x + 1, y - 11, 3, 11);
    oval(c, '#9a8a7a', x, y - 13, 2.2, 2.2); rect(c, '#2a2c34', x - 3, y - 16, 6, 2); rect(c, '#2a2c34', x - 2, y - 18, 4, 2);
  }

  // right: the bank, doors boarded, its stock ticker stuck on DOWN
  rect(c, STONE.dark, 348, 74, 132, 76);
  poly(c, STONE.base, [[344, 76], [414, 58], [484, 76]]); poly(c, STONE.lit, [[352, 74], [414, 61], [414, 74]]);
  rect(c, STONE.base, 344, 76, 140, 6); words(c, 'BANK', 402, 66, STONE.deep);
  for (let x = 356; x < 476; x += 22) { rect(c, STONE.base, x, 84, 9, 62); rect(c, STONE.hi, x, 84, 2, 62); rect(c, STONE.deep, x + 7, 84, 2, 62); }
  rect(c, '#1c1d24', 398, 116, 30, 34);
  for (const y of [122, 132, 142]) { rect(c, '#6e5c46', 396, y, 34, 4); rect(c, '#8a7458', 396, y, 34, 1); }
  rect(c, '#0e0f14', 350, 96, 128, 13); rect(c, '#2a2c34', 350, 96, 128, 1); rect(c, '#2a2c34', 350, 108, 128, 1);
  words(c, 'V DOWN V DOWN V', 353, 100, '#e0a030');
  for (const x of [353, 389, 425]) words(c, 'V', x, 100, '#ff5a40');

  // the civic building he speaks from
  rect(c, STONE.base, 136, 18, 208, 132);
  rect(c, STONE.lit, 136, 18, 208, 4); rect(c, STONE.deep, 136, 22, 208, 2);
  for (const x of [136, 332]) { rect(c, STONE.lit, x, 24, 12, 118); rect(c, STONE.hi, x, 24, 2, 118); rect(c, STONE.dark, x + 10, 24, 2, 118); }
  // the dark niche the meter hangs in
  poly(c, STONE.dark, [[186, 132], [186, 40], [204, 24], [276, 24], [294, 40], [294, 132]]);
  poly(c, STONE.deep, [[190, 132], [190, 42], [206, 28], [274, 28], [290, 42], [290, 132]]);
  glowAt(c, '#c89a5a', 240, 104, 54, 40, 10, 0.05);
  // his banners: dark red drapes with a made-up emblem of a gear round an eye
  for (const x of [158, 322]) {
    poly(c, '#5a1418', [[x - 10, 26], [x + 10, 26], [x + 10, 104], [x, 96], [x - 10, 104]]);
    rect(c, '#7a2024', x - 10, 26, 4, 76);
    oval(c, '#1c1416', x, 52, 7, 7); oval(c, '#c8a04a', x, 52, 5, 5); oval(c, '#1c1416', x, 52, 3, 3); rect(c, '#e8e0d0', x - 1, 51, 2, 2);
  }
  // the balcony slab and steps
  rect(c, STONE.deep, 176, 136, 128, 6); rect(c, STONE.lit, 176, 134, 128, 3);
  for (let y = 140; y < 152; y += 4) { rect(c, STONE.base, 130 - (y - 140), y, 220 + (y - 140) * 2, 4); rect(c, STONE.lit, 130 - (y - 140), y, 220 + (y - 140) * 2, 1); }

  // the square: cold stone, calm so the heroes stand out, darker at the edges
  wash(c, ['#4e515b', '#454852', '#3a3d47', '#30323b', '#26282f'], 150, H);
  for (let y = 152; y < H; y += 6) {
    const k = (y - 150) / 120;
    for (let x = ((y / 6) % 2) * 9; x < W; x += 18) rect(c, k < 0.5 ? '#535660' : '#3e414a', x, y, 1, 5);
    rect(c, k < 0.5 ? '#3c3f48' : '#2c2e36', 0, y, W, 1);
  }
  // street lamps at the edges: warm pools that light the square
  for (const x of [16, 464]) {
    glowAt(c, '#ffb050', x, 186, 60, 34, 10, 0.05);
    rect(c, '#1c1d24', x - 2, 120, 4, 72); rect(c, '#3a3c46', x - 2, 120, 1, 72);
    rect(c, '#1c1d24', x - 6, 190, 12, 4);
    poly(c, '#1c1d24', [[x - 7, 120], [x + 7, 120], [x + 4, 110], [x - 4, 110]]);
    rect(c, WARM.lamp, x - 5, 112, 10, 6); rect(c, WARM.hot, x - 3, 113, 6, 3);
    glowAt(c, '#ffd090', x, 115, 18, 14, 6, 0.08);
  }
  // corners pulled down, a soft vignette
  for (let i = 0; i < 10; i++) { c.globalAlpha = 0.05; rect(c, '#0c0d12', 0, 0, 12 + i * 6, H); rect(c, '#0c0d12', W - 12 - i * 6, 0, 12 + i * 6, H); rect(c, '#0c0d12', 0, H - 4 - i * 3, W, 4 + i * 3); }
  c.globalAlpha = 1;
}

// The jobless meter: a big dial, low on the left and high on the right, with a
// gold line at the top. Painted on a 180x112 card, the arc's centre at (90, 92).
function paintDial(c) {
  const cx = 90, cy = 92, R = DIAL.r;
  for (let a = 0; a <= 180; a += 0.5) {
    const t = a / 180, ang = Math.PI * (1 - t), col = t < 0.5 ? mix('#6a8a5a', '#d8b040', t * 2) : mix('#d8b040', '#c8302a', (t - 0.5) * 2);
    for (let rr = R - 14; rr <= R; rr++) rect(c, rr < R - 11 ? mix(col, '#000000', 0.35) : rr > R - 2 ? mix(col, '#ffffff', 0.25) : col, cx + Math.cos(ang) * rr, cy - Math.sin(ang) * rr, 1, 1);
  }
  for (let a = 0; a <= 180; a += 15) { const ang = Math.PI * (1 - a / 180); stroke(c, '#1a1a20', [[cx + Math.cos(ang) * (R - 16), cy - Math.sin(ang) * (R - 16)], [cx + Math.cos(ang) * (R - 20), cy - Math.sin(ang) * (R - 20)]], 1); }
  stroke(c, '#ffe08a', [[cx, cy - R - 3], [cx, cy - R + 16]], 3);   // the line
  // its name plate, at the low end, where his coat does not hide it
  rect(c, '#2a2c34', 4, cy + 4, 34, 11); rect(c, '#c8b88a', 5, cy + 5, 32, 9);
  words(c, 'JOBLESS', 21 - textW('JOBLESS') / 2, cy + 7, '#2a2420');
  rect(c, '#2a2c34', 146, cy + 4, 30, 11); rect(c, '#c84a3a', 147, cy + 5, 28, 9);
  words(c, 'HIGH', 161 - textW('HIGH') / 2, cy + 7, '#ffe8d8');
}

// The Architect: a long coat of newspaper and a megaphone for a head, turned
// to shout over the square. 96x100, his boots at the bottom (behind the rail).
function paintArchitect(c) {
  const cx = 48, r = rnd(3);
  // coat: old newsprint, lit from the left, with columns of print and headlines
  poly(c, '#a49f8e', [[cx - 20, 40], [cx + 20, 40], [cx + 33, 100], [cx - 33, 100]]);
  onto(c, () => {
    poly(c, '#d6d0ba', [[cx - 20, 40], [cx - 6, 40], [cx - 12, 100], [cx - 33, 100]]);
    poly(c, '#6e6a60', [[cx + 8, 40], [cx + 20, 40], [cx + 33, 100], [cx + 14, 100]]);
    poly(c, '#56534c', [[cx + 16, 40], [cx + 20, 40], [cx + 33, 100], [cx + 26, 100]]);
    for (let x = cx - 32; x < cx + 33; x += 5) rect(c, '#7e7a6e', x, 40, 1, 60);
    for (let y = 44; y < 99; y += 2) for (let x = cx - 31; x < cx + 30; x += 5) if (r() < 0.75) rect(c, '#5e5a52', x + 1, y, 1 + (r() * 3 | 0), 1);
    for (const [x, y, w] of [[cx - 18, 50, 16], [cx + 2, 60, 14], [cx - 24, 84, 20], [cx + 6, 90, 16]]) {
      rect(c, '#1c1c22', x, y, w, 5);
      for (let k = x + 1; k < x + w - 1; k += 3) rect(c, '#e8e2cc', k, y + 1, 2, 3);
    }
    // the square's lamps catch his hem
    rect(c, '#ffd08a', cx - 33, 97, 30, 2); rect(c, '#c89a5a', cx - 3, 98, 36, 1);
  });
  for (let x = cx - 33; x < cx + 33; x += 4) poly(c, '#a49f8e', [[x, 99], [x + 4, 99], [x + 2, 100]]);   // torn hem
  // upturned collar, lapels, belt with a gold buckle
  poly(c, '#2a2b32', [[cx - 13, 44], [cx - 12, 32], [cx - 5, 38], [cx + 5, 38], [cx + 12, 32], [cx + 13, 44], [cx, 56]]);
  poly(c, '#40414a', [[cx - 12, 33], [cx - 5, 38], [cx - 3, 46], [cx - 11, 42]]);
  rect(c, '#1e1f26', cx - 23, 74, 46, 5); rect(c, '#e0b850', cx - 4, 74, 8, 5); rect(c, '#1e1f26', cx - 2, 75, 4, 3);
  // his left arm raised in a fist, with a red armband
  poly(c, '#c4bea8', [[cx - 18, 42], [cx - 30, 34], [cx - 36, 12], [cx - 28, 10], [cx - 23, 28], [cx - 12, 48]]);
  onto(c, () => { poly(c, '#8a8678', [[cx - 26, 10], [cx - 28, 10], [cx - 22, 30], [cx - 12, 48], [cx - 10, 44]]); for (let y = 14; y < 40; y += 3) rect(c, '#6e6a60', cx - 32 + (y - 14) * 0.3, y, 4, 1); });
  poly(c, '#a8202a', [[cx - 35, 22], [cx - 27, 20], [cx - 26, 25], [cx - 34, 27]]); oval(c, '#1c1416', cx - 30, 23, 2, 2);
  oval(c, '#1e1f26', cx - 32, 7, 6, 6); rect(c, '#4a4b54', cx - 36, 3, 6, 2); rect(c, '#4a4b54', cx - 37, 6, 2, 4);
  // his right arm thrown out, pointing down at the square
  poly(c, '#8e8a7c', [[cx + 17, 42], [cx + 32, 52], [cx + 40, 66], [cx + 33, 69], [cx + 27, 57], [cx + 13, 50]]);
  onto(c, () => { rect(c, '#bcb6a2', cx + 14, 42, 22, 2); for (let k = 0; k < 6; k++) rect(c, '#5e5a52', cx + 18 + k * 3, 48 + k * 2, 2, 1); });
  oval(c, '#1e1f26', cx + 38, 70, 5, 4); stroke(c, '#1e1f26', [[cx + 40, 73], [cx + 44, 80]], 2);
  // the neck, and the megaphone: a steel horn turned to his right, brass bell, dark throat
  rect(c, '#24252c', cx - 4, 30, 8, 8);
  poly(c, '#4a4c56', [[cx - 8, 30], [cx + 10, 2], [cx + 12, 34], [cx + 2, 38]]);
  onto(c, () => {
    poly(c, '#8a8c96', [[cx - 8, 30], [cx + 10, 2], [cx + 12, 8], [cx - 2, 31]]);
    poly(c, '#2e3038', [[cx + 2, 38], [cx + 12, 26], [cx + 12, 34]]);
    for (const k of [0.35, 0.7]) stroke(c, '#c8a04a', [[cx - 8 + 18 * k, 30 - 28 * k], [cx + 2 + 10 * k, 38 - 4 * k]], 2);
  });
  oval(c, '#7a5a28', cx + 13, 18, 8, 17); oval(c, '#e0b850', cx + 13, 18, 7, 16); oval(c, '#fff0b0', cx + 11, 10, 2, 6);
  oval(c, '#141418', cx + 14, 18, 4.5, 12.5); oval(c, '#2a1a1a', cx + 15, 19, 2.5, 8); oval(c, '#ff6a3a', cx + 15, 20, 1.2, 3);
}

// The balcony rail in front of his boots, with his drapes on it.
function paintRail(c) {
  rect(c, STONE.deep, 0, 10, 150, 18); rect(c, STONE.base, 0, 6, 150, 6); rect(c, STONE.hi, 0, 6, 150, 1);
  for (let x = 6; x < 146; x += 10) { rect(c, STONE.lit, x, 12, 5, 12); rect(c, STONE.hi, x, 12, 1, 12); rect(c, STONE.deep, x + 4, 12, 1, 12); }
  rect(c, STONE.dark, 0, 24, 150, 4);
  poly(c, '#6a181c', [[54, 8], [96, 8], [92, 28], [75, 24], [58, 28]]);
  rect(c, '#8a2428', 54, 8, 42, 2);
  oval(c, '#c8a04a', 75, 16, 5, 5); oval(c, '#1c1416', 75, 16, 3, 3); rect(c, '#e8e0d0', 74, 15, 2, 2);
}

// A tariff wall: tall, solid steel with a spiked top and customs stripes. Its
// sign goes on the blank plate in the middle. 56x40, standing on its bottom edge.
function paintWall(c) {
  rect(c, '#24161a', 1, 38, 54, 2);
  rect(c, '#5a1c1a', 3, 6, 50, 33); rect(c, '#7a2a22', 3, 6, 50, 4);
  for (let x = 4; x < 52; x += 8) { poly(c, '#9a3a2a', [[x, 30], [x + 4, 30], [x + 8, 38], [x + 4, 38]]); }
  for (let x = 3; x < 53; x += 5) poly(c, '#9a9ca6', [[x, 7], [x + 2, 0], [x + 4, 7]]);
  rect(c, '#3a3c44', 0, 4, 5, 36); rect(c, '#3a3c44', 51, 4, 5, 36); rect(c, '#6a6c76', 0, 4, 1, 36); rect(c, '#6a6c76', 51, 4, 1, 36);
  for (const y of [10, 36]) for (const x of [7, 49]) rect(c, '#c8c0b0', x, y, 2, 2);
  rect(c, '#3a1414', 3, 14, 50, 1);
}

// A wall folded down into its plate: a low striped stub.
function paintPad(c) {
  oval(c, '#1a1418', 15, 9, 15, 5);
  poly(c, '#4a1a18', [[2, 9], [6, 4], [24, 4], [28, 9], [24, 12], [6, 12]]);
  for (let x = 4; x < 26; x += 6) poly(c, '#c84a30', [[x, 5], [x + 3, 5], [x + 5, 11], [x + 2, 11]]);
  rect(c, '#9a9ca6', 7, 4, 16, 1);
}

// A public works site: a wide, low ring of warm work lights on the ground under
// a tall open scaffold with a little crane, bricks and cones. You see straight
// through it, unlike a wall. 64x56, the ring's centre at (32, 44).
function paintSite(c) {
  const y = 44;
  oval(c, '#3a2a18', 32, y, 27, 11); oval(c, '#5a4024', 32, y, 24, 9); oval(c, '#463220', 32, y + 1, 21, 7);
  for (let k = 0; k < 16; k++) { const a = k / 16 * Math.PI * 2; rect(c, k % 2 ? '#ffd27a' : '#ff9a3a', 32 + Math.cos(a) * 25 - 1, y + Math.sin(a) * 10 - 1, 2, 2); }
  for (const x of [11, 53]) { rect(c, '#7a5a34', x - 1, 6, 3, y - 4); rect(c, '#d0a868', x - 1, 6, 1, y - 4); }
  for (const yy of [8, 24]) { rect(c, '#7a5a34', 10, yy, 45, 2); rect(c, '#d0a868', 10, yy, 45, 1); }
  stroke(c, '#7a5a34', [[12, 24], [52, 9]], 1); stroke(c, '#7a5a34', [[12, 9], [52, 24]], 1);
  // the crane jib and its hook
  rect(c, '#e0a020', 52, 0, 2, 8); rect(c, '#e0a020', 30, 0, 24, 2); stroke(c, '#3a2a18', [[33, 2], [33, 15]], 1);
  rect(c, '#3a2a18', 31, 15, 4, 2); rect(c, '#3a2a18', 34, 17, 1, 2);
  // work lamps on the poles
  for (const x of [11, 53]) { rect(c, WARM.lamp, x - 2, 3, 5, 3); rect(c, WARM.hot, x - 1, 4, 3, 1); }
  for (let k = 0; k < 3; k++) for (let j = 0; j < 3 - k; j++) { rect(c, '#a8482a', 20 + j * 6 + k * 3, y + 2 - k * 3, 5, 3); rect(c, '#d06a40', 20 + j * 6 + k * 3, y + 2 - k * 3, 5, 1); }
  for (const x of [42, 49]) { poly(c, '#ff7a2a', [[x - 3, y + 6], [x, y - 2], [x + 3, y + 6]]); rect(c, '#fff0d8', x - 2, y + 2, 4, 1); rect(c, '#3a2418', x - 4, y + 6, 8, 1); }
}

// What a finished site leaves: a low, wide dam of warm concrete with arches. 64x26.
function paintCover(c) {
  rect(c, '#1a1a20', 2, 23, 60, 3);
  poly(c, '#8a7a60', [[2, 24], [6, 4], [58, 4], [62, 24]]);
  onto(c, () => {
    rect(c, '#b8a47e', 2, 4, 60, 4); rect(c, '#6a5c48', 40, 4, 22, 20);
    for (let x = 10; x < 56; x += 15) { oval(c, '#3a3226', x + 4, 24, 5, 9); oval(c, '#241e18', x + 4, 25, 3, 7); }
    for (let x = 6; x < 60; x += 9) rect(c, '#7a6a52', x, 9, 1, 6);
  });
  rect(c, '#e0d0a0', 6, 3, 52, 1);
  rect(c, '#3a3226', 30, 0, 2, 4); rect(c, WARM.lamp, 28, -1, 6, 2);
}

// A sign plate with a word in the pixel font, two pixels to a dot.
const paintSign = (word, plate, ink) => c => {
  const w = textW(word, 2) + 8;
  rect(c, mix(plate, '#000000', 0.45), 0, 0, w, 18); rect(c, plate, 1, 1, w - 2, 16); rect(c, mix(plate, '#ffffff', 0.3), 1, 1, w - 2, 1);
  words(c, word, 4, 4, ink, 2);
};
const SIGNS = {
  tariff: ['TARIFF', '#b0281e', '#ffeedc'], jobs: ['JOBS', '#2a8a3a', '#eaffd8'],
  works: ['WORKS', '#e0a020', '#2a1a08'], waste: ['WASTE', '#4a4a52', '#ff7a6a']
};

const paintLeaf = c => { rect(c, '#f4efe0', 0, 0, 9, 7); rect(c, '#b8b2a0', 0, 6, 9, 1); rect(c, '#a8202a', 1, 1, 7, 2); rect(c, '#3a3a44', 1, 4, 6, 1); };
const paintBolt = c => { oval(c, '#ff6a2a', 5, 5, 5, 5); oval(c, '#ffb050', 5, 5, 3.5, 3.5); oval(c, '#fff0c0', 5, 5, 1.6, 1.6); };
const paintBanner = c => { rect(c, '#3a2a20', 0, 0, 10, 2); poly(c, '#a8202a', [[1, 2], [9, 2], [9, 15], [5, 12], [1, 15]]); rect(c, '#d84a4a', 1, 2, 2, 12); oval(c, '#e8c060', 5, 7, 2, 2); };
const paintStatic = c => { stroke(c, '#7ae0ff', [[0, 5], [3, 1], [5, 8], [8, 2], [10, 5]], 2); rect(c, '#ffffff', 4, 4, 2, 2); };
const paintScrap = c => { rect(c, '#e8e4d4', 0, 0, 6, 4); rect(c, '#6e6a60', 1, 1, 4, 1); };
// under each hero, a warm pool of lamplight, so they stand out on the grey stone
const paintFoot = c => { glowAt(c, '#ffc870', 17, 7, 17, 6, 6, 0.12); oval(c, '#1a1418', 17, 8, 11, 3); c.globalAlpha = 0.5; oval(c, '#000000', 17, 8, 10, 2.5); c.globalAlpha = 1; };
const paintTickUp = c => { rect(c, '#0e0f14', 0, 0, 128, 13); words(c, 'UP  UP  UP  UP', 10, 4, '#7ade6a'); };

// ---------------------------------------------------------------- the fight

let ST;

const onSite = (s, h) => ((h.x - s.x) / 22) ** 2 + ((h.y - s.y) / 12) ** 2 <= 1;
const onPad = (p, h) => ((h.x - p.x) / 15) ** 2 + ((h.y - p.y) / 9) ** 2 <= 1;
const slotsFor = n => (n >= 3 ? 3 : 2);
const lie = () => ST.phase === 3 && !ST.truth;

// ---------- the team ----------

// Build progress on a site from every hero. Each computer adds its own hero's time.
const buildOf = (G, id) => (ST.built[id] || 0) + G.theirs('b').reduce((a, o) => a + (+(o && o[id]) || 0), 0);
// How often each wall has been raised, by anyone.
const raisesOf = (G, i) => ST.raised[i] + G.theirs('w').reduce((a, l) => a + (+(l && l[i]) || 0), 0);

// ---------- signs ----------

function setSigns() {
  const fake = lie();
  ST.walls.forEach(w => w.sign.setTexture(fake ? 'anim_arc_sign_jobs' : 'anim_arc_sign_tariff'));
  ST.sites.forEach(s => s.sign && s.sign.setTexture(fake ? 'anim_arc_sign_waste' : 'anim_arc_sign_works'));
}

// ---------- walls ----------

function raiseWall(G, w) {
  w.up = true; w.left = WALL_MS; w.hp = WALL_HP;
  w.img.setVisible(true); w.pad.setVisible(false);
  w.sign.setPosition(w.x, w.base - 20);
  burst(G, w.x, w.base - 10, 0xc84a30, 12, 24);
  sfx.play('crack');
  floatText(G, w.x, w.base - 44, 'meter climbs faster', '#ff8a7a', { quick: true });
}

function lowerWall(G, w, broke) {
  w.up = false; w.rearm = REARM;
  w.img.setVisible(false); w.pad.setVisible(true);
  w.sign.setPosition(w.x, w.base - 2);
  if (broke) { burst(G, w.x, w.base - 14, 0x9a3a2a, 14, 26); sfx.play('crack'); }
}

function stepWalls(G, dt, local = true) {
  ST.walls.forEach((w, i) => {
    const all = raisesOf(G, i);
    if (all < ST.seen[i]) ST.seen[i] = all;            // someone left: start counting again
    if (all > ST.seen[i]) { ST.seen[i] = all; if (!w.up) raiseWall(G, w); else w.left = WALL_MS; }
    if (w.up) { w.left -= dt; if (w.left <= 0 || w.hp <= 0) lowerWall(G, w, w.hp <= 0); return; }
    w.rearm -= dt;
    w.ready = w.rearm <= 0;
    w.pad.setAlpha(w.ready ? 1 : 0.5);
    // a short stand on the plate, so running across it does not raise it by mistake
    w.step = local && w.ready && !G.down && onPad(PADS[i], G.hero) ? w.step + dt : 0;
    if (w.step >= STEP_MS) { w.step = 0; ST.raised[i]++; ST.seen[i]++; raiseWall(G, w); }
  });
}

// ---------- sites ----------

function spawnSite(G, slot) {
  const spot = SLOTS[slot.j][slot.gen % SLOTS[slot.j].length];
  slot.id = slot.j + '.' + slot.gen;
  slot.x = spot.x; slot.y = spot.y; slot.state = 'open'; slot.done = 0;
  ST.covers = ST.covers.filter(cv => { if (Math.hypot(cv.x - spot.x, cv.y - spot.y) > 30) return true; dropCover(G, cv); return false; });
  slot.img = G.add.image(spot.x, spot.y, 'anim_arc_site').setOrigin(0.5, 44 / 56).setDepth(spot.y - 14);
  slot.sign = G.add.image(spot.x, spot.y - 18, lie() ? 'anim_arc_sign_waste' : 'anim_arc_sign_works').setDepth(spot.y - 13);
  slot.glow = G.add.ellipse(spot.x, spot.y, 48, 22, 0xffb050, 0.18).setDepth(spot.y - 15);
}

function addSlot(G) {
  const slot = { j: ST.sites.length, gen: 0, state: 'gap', gap: 0 };
  ST.sites.push(slot);
  spawnSite(G, slot);
}

function clearSite(slot) {
  ['img', 'sign', 'glow'].forEach(k => { if (slot[k]) { slot[k].destroy(); slot[k] = null; } });
}

function finishSite(G, slot) {
  clearSite(slot);
  slot.state = 'gap'; slot.gap = GAP_MS; slot.gen++;
  ST.M = Math.max(0, ST.M - DROP);
  ST.spiral = Math.max(0, ST.spiral - 0.5);
  ST.covers.push(addCover(G, slot.x, slot.y));
  burst(G, slot.x, slot.y - 8, 0xffd27a, 18, 30);
  sfx.play('ok');
  floatText(G, slot.x, slot.y - 40, 'jobs! meter down', '#ffe27a');
}

function addCover(G, x, y) {
  const img = G.add.image(x, y + 6, 'anim_arc_cover').setOrigin(0.5, 1).setDepth(y + 6);
  return { x, y, hp: COVER_HP, img, box: { x0: x - 30, x1: x + 30, y0: y - 16, y1: y + 6 } };
}

function dropCover(G, cv) { burst(G, cv.x, cv.y - 4, 0xb8a47e, 10, 20); cv.img.destroy(); }

function stepSites(G, dt, local = true) {
  while (ST.sites.length < slotsFor(G.teamSize())) addSlot(G);
  const heroes = G.heroes();
  ST.sites.forEach(s => {
    if (s.state === 'gap') { s.gap -= dt; if (s.gap <= 0) spawnSite(G, s); return; }
    const on = heroes.filter(h => onSite(s, h));
    if (local && !G.down && onSite(s, G.hero)) {
      ST.built[s.id] = Math.round((ST.built[s.id] || 0) + dt * Math.min(1, 2 / on.length));   // two heroes at most count double
    }
    s.done = buildOf(G, s.id);
    s.glow.setAlpha(on.length ? 0.32 + 0.1 * Math.sin(G.clock / 90) : 0.16);
    if (on.length && Math.random() < 0.25) burst(G, s.x + (Math.random() - 0.5) * 30, s.y - 6, 0xffd27a, 1, 10);
    if (s.done >= NEED) finishSite(G, s);
  });
}

// ---------- the meter and his shield ----------

function stepMeter(G, dt) {
  const walls = ST.walls.filter(w => w.up).length;
  const rate = CLIMB[ST.phase] * (1 + ST.spiral) * (1 + 0.2 * (G.teamSize() - 1)) + WALL_RATE * walls;
  ST.spiral = Math.min(SPIRAL, ST.spiral + dt / 25000);
  ST.M = Math.min(100, ST.M + rate * dt / 1000);
  shieldCheck(G);
}

function shieldCheck(G) {
  const on = ST.M >= LINE;
  if (on === ST.shield) return;
  ST.shield = on;
  if (on) { sfx.play('bad'); floatText(G, 240, 152, 'SHIELD UP', '#ff8a7a', { quick: true }); }
  else { sfx.play('boom'); burst(G, 240, 92, 0xfff0b0, 24, 46); floatText(G, 240, 152, 'SHIELD DOWN: FIRE!', '#ffe27a'); G.cameras.main.shake(200, 0.006); }
}

function drawMeter(G) {
  const k = ST.Mshow, ang = Math.PI * (1 - k / 100), c = Math.cos(ang), s = Math.sin(ang);
  const g = ST.needle.clear();
  const tip = { x: DIAL.x + c * (DIAL.r + 2), y: DIAL.y - s * (DIAL.r + 2) };
  const back = { x: DIAL.x + c * (DIAL.r + 14), y: DIAL.y - s * (DIAL.r + 14) };
  const px = -s * 6, py = -c * 6;
  g.fillStyle(0x16161c, 1).fillTriangle(tip.x, tip.y, back.x + px * 1.3, back.y + py * 1.3, back.x - px * 1.3, back.y - py * 1.3);
  g.fillStyle(ST.shield ? 0xff5a3a : 0xffe27a, 1).fillTriangle(tip.x, tip.y, back.x + px, back.y + py, back.x - px, back.y - py);
  // the same meter, small, at the top of the screen for phones
  const b = ST.bar.clear();
  b.fillStyle(0x140f26, 0.9).fillRect(6, 23, 112, 12);
  b.fillStyle(0x3a3d47, 1).fillRect(52, 26, 62, 6);
  b.fillStyle(ST.shield ? 0xe0503c : 0xd8b040, 1).fillRect(52, 26, Math.round(62 * k / 100), 6);
  b.fillStyle(0xffe08a, 1).fillRect(52 + 31, 24, 1, 10);
  ST.label.setText('JOBLESS');
  // the shield: a pale bubble round him while the meter is high
  ST.dome.setVisible(ST.shield).setAlpha(0.14 + 0.06 * Math.sin(G.clock / 120));
  ST.rim.setVisible(ST.shield).setAlpha(0.6 + 0.3 * Math.sin(G.clock / 90));
  // build progress over each site
  const p = ST.bars.clear();
  ST.sites.forEach(st => {
    if (st.state !== 'open') return;
    const f = Math.min(1, st.done / NEED);
    p.fillStyle(0x140f26, 0.9).fillRect(st.x - 17, st.y - 54, 34, 6);
    p.fillStyle(0xffd27a, 1).fillRect(st.x - 16, st.y - 53, Math.round(32 * f), 4);
  });
  ST.walls.forEach(w => {
    if (!w.up) return;
    p.fillStyle(0x140f26, 0.9).fillRect(w.x - 17, w.base - 48, 34, 5);
    p.fillStyle(0xe0503c, 1).fillRect(w.x - 16, w.base - 47, Math.round(32 * Math.max(0, w.left) / WALL_MS), 3);
  });
}

// ---------- his fire ----------

function blockers() {
  const list = ST.walls.filter(w => w.up).map(w => ({ box: w.box, o: w }));
  ST.covers.forEach(cv => list.push({ box: cv.box, o: cv }));
  return list;
}
const inBox = (b, x, y) => x >= b.x0 && x <= b.x1 && y >= b.y0 && y <= b.y1;

function shot(G, key, x, y, vx, vy, r = 5) {
  const img = G.add.image(x, y, 'anim_arc_' + key).setDepth(400);
  ST.bullets.push({ key, x, y, vx, vy, r, img, warn: 0 });
}

// leaflets thrown from the megaphone, landing where a shadow shows first
function leaflets(G, n, aim) {
  for (let i = 0; i < n; i++) {
    const tx = Phaser.Math.Clamp(aim.x + (i ? (Math.random() - 0.5) * 140 : 0), 20, W - 20);
    const ty = Phaser.Math.Clamp(aim.y + (i ? (Math.random() - 0.5) * 60 : 0), AREA.top, AREA.bottom);
    const g = G.add.graphics().setDepth(150);
    const img = G.add.image(MOUTH.x, MOUTH.y, 'anim_arc_leaf').setDepth(400).setVisible(false);
    ST.bullets.push({ key: 'leaf', tx, ty, warn: 850 + i * 120, fly: 520, fx: MOUTH.x, fy: MOUTH.y, g, img, x: MOUTH.x, y: MOUTH.y, vx: 0, vy: 0 });
  }
  sfx.play('whoosh');
}

// the aimed shot: a red line, then a bolt along it
function eyeShot(G, aim, delay = 0) {
  const g = G.add.graphics().setDepth(150);
  ST.bullets.push({ key: 'aim', warn: 480 + delay, g, tx: aim.x, ty: aim.y - 10, x: MOUTH.x, y: MOUTH.y, vx: 0, vy: 0 });
  ST.eyeGlow = 1;
  if (!delay) sfx.play('alert');
}

// a row of banners sweeping down the square, with one gap to slip through
function bannerRow(G, aim) {
  const gap = Phaser.Math.Clamp(aim.x + (Math.random() - 0.5) * 220, 50, W - 50);
  for (let x = 12; x < W; x += 15) if (Math.abs(x - gap) > 32) shot(G, 'banner', x, AREA.top - 10, 0, 40, 6);
  ST.rows.push({ gap, y: AREA.top - 10 });
  sfx.play('alert');
  floatText(G, gap, AREA.top + 6, 'gap', '#ffe27a', { quick: true });
}

// static from the megaphone in a fan
function staticFan(G, n = 7) {
  for (let i = 0; i < n; i++) {
    const a = Math.PI * (0.22 + 0.56 * i / (n - 1));
    shot(G, 'static', MOUTH.x, MOUTH.y + 8, Math.cos(a) * 96, Math.sin(a) * 96, 5);
  }
  sfx.play('crack');
}

function stepBullets(G, dt) {
  const hero = G.hero, hx = hero.x, hy = hero.y - 10, blocks = blockers();
  const hitBlock = (b, x, y) => { const k = blocks.find(k => inBox(k.box, x, y)); if (!k) return false; k.o.hp--; burst(G, x, y, 0xe8e4d4, 4, 12); return true; };
  ST.bullets = ST.bullets.filter(b => {
    if (b.key === 'aim') {
      b.warn -= dt;
      b.g.clear();
      if (b.warn > 0) {
        if (b.warn < 480) b.g.lineStyle(1, 0xff5a3a, Math.floor(b.warn / 80) % 2 ? 0.5 : 0.95).lineBetween(MOUTH.x, MOUTH.y, b.tx, b.ty);
        return true;
      }
      b.g.destroy();
      const d = Math.hypot(b.tx - MOUTH.x, b.ty - MOUTH.y) || 1;
      shot(G, 'bolt', MOUTH.x, MOUTH.y, (b.tx - MOUTH.x) / d * 175, (b.ty - MOUTH.y) / d * 175, 5);
      sfx.play('crack');
      return false;
    }
    if (b.key === 'leaf') {
      if (b.warn > 0) {
        b.warn -= dt;
        b.g.clear().fillStyle(0x0c0d12, 0.35).fillEllipse(b.tx, b.ty, 26, 12)
          .lineStyle(1, 0xffe8c0, Math.floor(b.warn / 90) % 2 ? 0.5 : 1).strokeEllipse(b.tx, b.ty, 26, 12);
        if (b.warn <= 0) b.img.setVisible(true);
        return true;
      }
      b.fly -= dt;
      const k = 1 - Math.max(0, b.fly) / 520;
      b.x = b.fx + (b.tx - b.fx) * k; b.y = b.fy + (b.ty - b.fy) * k - Math.sin(k * Math.PI) * 40;
      b.img.setPosition(b.x, b.y).setAngle(G.clock / 3);
      if (b.fly > 0) return true;
      b.g.destroy(); b.img.destroy();
      // a wall or a dam just in front of the spot shelters it
      const k2 = blocks.find(k => b.tx >= k.box.x0 && b.tx <= k.box.x1 && k.box.y1 >= b.ty - 30 && k.box.y1 <= b.ty + 2);
      if (k2) { k2.o.hp--; burst(G, b.tx, k2.box.y0, 0xe8e4d4, 6, 14); return false; }
      burst(G, b.tx, b.ty, 0xe8e4d4, 8, 18);
      if (Math.hypot(hero.x - b.tx, (hero.y - b.ty) * 1.8) < 15) G.hurt();
      return false;
    }
    b.x += b.vx * dt / 1000; b.y += b.vy * dt / 1000;
    b.img.setPosition(b.x, b.y);
    if (b.key === 'static') b.img.setAngle(Math.floor(G.clock / 60) % 2 ? 0 : 180);
    if (hitBlock(b, b.x, b.y)) { b.img.destroy(); return false; }
    if (Math.hypot(b.x - hx, b.y - hy) < b.r + 5) { G.hurt(); b.img.destroy(); return false; }
    if (b.y > H + 10 || b.x < -10 || b.x > W + 10) { b.img.destroy(); return false; }
    return true;
  });
  ST.rows = ST.rows.filter(r => (r.y += 40 * dt / 1000) < H);
}

// Who he aims at: your own hero (each computer fires at its own player).
function aimAt(G) { return { x: G.hero.x, y: G.hero.y }; }

function attack(G, dt) {
  const hard = ST.shield ? 0.72 : 1, p = ST.phase, aim = aimAt(G);
  ST.leafIn -= dt; ST.eyeIn -= dt; ST.rowIn -= dt; ST.fanIn -= dt;
  if (ST.leafIn <= 0) { ST.leafIn = (p === 1 ? 2800 : 3200) * hard; leaflets(G, p + 2, aim); }
  if (ST.eyeIn <= 0) {
    ST.eyeIn = 3600 * hard;
    const n = ST.shield ? 3 : 1;
    for (let i = 0; i < n; i++) eyeShot(G, { x: aim.x + (i - 1) * (n > 1 ? 26 : 0), y: aim.y }, i * 160);
  }
  if (p >= 2 && ST.rowIn <= 0) { ST.rowIn = (p === 2 ? 6500 : 8500) * hard; bannerRow(G, aim); }
  if (p === 3 && ST.fanIn <= 0) { ST.fanIn = 4600 * hard; staticFan(G); }
}

// ---------- phase setup ----------

function clearPhase(G) {
  ST.bullets.forEach(b => { if (b.img) b.img.destroy(); if (b.g) b.g.destroy(); }); ST.bullets = [];
  ST.rows = [];
  ST.sites.forEach(clearSite); ST.sites = [];
  ST.covers.forEach(cv => cv.img.destroy()); ST.covers = [];
  ST.walls.forEach(w => { if (w.up) lowerWall(G, w, false); w.rearm = 0; });
}

function startPhase(G, n) {
  ST.phase = n;
  ST.M = START; ST.Mshow = START; ST.spiral = 0; ST.shield = true; ST.truth = false; ST.truthIn = 2600;
  ST.leafIn = 1800; ST.eyeIn = 2600; ST.rowIn = 3000; ST.fanIn = 2000;
  ST.built = {}; ST.raised = [0, 0]; ST.seen = [0, 0];
  G.mine('b', ST.built); G.mine('w', ST.raised);
  while (ST.sites.length < slotsFor(G.teamSize())) addSlot(G);
  setSigns();
}

// ---------- the exported fight ----------

export const architect = {
  name: 'The Architect of Order',
  phases: 3,
  home: { x: 240, y: 232 },
  area: AREA,
  bossAt: { x: 240, y: 80 },
  teamHp: 0.7,   // each extra hero adds 70% health: friends build and shoot, so it still goes faster
  boss: null,
  winTitle: 'THE LIGHTS COME BACK ON',
  recap: 'The Depression fed on itself: workers without jobs could not buy the goods that would give others jobs. Raising tariffs to keep out other countries\' goods curbed sales for everyone. Spending on jobs helped: the New Deal put many unemployed people to work on public works, and Japan spent to provide jobs. Despair fed movements calling for a strong leader, and their propaganda.',
  lost: 'The Architect holds the square. Build to bring the meter down, then strike while his shield is broken.',
  wonLine: time => `The square is back at work: ${time}`,

  paint(G) {
    const A = G.A;
    A.image(A.bake('arc_square', W, H, paintSquare));
    A.bake('arc_dial', 180, 112, paintDial, { outline: true });
    A.bake('arc_boss', 96, 100, paintArchitect, { outline: true });
    A.bake('arc_rail', 150, 28, paintRail, { outline: true });
    A.bake('arc_wall', 56, 40, paintWall, { outline: true });
    A.bake('arc_pad', 30, 14, paintPad, { outline: true });
    A.bake('arc_site', 64, 56, paintSite, { outline: true });
    A.bake('arc_cover', 64, 26, paintCover, { outline: true });
    for (const k in SIGNS) { const [word, plate, ink] = SIGNS[k]; A.bake('arc_sign_' + k, textW(word, 2) + 8, 18, paintSign(word, plate, ink), { outline: true }); }
    A.bake('arc_leaf', 9, 7, paintLeaf, { outline: true });
    A.bake('arc_bolt', 11, 11, paintBolt, { outline: true });
    A.bake('arc_banner', 10, 16, paintBanner, { outline: true });
    A.bake('arc_static', 11, 10, paintStatic, { outline: true });
    A.bake('arc_scrap', 6, 4, paintScrap, { outline: true });
    A.bake('arc_foot', 34, 14, paintFoot);
    A.bake('arc_tickup', 128, 13, paintTickUp);
    A.live((c, f) => {
      const r = rnd(9), gone = ST && ST.gone;
      // the stuck ticker blinks out now and then, and a neon sign sputters
      if (!gone && f % 37 < 3) rect(c, '#0e0f14', 351, 97, 126, 11);
      if (f % 23 < 2 || f % 61 < 4) { c.globalAlpha = 0.6; rect(c, '#0c0d12', 30, 112, 30, 9); c.globalAlpha = 1; }
      // lamps breathe
      for (const x of [16, 464]) { c.globalAlpha = 0.05 + 0.03 * Math.sin(f / 5 + x); oval(c, '#ffd090', x, 186, 44, 22); }
      c.globalAlpha = 1;
      // loose newsprint blowing across the square
      for (let i = 0; i < 5; i++) {
        const x = (r() * 520 + f * (0.6 + r() * 0.6)) % 520 - 20, y = 160 + r() * 90 + Math.sin(f / 4 + i) * 3;
        rect(c, '#9a968a', x, y, 4, 2); rect(c, '#6a665c', x, y + 2, 4, 1);
      }
    });
    const dial = G.add.image(DIAL.x - 90, DIAL.y - 92, 'anim_arc_dial').setOrigin(0).setDepth(4);
    const needle = G.add.graphics().setDepth(5);
    const body = G.add.image(240, 142, 'anim_arc_boss').setOrigin(0.5, 1);
    const eye = G.add.ellipse(MOUTH.x, MOUTH.y + 1, 10, 8, 0xff4a2a, 0);
    const rail = G.add.image(240, 124, 'anim_arc_rail').setOrigin(0.5, 0).setDepth(12);
    this.boss = G.add.container(0, 0, [body, eye]).setDepth(10);
    const dome = G.add.ellipse(240, 92, 104, 112, 0xfff0b0, 0.15).setDepth(11);
    const rim = G.add.ellipse(240, 92, 104, 112).setStrokeStyle(2, 0xffe8a0, 0.8).setDepth(11);
    const swirl = G.add.graphics().setDepth(13);
    const bar = G.add.graphics().setDepth(421), bars = G.add.graphics().setDepth(415);
    const label = txt(G, 10, 23, 'JOBLESS', { size: 12, color: '#ffe27a' }).setDepth(422);
    const lights = G.add.rectangle(W / 2, H / 2, W, H, 0xffd890, 0).setDepth(430);
    const walls = PADS.map((p, i) => {
      const base = p.y - 10;
      return {
        i, x: p.x, y: p.y, base, up: false, left: 0, hp: 0, rearm: 0, ready: true, step: 0,
        box: { x0: p.x - 28, x1: p.x + 28, y0: base - 38, y1: base },
        pad: G.add.image(p.x, p.y, 'anim_arc_pad').setDepth(p.y - 12),
        img: G.add.image(p.x, base, 'anim_arc_wall').setOrigin(0.5, 1).setDepth(base).setVisible(false),
        sign: G.add.image(p.x, base - 2, 'anim_arc_sign_tariff').setDepth(base + 1)
      };
    });
    this.view = { dial, needle, body, eye, rail, dome, rim, swirl, bar, bars, label, lights, walls };
    ST = { ...this.view, mouth: MOUTH, line: LINE, phase: 1, M: START, Mshow: START, bullets: [], rows: [], sites: [], covers: [], built: {}, raised: [0, 0], seen: [0, 0], shield: true, spiral: 0, clang: 0, gone: false, eyeGlow: 0 };
  },

  start(G) {
    ST = { ...ST, ...this.view, phase: 1, bullets: [], rows: [], sites: [], covers: [], clang: 0, gone: false };
    // the heroes walk on stone, each in a pool of lamplight
    const hull = G.hero.list[G.hero.list.length - 1];
    hull.setTexture('anim_arc_foot').setScale(1);
    startPhase(G, G.phase);
    drawMeter(G);
  },

  nextPhase(G) {
    clearPhase(G);
    startPhase(G, G.phase);
  },

  // Each phase shows its trick with no words, then hands over.
  demo(G, done) {
    const n = G.phase;
    let t = 0;
    const at = (ms, fn) => { if (t >= ms && t - 30 < ms) fn(); };
    const length = { 1: 7200, 2: 5600, 3: 6000 }[n];
    const site = ST.sites[0];
    const ticking = G.time.addEvent({ delay: 30, loop: true, callback: () => {
      t += 30;
      if (n === 1) {   // the meter climbs, the hero builds it down, then a wall makes it climb faster
        if (t < 3600 && site.state === 'open') {
          const dx = site.x - G.hero.x, dy = site.y - G.hero.y, d = Math.hypot(dx, dy);
          if (d > 3) { G.hero.x += dx / d * Math.min(d, 3.4); G.hero.y += dy / d * Math.min(d, 3.4); }
          else { site.done += 30 * 1.6; if (site.done >= NEED) finishSite(G, site); }
          ST.M = Math.min(100, ST.M + 0.12);
        }
        at(4300, () => raiseWall(G, ST.walls[1]));
        if (t > 4300) ST.M = Math.min(100, ST.M + 0.3);
        shieldCheck(G);
      } else if (n === 2) {   // a banner row sweeps down and breaks on a wall
        at(300, () => raiseWall(G, ST.walls[0]));
        at(700, () => bannerRow(G, { x: 380, y: 200 }));
        at(2400, () => leaflets(G, 3, { x: 100, y: 214 }));
      } else {   // he repaints the signs, then the static fan
        if (t > 300 && t < 2100) { ST.truth = Math.floor(t / 150) % 2 === 0; setSigns(); }
        at(2100, () => { ST.truth = false; setSigns(); sfx.play('bad'); floatText(G, 240, 170, 'He repaints the signs', '#ff8a7a'); });
        at(3600, () => staticFan(G));
      }
      stepBullets(G, 30);
      ST.walls.forEach(w => { if (w.up && w.hp <= 0) lowerWall(G, w, true); });
      ST.Mshow += (ST.M - ST.Mshow) * 0.2;
      drawMeter(G);
      if (t >= length) {
        ticking.remove();
        clearPhase(G);
        startPhase(G, n);
        done();
      }
    } });
  },

  targets(G) {
    return [{ x: BODY.x, y: BODY.y, body: true, open: !ST.shield && !ST.gone }];
  },

  hit(G, t) {
    if (!t.body) return;
    if (ST.shield) {
      burst(G, t.x + (Math.random() - 0.5) * 30, t.y, 0xfff0b0, 5, 14);
      sfx.play('crack');
      if (G.clock - ST.clang > 900) { ST.clang = G.clock; floatText(G, t.x, t.y + 22, 'SHIELDED', '#c9c4d8', { quick: true }); }
      return;
    }
    burst(G, t.x, t.y, 0xffd75e, 12, 28);
    for (let i = 0; i < 3; i++) scrap(G, t.x + (Math.random() - 0.5) * 30, t.y + (Math.random() - 0.5) * 20);
    sfx.play('boom');
    floatText(G, t.x, t.y + 20, '-' + HIT, '#ffd75e');
    this.boss.x = 2; G.time.delayedCall(60, () => { if (this.boss.active) this.boss.x = 0; });
    G.damage(HIT);
  },

  update(G, dt) {
    if (ST.phase === 3) {   // the lie flickers: for a blink the true words show
      ST.truthIn -= dt;
      if (ST.truthIn <= 0) { ST.truth = !ST.truth; ST.truthIn = ST.truth ? 140 : 2400 + Math.random() * 1200; setSigns(); }
    }
    stepWalls(G, dt);
    stepSites(G, dt);
    if (G.phase !== ST.phase || G.over) return;
    stepMeter(G, dt);
    attack(G, dt);
    stepBullets(G, dt);
    ST.covers = ST.covers.filter(cv => { if (cv.hp > 0) return true; dropCover(G, cv); return false; });
    ST.Mshow += (ST.M - ST.Mshow) * Math.min(1, dt / 120);
    ST.eyeGlow = Math.max(0, ST.eyeGlow - dt / 600);
    ST.eye.setFillStyle(0xff4a2a, ST.eyeGlow * 0.9);
    swirl(G);
    drawMeter(G);
  },

  // The square's lights come back, and his coat falls apart into newsprint.
  finale(G, done) {
    clearPhase(G);
    ST.gone = true;
    ST.shield = false;
    sfx.play('boom');
    G.cameras.main.shake(600, 0.008);
    ST.swirl.clear();
    G.add.image(350, 96, 'anim_arc_tickup').setOrigin(0).setDepth(3);
    G.tweens.add({ targets: ST.lights, alpha: 0.16, duration: 2200 });
    G.tweens.add({ targets: ST, Mshow: 0, duration: 2400, onUpdate: () => drawMeter(G) });
    G.tweens.add({ targets: this.boss, alpha: 0, y: 8, duration: 2400, delay: 600 });
    for (let i = 0; i < 40; i++) G.time.delayedCall(i * 70, () => scrap(G, 220 + Math.random() * 40, 50 + Math.random() * 70, true));
    G.time.delayedCall(2600, () => { drawMeter(G); ST.bar.clear(); ST.label.setText(''); });
    G.time.delayedCall(4200, done);
  }
};

// A scrap of his newspaper coat, fluttering down.
function scrap(G, x, y, far) {
  const s = G.add.image(x, y, 'anim_arc_scrap').setDepth(14).setScale(far ? 1.4 : 1);
  G.tweens.add({ targets: s, x: x + (Math.random() - 0.5) * (far ? 160 : 50), y: y + (far ? 110 + Math.random() * 60 : 30), angle: 360 * (Math.random() - 0.5) * 2, alpha: 0, duration: far ? 2200 : 700, onComplete: () => s.destroy() });
}

// Leaflets swirling round him.
function swirl(G) {
  const g = ST.swirl.clear();
  for (let i = 0; i < 9; i++) {
    const a = G.clock / 900 + i * 0.7, x = 240 + Math.cos(a) * (52 + (i % 3) * 8), y = 84 + Math.sin(a) * 18 + Math.sin(G.clock / 300 + i) * 4;
    if (Math.sin(a) < -0.2) continue;   // behind him
    g.fillStyle(0x24252c, 1).fillRect(x - 1, y - 1, 6, 5);
    g.fillStyle(0xf4efe0, 1).fillRect(x, y, 4, 3);
  }
}

// Chapter 26's boss, the Iron Warden. A gray guard tower on legs, wrapped in
// barbed wire, with a searchlight for an eye and empty shop shelves in its base.
// It stands in the floodlit strip behind the Berlin Wall. You stand in the West.
//
// The Arms Race. The Warden has two meters, Arms and Goods. Crates drop in the
// West. Open one (walk onto it) and you get an upgrade: faster shots, a shield
// that takes one hit, or a longer dash. The Warden matches every crate anyone on
// the team opens by building a gun on its tower, and every gun costs it Goods
// (and a little more each second to keep up). Shooting its searchlight eye
// barely scratches it. When Goods hit zero, shortages hit: the queues spill over
// the strip, its legs buckle and its core (the empty shop in its base) opens for
// 8 seconds. The Wall blocks shots from the West, so you go under it by one of
// the two tunnels and hit the core from the floodlit strip. Then it refills its
// Goods and the race starts again.
//   Attacks: searchlight sweeps (caught = a ring of wire pins you, then bolts:
//   dash out), aimed bolts from the eye, and one more attack for each gun:
//   rocket line (a lane), wire fan (coils that stay a while), tank (rolls down a
//   lane), and the cheap pipe gun (two bolts).
//  1 Three crates break it alone. Guns: rocket, wire, tank.
//  2 It builds cheaper, simpler guns (pipe guns between the real ones), so it
//    takes four crates. Bricks rain from the Wall.
//  3 It starts with all four guns and fires them all at once. Every crate makes
//    it fire sooner. Two crates break it. One last collapse and the Wall falls.
// 1 to 4 players (src/fight/team.js): each player's computer drops its own
// crates (one at a time, two at a time with 3 or 4 players) and shares how many
// it opened (G.mine('c')). The Warden builds for the team's total, and each
// extra player adds one crate to what breaks it and 90% to its health, so more
// players race faster but nobody waits. Attacks aim at any hero.
//
// History used (Stearns ch26, chapter26-text.txt):
//   the Wall was built in 1961 to stop people leaving East Berlin for the West,
//     and came down at the end of the Cold War (p. 776 glossary, lines 1672-1678,
//     and lines 1711-1714: barbed-wire fences and armed patrols kept people in)
//   the Soviet economy put heavy industry and weapons first, so even simple
//     items like bathtub plugs ran short, and long lines for goods stayed part
//     of life (lines 1926-1955)
//   the arms buildup pushed "an afflicted Soviet economy to virtual collapse"
//     (lines 1253-1255), and the Soviets kept pace by settling "for somewhat
//     simpler systems" (lines 2104-2108)
//   the West had rising consumer prosperity, televisions in most homes
//     (lines 136, 1071-1074)

import { W, H } from '../../config.js';
import { rect, poly, oval, blob, stroke, rnd, wash, onto, mix } from '../../core/anime.js';
import { burst, floatText, txt } from '../../core/ui.js';
import { sfx } from '../../core/sfx.js';

// ---------------------------------------------------------------- layout

export const EAST = { top: 124, bottom: 142 };    // the floodlit sand strip behind the Wall
export const WALL_Y = 144;                         // top of the Wall's cap
export const WALL_H = 36;                          // cap plus west face plus its foot
export const WEST = { top: 186, bottom: 252 };     // the wet square in the West
export const AREA = { top: EAST.top, bottom: WEST.bottom };
export const TUNNELS = [96, 384];                  // two tunnels under the Wall
export const BOSS_W = 140, BOSS_H = 128;
export const BOSS_AT = { x: 240, y: 78 };          // middle of the tower on screen
export const BOSS_X = BOSS_AT.x - BOSS_W / 2, BOSS_Y = 142 - BOSS_H;   // its feet stand on the sand
export const EYE = { x: 70, y: 31 };               // the searchlight, in the boss picture
export const SLOTS = [{ x: 14, y: 30 }, { x: 126, y: 30 }, { x: 32, y: 80 }, { x: 108, y: 80 }];   // where it builds guns

const STEEL = { base: '#7a8296', dark: '#4c5368', deep: '#2c3044', light: '#a9b2c6', hi: '#e2e8f2' };
const CONC = { base: '#8e9098', dark: '#62656f', deep: '#3e414c', light: '#b4b6bc', hi: '#d8d8d6' };
const NIGHT = ['#05071a', '#0a1030', '#121c46', '#1c2a5a', '#2c3866'];
const SODIUM = '#ffb24a', SODIUM_HI = '#ffd98a', FLOOD = '#eaf4ff', FLOOD_BLUE = '#a8c8ff';
const RED = '#d8323a';
const GRAFFITI = ['#ff5a8e', '#38cce4', '#ffd23a', '#6ade5a', '#a27aff', '#ff8a3a'];

const glow = (c, col, x, y, rx, ry, n = 8, a = 0.06) => {
  c.save();
  for (let i = n; i >= 1; i--) { c.globalAlpha = a; oval(c, col, x, y, rx * i / n, ry * i / n); }
  c.restore();
};
const alpha = (c, a, fn) => { c.save(); c.globalAlpha = a; fn(); c.restore(); };

// ---------------------------------------------------------------- the square

// A tall Plattenbau block: concrete panels, a grid of windows (most dark, a few
// lit low and warm), and a row of shops on the ground floor.
function block(c, x0, x1, top, ground, r, shade = 0) {
  const base = mix('#39405e', '#262b44', shade), lit = mix('#4d5576', '#333a58', shade), dark = mix('#252a42', '#181c30', shade);
  rect(c, dark, x0, top, x1 - x0, ground - top);
  rect(c, base, x0 + 2, top + 2, x1 - x0 - 4, ground - top - 2);
  rect(c, lit, x0 + 2, top + 2, 3, ground - top - 2);
  rect(c, mix(lit, '#8a90a8', 0.4), x0, top, x1 - x0, 2);       // roof edge catches the sky
  for (let x = x0 + 10; x < x1 - 4; x += 14) rect(c, dark, x, top + 3, 1, ground - top - 3);   // panel joints
  for (let y = top + 6; y < ground - 30; y += 12) {
    rect(c, dark, x0 + 2, y + 9, x1 - x0 - 4, 1);
    for (let x = x0 + 4; x < x1 - 9; x += 14) {
      const v = r();
      const win = v < 0.07 ? '#e8a858' : v < 0.13 ? '#a8784a' : v < 0.2 ? '#2e3a5c' : '#161a2c';
      rect(c, '#10131f', x, y, 8, 7);
      rect(c, win, x + 1, y + 1, 6, 5);
      if (v < 0.07) { rect(c, '#ffd88a', x + 2, y + 2, 3, 2); rect(c, '#6a4a30', x + 4, y + 1, 1, 5); }
      else if (v >= 0.13) rect(c, '#2a3454', x + 1, y + 1, 2, 1);   // a cold glint of sky on the glass
      rect(c, mix(base, '#9aa0b8', 0.3), x, y + 7, 8, 1);           // the sill
    }
  }
}

// A shop with nothing to sell: bare shelves behind the glass, a sign with no goods on it.
function shop(c, x, y, w) {
  rect(c, '#14161f', x, y, w, 22);
  rect(c, '#2e2c34', x + 2, y + 2, w - 4, 18);
  for (let i = 0; i < 4; i++) alpha(c, 0.1, () => oval(c, '#ffe0a0', x + w / 2, y + 4, 4 + i * 5, 3 + i * 3));   // one weak bulb
  oval(c, '#fff0c0', x + w / 2, y + 3, 1, 1);
  for (const sy of [y + 8, y + 13, y + 18]) { rect(c, '#7a6a52', x + 3, sy, w - 6, 1); rect(c, '#3a3028', x + 3, sy + 1, w - 6, 1); }
  rect(c, '#9aa4b8', x + 4, y + 5, 1, 2);   // a single jar on the top shelf, nothing else
  alpha(c, 0.25, () => poly(c, '#8aa0c8', [[x + 4, y + 20], [x + 9, y + 2], [x + 12, y + 2], [x + 7, y + 20]]));   // glass sheen
  rect(c, '#55586a', x, y - 4, w, 4); rect(c, '#c8b070', x + 3, y - 3, w - 6, 2);   // the sign band
  rect(c, '#55586a', x, y + 21, w, 2);
}

// A floodlight pole on the strip, bent over the sand with a hard white lamp.
function pole(c, x, foot, top, dir) {
  rect(c, '#1c2034', x - 2, top, 4, foot - top);
  rect(c, '#6a7088', x - 2, top, 1, foot - top);
  stroke(c, '#1c2034', [[x, top + 2], [x + dir * 4, top - 3], [x + dir * 10, top - 4]], 3);
  rect(c, '#2a2e40', x + dir * 10 - 4, top - 6, 8, 4);
  rect(c, FLOOD, x + dir * 10 - 3, top - 2, 6, 2);
  rect(c, '#3a3e50', x - 4, foot - 2, 8, 3);
}

// A Czech hedgehog: three crossed girders that stop tanks.
function hedgehog(c, x, y) {
  alpha(c, 0.35, () => oval(c, '#3a3428', x + 1, y + 1, 7, 2));
  stroke(c, '#1e2230', [[x - 6, y], [x + 5, y - 9]], 2);
  stroke(c, '#1e2230', [[x + 6, y], [x - 5, y - 9]], 2);
  stroke(c, '#3a3e52', [[x - 7, y - 4], [x + 7, y - 4]], 2);
  rect(c, '#8a90a6', x - 5, y - 8, 1, 1); rect(c, '#8a90a6', x + 4, y - 8, 1, 1);
}

export function paintBerlin(c) {
  const r = rnd(26), q = rnd(61);
  // night sky, with a faint cold haze over the city
  wash(c, NIGHT, 0, 118);
  for (let i = 0; i < 70; i++) { const x = q() * W, y = 2 + q() * 70; rect(c, q() < 0.25 ? '#c8d4ff' : '#5a6898', x, y, 1, 1); }
  for (const [x, y] of [[64, 30], [188, 22], [300, 40], [452, 26]]) { rect(c, '#e8f0ff', x, y, 1, 1); rect(c, '#6a7aa8', x - 1, y, 3, 1); rect(c, '#6a7aa8', x, y - 1, 1, 3); }
  // far searchlights from towers along the border, crossing in the sky
  alpha(c, 0.07, () => { poly(c, FLOOD_BLUE, [[22, 112], [26, 112], [150, -10], [104, -10]]); poly(c, FLOOD_BLUE, [[452, 108], [456, 108], [380, -10], [336, -10]]); });
  alpha(c, 0.05, () => { poly(c, FLOOD, [[23, 112], [25, 112], [132, -10], [120, -10]]); poly(c, FLOOD, [[453, 108], [455, 108], [364, -10], [352, -10]]); });
  // the TV tower far off in the east
  rect(c, '#151b38', 118, 24, 3, 76); rect(c, '#222a4c', 118, 24, 1, 76);
  oval(c, '#151b38', 119, 42, 7, 7); oval(c, '#222a4c', 117, 40, 4, 4);
  rect(c, '#151b38', 115, 49, 9, 3); rect(c, '#151b38', 119, 12, 1, 12);
  rect(c, '#ff4a4a', 119, 11, 1, 1);
  // far blocks, low and dark
  for (const [x0, x1, top] of [[130, 190, 74], [182, 262, 66], [252, 300, 78], [292, 350, 70]]) {
    rect(c, '#0e1328', x0, top, x1 - x0, 50);
    for (let y = top + 5; y < 112; y += 8) for (let x = x0 + 3; x < x1 - 4; x += 7) rect(c, r() < 0.05 ? '#6a5038' : '#121834', x, y, 4, 4);
  }
  // cold floodlit haze rising behind the tower, so it stands out
  for (let i = 9; i >= 1; i--) alpha(c, 0.045, () => oval(c, '#6a86c8', 240, 96, 30 + i * 11, 30 + i * 8));
  // the two near blocks, east side
  block(c, -6, 160, 52, 98, r, 0.1);
  block(c, 322, 490, 44, 98, r, 0);
  // a warm sodium wash climbing the facades from the street
  for (let i = 0; i < 10; i++) alpha(c, 0.035, () => rect(c, SODIUM, 0, 70 + i * 3, W, 50 - i * 3));
  // ground floor shops, and the street in front of them
  rect(c, '#1c2030', 0, 96, W, 24);
  for (const x of [6, 50, 96, 330, 376, 422]) shop(c, x, 98, 38);
  rect(c, '#151824', 0, 120, W, 4);
  rect(c, '#3a3a40', 0, 119, W, 1);
  // the inner fence: posts, mesh and a run of barbed wire on top
  for (let x = 2; x < W; x += 16) { rect(c, '#2a2e3e', x, 112, 2, 13); rect(c, '#6a7088', x, 112, 1, 13); }
  alpha(c, 0.3, () => { for (let x = 0; x < W; x += 4) { stroke(c, '#8a90a8', [[x, 114], [x + 6, 124]], 1); stroke(c, '#8a90a8', [[x + 6, 114], [x, 124]], 1); } });
  for (let x = 0; x < W; x += 6) { rect(c, '#9aa0b8', x, 112, 4, 1); rect(c, '#c8ccd8', x + 2, 111, 1, 3); }
  // the death strip: raked sand under the floodlights
  rect(c, '#8c8470', 0, 124, W, 22);
  for (let y = 124; y < 146; y += 2) rect(c, y % 4 ? '#988f78' : '#a49a80', 0, y, W, 1);
  for (let i = 0; i < 160; i++) rect(c, r() < 0.5 ? '#b8ae92' : '#7a725e', r() * W, 124 + r() * 22, 2 + r() * 3, 1);
  for (const x of [44, 150, 330, 436]) {   // pools of white light on the sand
    for (let i = 10; i >= 1; i--) alpha(c, 0.045, () => oval(c, '#f4ecd2', x, 134, 8 + i * 8, 2 + i * 1.3));
  }
  // the patrol track, two ruts along the strip
  for (const y of [129, 139]) { rect(c, '#766e5a', 0, y, W, 1); alpha(c, 0.5, () => rect(c, '#c8c0a4', 0, y + 1, W, 1)); }
  for (const [x, y] of [[14, 128], [196, 127], [288, 128], [468, 129]]) hedgehog(c, x, y);
  for (const [x, dir] of [[44, 1], [150, 1], [330, -1], [436, -1]]) pole(c, x, 126, 66, dir);
  // tunnel exits on the east side, timber hatches in the sand
  for (const x of TUNNELS) {
    alpha(c, 0.4, () => oval(c, '#3a3428', x, 140, 13, 3));
    rect(c, '#0a0a10', x - 9, 133, 18, 7);
    rect(c, '#6a4a2e', x - 11, 132, 22, 2); rect(c, '#a07a4a', x - 11, 132, 22, 1);
    rect(c, '#6a4a2e', x - 11, 132, 2, 9); rect(c, '#6a4a2e', x + 9, 132, 2, 9);
    rect(c, '#7a6a4a', x - 4, 133, 1, 7); rect(c, '#7a6a4a', x + 3, 133, 1, 7);
    for (const y of [135, 138]) rect(c, '#8a7a5a', x - 4, y, 8, 1);   // the ladder down
  }
  // the square in the West: wet cobbles, getting bigger toward us
  rect(c, '#121828', 0, 176, W, H - 176);
  let row = 0;
  for (let y = 178; y < H; row++) {
    const h = Math.round(2 + (y - 178) / 26), w = h * 2 + 2, off = (row * 3.7 * h) % w;
    for (let x = -off; x < W; x += w) {
      const v = r(), col = v < 0.3 ? '#1e253a' : v < 0.75 ? '#212940' : '#252e48';
      rect(c, col, x + 1, y, w - 1, h - 1);
      if (r() < 0.6) rect(c, mix(col, '#5a6a94', 0.3), x + 2, y, w - 3, 1);   // a wet top edge
    }
    y += h;
  }
  // light on the wet stone: cold spill over the Wall, warm pools from the West lamps
  c.save(); c.globalCompositeOperation = 'lighter';
  for (let i = 10; i >= 1; i--) { c.globalAlpha = 0.028; oval(c, '#7a90c8', 240, 186, 60 + i * 22, 8 + i * 3); }
  for (const x of [14, 466]) for (let i = 10; i >= 1; i--) { c.globalAlpha = 0.03; oval(c, '#ffcf98', x, 240, 20 + i * 10, 6 + i * 3.4); }
  for (let i = 8; i >= 1; i--) { c.globalAlpha = 0.02; oval(c, '#8a9ac8', 240, 226, 50 + i * 18, 10 + i * 4); }
  c.restore();
  // puddles that hold the lights and the paint on the Wall
  for (const [x, y, rx, ry, col] of [[60, 236, 28, 5, '#ffcf98'], [176, 214, 18, 3.5, GRAFFITI[1]], [312, 244, 30, 5, GRAFFITI[0]], [420, 212, 20, 4, GRAFFITI[2]], [250, 203, 16, 2.5, GRAFFITI[3]]]) {
    oval(c, '#0c1224', x, y, rx, ry);
    oval(c, '#182444', x - 1, y - 0.5, rx * 0.85, ry * 0.65);
    alpha(c, 0.55, () => { for (let k = -2; k <= 2; k++) rect(c, mix(col, '#182444', 0.35), x + k * rx * 0.3 - 2, y - 1 + (k % 2), 4 + (k === 0 ? 3 : 0), 1); });
    rect(c, '#9aaad8', x - rx * 0.5, y - ry * 0.6, rx * 0.4, 1);
  }
  // tunnel mouths on the West side, dug at the foot of the Wall
  for (const x of TUNNELS) {
    alpha(c, 0.5, () => oval(c, '#05060c', x, 194, 18, 5));
    poly(c, '#06070c', [[x - 12, 184], [x + 12, 184], [x + 10, 196], [x - 10, 196]]);
    poly(c, '#12141e', [[x - 9, 186], [x + 9, 186], [x + 7, 194], [x - 7, 194]]);
    for (const [px, w] of [[-13, 3], [10, 3]]) { rect(c, '#5a3e26', x + px, 181, w, 16); rect(c, '#9a744a', x + px, 181, 1, 16); }
    rect(c, '#5a3e26', x - 14, 180, 28, 3); rect(c, '#b0885a', x - 14, 180, 28, 1);
    for (const y of [188, 192]) rect(c, '#4a3a2a', x - 5, y, 10, 1);
    rect(c, '#4a3a2a', x - 5, 186, 1, 9); rect(c, '#4a3a2a', x + 4, 186, 1, 9);
    for (let k = 0; k < 6; k++) rect(c, '#3a3428', x - 18 + k * 7, 197 + (k % 2), 3, 1);   // dug-out dirt
  }
}

// Two West street lamps at the front corners, warm white, drawn over the play area.
export function paintFront(c) {
  for (const x of [8, 472]) {
    rect(c, '#0a0c16', x - 2, 166, 4, 96); rect(c, '#4a5068', x - 2 + (x < 240 ? 0 : 3), 166, 1, 96);
    rect(c, '#0a0c16', x - 5, 256, 10, 6); rect(c, '#3a4058', x - 5, 256, 10, 1);
    stroke(c, '#0a0c16', [[x, 168], [x + (x < 240 ? 6 : -6), 160]], 3);
    const hx = x + (x < 240 ? 8 : -8);
    poly(c, '#0a0c16', [[hx - 7, 164], [hx + 7, 164], [hx + 4, 156], [hx - 4, 156]]);
    rect(c, '#fff0d0', hx - 5, 162, 10, 2); rect(c, '#ffffff', hx - 3, 162, 6, 1);
    for (let i = 6; i >= 1; i--) alpha(c, 0.07, () => oval(c, '#ffe2b8', hx, 165, 4 + i * 4, 2 + i * 2.4));
  }
}

// The Wall itself: a rounded cap, the West face covered in paint, and a foot.
// It is its own picture so heroes behind it on the strip draw under it.
export function paintWall(c) {
  const r = rnd(9);
  const top = 0, face = 7, foot = 32;
  rect(c, CONC.dark, 0, face, W, foot - face);
  rect(c, CONC.base, 0, face, W, foot - face - 3);
  for (let y = face; y < foot - 3; y += 3) for (let x = 0; x < W; x += 5) if (r() < 0.25) rect(c, r() < 0.5 ? CONC.light : '#7e8088', x + r() * 4, y, 1, 1);
  // the paint: big bubble pieces that run across the slabs, with tags and drips between
  const piece = (x0, n, col, y0) => {
    const dark = mix(col, '#14142a', 0.55), lit = mix(col, CONC.base, 0.15), hi = mix(col, '#ffffff', 0.55);
    for (let k = 0; k < n; k++) {   // fat letters, each a little higher or lower
      const lx = x0 + k * 11, ly = y0 + (k % 2 ? -1 : 1);
      blob(c, '#14142a', [[lx - 1, ly + 13], [lx - 1, ly], [lx + 6, ly - 2], [lx + 12, ly + 1], [lx + 12, ly + 13], [lx + 5, ly + 15]]);
      blob(c, dark, [[lx, ly + 12], [lx, ly + 1], [lx + 6, ly - 1], [lx + 11, ly + 2], [lx + 11, ly + 12], [lx + 5, ly + 14]]);
      blob(c, lit, [[lx + 1, ly + 10], [lx + 1, ly + 1], [lx + 6, ly], [lx + 10, ly + 2], [lx + 10, ly + 10], [lx + 5, ly + 12]]);
      rect(c, hi, lx + 2, ly + 2, 3, 1); rect(c, hi, lx + 2, ly + 3, 1, 3);
      rect(c, dark, lx + 4 + (k % 3), ly + 5, 2, 4);   // the hole that makes it a letter
    }
    for (let k = 0; k < n; k++) if (r() < 0.6) rect(c, lit, x0 + 3 + k * 11 + r() * 6, y0 + 13, 1, 3 + r() * 5);   // drips
  };
  const pieces = [[4, 3, GRAFFITI[0]], [70, 4, GRAFFITI[1]], [150, 2, GRAFFITI[2]], [196, 3, GRAFFITI[4]], [292, 4, GRAFFITI[3]], [366, 2, GRAFFITI[5]], [418, 4, GRAFFITI[0]]];
  // tags and scribbles first, underneath
  for (let x = 0; x < W; x += 9) {
    const col = mix(GRAFFITI[(r() * GRAFFITI.length) | 0], CONC.base, 0.35), y = face + 3 + r() * 16;
    if (r() < 0.55) stroke(c, col, [[x, y + 4], [x + 2, y], [x + 4, y + 4], [x + 6, y + 1], [x + 8, y + 3]], 1);
  }
  pieces.forEach(([x, n, col]) => piece(x, n, col, face + 4 + (x % 3)));
  // a smiling face and a star stencil
  oval(c, '#14142a', 266, face + 12, 8, 8); oval(c, '#ffd23a', 266, face + 12, 7, 7); rect(c, '#14142a', 263, face + 9, 2, 2); rect(c, '#14142a', 268, face + 9, 2, 2); stroke(c, '#14142a', [[262, face + 14], [264, face + 16], [268, face + 16], [270, face + 14]], 1);
  oval(c, '#14142a', 129, face + 11, 6, 6); oval(c, '#38cce4', 129, face + 11, 5, 5); rect(c, '#e8fbff', 127, face + 8, 2, 1);
  // the joints between the slabs show through the paint
  for (let x = 0; x < W; x += 24) { rect(c, CONC.deep, x, face, 1, foot - face); rect(c, CONC.light, x + 1, face, 1, foot - face - 3); }
  // light from the West lamps grazes the bottom, the top sits in cold floodlight
  alpha(c, 0.12, () => rect(c, '#ffe2b8', 0, foot - 10, W, 7));
  alpha(c, 0.15, () => rect(c, '#10142a', 0, face, W, 4));
  // the round cap on top
  rect(c, CONC.deep, 0, top, W, face + 1);
  rect(c, CONC.light, 0, top + 1, W, 3);
  rect(c, CONC.hi, 0, top + 1, W, 1);
  rect(c, CONC.dark, 0, top + 5, W, 2);
  for (let x = 12; x < W; x += 24) rect(c, CONC.deep, x, top, 1, face);
  // the foot, and its shadow on the cobbles
  rect(c, CONC.deep, 0, foot - 3, W, 3);
  alpha(c, 0.55, () => rect(c, '#05060c', 0, foot, W, 4));
}

// ---------------------------------------------------------------- the Warden

// Coils of barbed wire along a line: loops with little barbs.
function wire(c, pts, n, col = '#b8bcc8') {
  for (let i = 0; i <= n; i++) {
    const t = i / n, k = t * (pts.length - 1), j = Math.min(pts.length - 2, Math.floor(k)), f = k - j;
    const x = pts[j][0] + (pts[j + 1][0] - pts[j][0]) * f, y = pts[j][1] + (pts[j + 1][1] - pts[j][1]) * f;
    const jt = (i * 7) % 5, rx = 3.5 + (jt % 3) * 0.6, ry = 2.6 + (jt % 2) * 0.8, yy = y + (jt % 3) - 1;
    c.save(); c.strokeStyle = '#1a1c28'; c.lineWidth = 1; c.beginPath(); c.ellipse(x + 0.5, yy + 0.5, rx, ry, 0, 0, 7); c.stroke();
    c.strokeStyle = col; c.beginPath(); c.ellipse(x, yy, rx, ry, 0, Math.PI * (1 + jt * 0.05), Math.PI * 2.2); c.stroke(); c.restore();
    if (jt % 2) rect(c, '#ffffff', x - 3, yy - 2, 1, 1); else rect(c, '#e8ecf4', x + 2, yy + 1, 1, 1);
  }
}

function leg(c, hip, knee, foot, back) {
  const S = back ? { base: STEEL.dark, dark: STEEL.deep, light: STEEL.base } : STEEL;
  stroke(c, S.dark, [hip, knee], back ? 8 : 10, back ? 7 : 8);
  stroke(c, S.base, [[hip[0] - 1, hip[1] - 1], [knee[0] - 1, knee[1] - 1]], back ? 5 : 6, back ? 4 : 5);
  stroke(c, S.light, [[hip[0] - 2, hip[1] - 2], [knee[0] - 2, knee[1] - 2]], 1);
  stroke(c, S.dark, [knee, foot], back ? 6 : 8, back ? 5 : 6);
  stroke(c, S.base, [[knee[0] - 1, knee[1]], [foot[0] - 1, foot[1] - 2]], back ? 3 : 4, back ? 2 : 3);
  if (!back) stroke(c, '#e0a020', [[knee[0] + (hip[0] - knee[0]) * 0.3, knee[1] + (hip[1] - knee[1]) * 0.3 + 3], [hip[0], hip[1] + 4]], 1);   // a piston rod
  oval(c, S.dark, knee[0], knee[1], back ? 4 : 5, back ? 4 : 5); oval(c, S.base, knee[0] - 1, knee[1] - 1, back ? 2.5 : 3.5, back ? 2.5 : 3.5);
  if (!back) rect(c, STEEL.hi, knee[0] - 2, knee[1] - 3, 2, 1);
  // a clawed foot
  const [fx, fy] = foot, w = back ? 7 : 9;
  poly(c, S.dark, [[fx - w, fy + 1], [fx - w + 2, fy - 4], [fx + w - 2, fy - 4], [fx + w, fy + 1]]);
  rect(c, S.light, fx - w + 2, fy - 4, w * 2 - 4, 1);
  for (const dx of [-w, 0, w - 2]) rect(c, S.deep || STEEL.deep, fx + dx, fy, 2, 2);
}

export function paintWarden(c, down = false) {
  const cx = 70;
  if (!down) {
    // shadow under it on the sand
    alpha(c, 0.45, () => oval(c, '#2a2418', cx, 124, 62, 4));
    // legs behind, then the front pair: long walker legs with the knees up high
    leg(c, [56, 94], [30, 74], [26, 122], true);
    leg(c, [84, 94], [110, 74], [114, 122], true);
    leg(c, [44, 94], [12, 66], [6, 124], false);
    leg(c, [96, 94], [128, 66], [134, 124], false);
  } else {
    // shortages: the legs buckle out sideways and the base sits low on the sand
    // (the picture is drawn SAG lower, so these feet still stand on the strip)
    alpha(c, 0.5, () => oval(c, '#2a2418', cx, 110, 66, 4));
    leg(c, [56, 94], [28, 100], [24, 108], true);
    leg(c, [84, 94], [112, 100], [116, 108], true);
    leg(c, [44, 94], [14, 92], [9, 110], false);
    leg(c, [96, 94], [126, 92], [131, 110], false);
  }
  // the hip frame the legs hang from
  poly(c, STEEL.deep, [[34, 92], [106, 92], [100, 100], [40, 100]]);
  rect(c, STEEL.base, 38, 92, 64, 2); for (let x = 44; x < 98; x += 9) rect(c, STEEL.deep, x, 94, 2, 4);
  oval(c, STEEL.dark, 44, 95, 4, 4); oval(c, STEEL.dark, 96, 95, 4, 4); rect(c, STEEL.hi, 42, 93, 2, 1); rect(c, STEEL.hi, 94, 93, 2, 1);
  // the base: a shop with bare shelves behind its glass, under a faded awning
  rect(c, CONC.deep, 36, 62, 68, 32);
  rect(c, CONC.base, 38, 64, 64, 28);
  rect(c, CONC.light, 38, 64, 3, 28); rect(c, CONC.dark, 98, 64, 4, 28);
  rect(c, '#1a1c26', 44, 72, 52, 18);
  rect(c, '#2c2a32', 46, 74, 48, 15);
  for (let i = 0; i < 4; i++) alpha(c, 0.12, () => oval(c, '#ffe0a0', 70, 75, 5 + i * 6, 3 + i * 3));
  oval(c, '#fff0c0', 70, 74, 1.5, 1);
  for (const y of [78, 83, 88]) { rect(c, '#c8b48a', 47, y, 46, 1); rect(c, '#3a3028', 47, y + 1, 46, 1); for (const x of [50, 70, 90]) rect(c, '#4a4038', x, y + 1, 1, 2); }
  rect(c, '#a8b0c0', 52, 75, 2, 3); rect(c, '#e8ecf0', 52, 75, 1, 1);   // one jar, the only thing on sale
  rect(c, '#d8c8a0', 84, 85, 4, 3); rect(c, '#3a3028', 85, 86, 2, 1);   // an empty price card
  alpha(c, 0.22, () => { poly(c, '#9ab0d8', [[50, 90], [57, 72], [62, 72], [55, 90]]); poly(c, '#9ab0d8', [[66, 90], [72, 72], [74, 72], [68, 90]]); });
  for (let x = 40; x < 100; x += 6) { rect(c, (x / 6) % 2 ? '#a84a44' : '#d8ccb8', x, 66, 6, 4); rect(c, (x / 6) % 2 ? '#6a2a2a' : '#9a907e', x, 70, 6, 1); }   // the awning
  rect(c, STEEL.deep, 38, 65, 64, 1);
  // the shaft: square concrete, joints and stains, the lit side to the left
  rect(c, CONC.deep, 48, 38, 44, 24);
  rect(c, CONC.base, 50, 38, 40, 24);
  onto(c, () => {
    rect(c, CONC.light, 50, 38, 12, 24); rect(c, CONC.hi, 50, 38, 2, 24);
    rect(c, CONC.dark, 80, 38, 10, 24);
    for (const y of [46, 54]) rect(c, CONC.deep, 50, y, 40, 1);
    for (let i = 0; i < 5; i++) rect(c, '#6e6a66', 56 + i * 7, 40 + (i % 3) * 3, 1, 6 + (i % 2) * 5);   // rust streaks
  });
  rect(c, '#14161e', 56, 46, 6, 9); rect(c, '#2a3248', 57, 47, 4, 4); rect(c, '#e8a040', 57, 52, 4, 1);   // a slot window
  // barbed wire wrapped round it
  wire(c, [[46, 58], [94, 44]], 9, '#c8ccd8');
  wire(c, [[34, 62], [106, 62]], 14);
  // the cabin: an eight-sided box with windows all round, scowling down
  poly(c, CONC.deep, [[16, 12], [124, 12], [118, 46], [22, 46]]);
  poly(c, CONC.dark, [[18, 14], [34, 14], [36, 44], [24, 44]]);                 // left side face
  poly(c, CONC.dark, [[106, 14], [122, 14], [116, 44], [104, 44]]);              // right side face
  poly(c, CONC.base, [[34, 14], [106, 14], [104, 44], [36, 44]]);                // front face
  onto(c, () => {
    rect(c, CONC.light, 34, 14, 72, 2);
    poly(c, CONC.light, [[34, 14], [40, 14], [42, 44], [36, 44]]);
    rect(c, CONC.deep, 22, 42, 96, 2);
  });
  for (const x of [48, 92]) rect(c, CONC.dark, x, 30, 1, 13);
  rect(c, CONC.dark, 36, 36, 68, 1);
  rect(c, '#24262e', 40, 33, 10, 5); rect(c, '#c8c8c0', 41, 34, 2, 3); rect(c, '#c8c8c0', 44, 34, 1, 3); rect(c, '#c8c8c0', 46, 34, 2, 3);   // a tower number
  for (const x of [94, 99]) rect(c, '#6e6a66', x, 37, 1, 6);
  // the window band, dipping toward the middle like a frown
  poly(c, '#0c1020', [[20, 18], [62, 23], [70, 25], [78, 23], [120, 18], [119, 28], [21, 28]]);
  poly(c, '#1a2440', [[22, 20], [62, 25], [70, 27], [78, 25], [118, 20], [117, 27], [23, 27]]);
  for (const x of [34, 48, 92, 106]) rect(c, CONC.deep, x, 18, 2, 10);
  alpha(c, 0.55, () => { for (const x of [24, 52, 96]) poly(c, '#5a7ab0', [[x, 27], [x + 4, 21], [x + 7, 21], [x + 3, 27]]); });
  rect(c, '#ff6a4a', 26, 24, 2, 1); rect(c, '#ff6a4a', 112, 24, 2, 1);          // a guard's lamp inside
  // the searchlight eye: a big drum lamp sticking out of the front
  oval(c, STEEL.deep, EYE.x, EYE.y + 1, 15, 14);
  oval(c, STEEL.dark, EYE.x, EYE.y, 14, 13);
  oval(c, STEEL.base, EYE.x - 1, EYE.y - 1, 12, 11);
  rect(c, STEEL.hi, EYE.x - 8, EYE.y - 10, 5, 1);
  oval(c, '#24122a', EYE.x, EYE.y, 10, 9.5);
  oval(c, FLOOD_BLUE, EYE.x, EYE.y, 9, 8.5);
  oval(c, FLOOD, EYE.x, EYE.y, 7, 6.5);
  oval(c, '#ffffff', EYE.x - 1, EYE.y - 1, 4.5, 4);
  for (const dx of [-4, 0, 4]) rect(c, '#9ab8e8', EYE.x + dx, EYE.y - 8, 1, 16);   // the grill
  rect(c, '#9ab8e8', EYE.x - 8, EYE.y, 16, 1);
  // brackets hold the lamp, and a hood shades it
  poly(c, STEEL.deep, [[54, 18], [86, 18], [82, 22], [58, 22]]);
  rect(c, STEEL.light, 56, 18, 28, 1);
  // the roof slab with its overhang, a red star, an aerial and a horn
  poly(c, CONC.deep, [[8, 6], [132, 6], [126, 13], [14, 13]]);
  rect(c, CONC.light, 10, 6, 120, 2); rect(c, CONC.hi, 12, 6, 116, 1);
  rect(c, '#1c1e28', 14, 12, 112, 1);
  const sx = 70, sy = 3;
  poly(c, RED, [[sx, sy - 3], [sx + 1, sy - 1], [sx + 4, sy - 1], [sx + 2, sy + 1], [sx + 3, sy + 4], [sx, sy + 2], [sx - 3, sy + 4], [sx - 2, sy + 1], [sx - 4, sy - 1], [sx - 1, sy - 1]]);
  rect(c, '#ff9a8a', sx - 1, sy - 1, 1, 1);
  rect(c, STEEL.deep, 112, 0, 1, 6); rect(c, STEEL.light, 108, 1, 9, 1); rect(c, '#ff4a4a', 112, 0, 1, 1);
  rect(c, STEEL.dark, 22, 2, 8, 4); rect(c, STEEL.light, 22, 2, 8, 1); poly(c, STEEL.dark, [[30, 2], [34, 0], [34, 7], [30, 5]]);
  // barbed wire along the roof edge
  wire(c, [[12, 12], [128, 12]], 20, '#c8ccd8');
  // a cold rim of floodlight from behind, on its right edges
  const rim = '#9ab4e8';
  stroke(c, rim, [[122, 15], [117, 43]], 1); rect(c, rim, 101, 64, 1, 28);
  // empty gun mounts: where it builds each new gun
  for (const s of SLOTS) { rect(c, STEEL.deep, s.x - 4, s.y - 3, 8, 6); rect(c, STEEL.base, s.x - 3, s.y - 2, 6, 2); rect(c, '#e0a020', s.x - 3, s.y + 1, 6, 1); }
}

// The guns it builds to match you. The cheap ones come later, made simpler.
export const GUN_W = 26, GUN_H = 18;
export const paintGun = kind => c => {
  if (kind === 'rocket') {   // a pod of red-tipped rockets
    rect(c, STEEL.deep, 2, 4, 20, 12); rect(c, STEEL.base, 3, 5, 18, 10); rect(c, STEEL.light, 3, 5, 18, 1);
    for (const y of [6, 10]) for (const x of [5, 11, 17]) { oval(c, '#1a1c28', x + 1, y + 2, 2.5, 2); oval(c, RED, x + 1, y + 1, 1.5, 1.5); rect(c, '#ffb0a0', x, y, 1, 1); }
    rect(c, STEEL.dark, 20, 7, 5, 4); rect(c, '#e0a020', 22, 8, 2, 2);
  } else if (kind === 'wire') {   // a drum of barbed wire that throws it out in a fan
    oval(c, STEEL.deep, 12, 9, 10, 8); oval(c, STEEL.dark, 12, 9, 8.5, 6.5); oval(c, '#9aa0b0', 12, 9, 6, 4.5);
    for (let a = 0; a < 6; a++) rect(c, '#e8ecf4', 12 + Math.cos(a) * 5, 9 + Math.sin(a) * 3.5, 1, 1);
    oval(c, STEEL.deep, 12, 9, 2, 2);
    rect(c, STEEL.dark, 20, 6, 6, 6); rect(c, STEEL.light, 20, 6, 6, 1);
  } else if (kind === 'tank') {   // a tank hatch: it sends tanks rolling down a lane
    poly(c, '#3a4a32', [[1, 16], [3, 8], [21, 8], [24, 16]]); rect(c, '#5a6a46', 4, 8, 16, 2);
    rect(c, '#2a3424', 8, 4, 10, 5); rect(c, '#5a6a46', 8, 4, 10, 1);
    rect(c, '#2a3424', 18, 5, 8, 2);
    for (let x = 3; x < 23; x += 4) oval(c, '#1a1e18', x + 1, 15, 1.5, 1.5);
    rect(c, RED, 11, 11, 3, 2);
  } else {   // 'simple': a plain pipe gun, cheaper and simpler
    rect(c, STEEL.deep, 4, 6, 10, 9); rect(c, STEEL.base, 5, 7, 8, 7); rect(c, STEEL.light, 5, 7, 8, 1);
    rect(c, STEEL.deep, 13, 8, 12, 4); rect(c, STEEL.light, 13, 8, 12, 1); rect(c, '#14161e', 24, 9, 2, 2);
  }
};

// ---------------------------------------------------------------- props and attacks

// A person in the queue on the east side: long coat, hat or headscarf, a string bag.
export const QUEUER_W = 10, QUEUER_H = 18;
export const paintQueuer = k => c => {
  const coats = ['#4a3e36', '#3a4048', '#2e3a4e', '#4a4630', '#56404a'], coat = coats[k % coats.length];
  rect(c, '#1a1a20', 3, 15, 2, 3); rect(c, '#1a1a20', 6, 15, 2, 3);
  rect(c, coat, 2, 6, 7, 10); rect(c, mix(coat, '#c8b090', 0.3), 2, 6, 2, 10); rect(c, mix(coat, '#000000', 0.35), 7, 6, 2, 10);
  oval(c, '#d8b090', 5.5, 4, 2.5, 2.5);
  if (k % 2) { rect(c, mix(coat, '#a08060', 0.4), 2, 1, 7, 3); rect(c, mix(coat, '#a08060', 0.4), 3, 4, 1, 3); }   // headscarf
  else { rect(c, '#24242c', 2, 2, 7, 1); rect(c, '#24242c', 3, 0, 5, 2); }   // hat
  if (k % 3 === 0) { stroke(c, '#c8c0a0', [[1, 10], [0, 14], [3, 14], [2, 10]], 1); }   // an empty string bag
}

// The upgrade crate that drops in the West, and the parachute it comes down on.
export const CRATE_W = 18, CRATE_H = 16;
export const paintCrate = c => {
  rect(c, '#5a3e26', 1, 3, 16, 12); rect(c, '#a87a4a', 2, 4, 14, 10); rect(c, '#c89a60', 2, 4, 14, 1);
  rect(c, '#5a3e26', 2, 8, 14, 1);
  rect(c, '#7a5634', 13, 4, 3, 10);
  poly(c, '#1a4a8a', [[9, 5], [14, 9], [11, 9], [11, 13], [7, 13], [7, 9], [4, 9]]);
  poly(c, '#7ad8ff', [[9, 6], [12, 8.5], [10, 8.5], [10, 12], [8, 12], [8, 8.5], [6, 8.5]]);
  rect(c, '#e8fbff', 8, 7, 1, 1);
};
export const CHUTE_W = 26, CHUTE_H = 20;
export const paintChute = c => {
  blob(c, '#c8d0e0', [[2, 10], [6, 3], [13, 1], [20, 3], [24, 10], [19, 8], [13, 9], [7, 8]]);
  onto(c, () => { rect(c, '#e8f0ff', 0, 0, 13, 10); rect(c, '#3a8ad8', 10, 0, 6, 10); rect(c, '#9aa6c0', 18, 0, 8, 10); });
  for (const x of [3, 13, 23]) stroke(c, '#d8dce8', [[x, 10], [13, 19]], 1);
};

// What it throws: a chunk of the Wall, an aimed bolt of light, a rocket, a tank.
export const paintBrick = c => {
  poly(c, CONC.deep, [[0, 3], [3, 0], [9, 1], [10, 5], [6, 7], [1, 6]]);
  poly(c, CONC.base, [[1, 3], [3, 1], [8, 2], [9, 4], [6, 6], [2, 5]]);
  rect(c, CONC.hi, 3, 1, 3, 1); rect(c, '#ff5a8e', 5, 4, 2, 1);
};
export const paintBolt = c => {
  oval(c, FLOOD_BLUE, 5, 5, 4.5, 4.5); oval(c, FLOOD, 5, 5, 3, 3); oval(c, '#ffffff', 4.5, 4.5, 1.5, 1.5);
};
export const paintRocket = c => {
  poly(c, '#ffb24a', [[0, 4], [4, 2], [4, 6]]); rect(c, '#fff0a0', 2, 3, 2, 2);
  rect(c, '#9aa0b0', 4, 2, 10, 4); rect(c, '#e8ecf4', 4, 2, 10, 1);
  poly(c, RED, [[14, 2], [18, 4], [14, 6]]);
  rect(c, '#4c5368', 4, 0, 3, 2); rect(c, '#4c5368', 4, 6, 3, 2);
};
export const TANK_W = 34, TANK_H = 20;
export const paintTank = c => {
  rect(c, '#1a1e18', 1, 12, 30, 7); for (let x = 3; x < 30; x += 5) { oval(c, '#3a3e34', x + 1, 15.5, 2, 2); rect(c, '#6a6e5a', x, 14, 1, 1); }
  poly(c, '#3a4a32', [[2, 13], [5, 8], [28, 8], [31, 13]]); rect(c, '#5e7048', 5, 8, 23, 2);
  oval(c, '#3a4a32', 16, 7, 7, 4); oval(c, '#5e7048', 15, 6, 5, 2.5);
  rect(c, '#2a3424', 21, 5, 13, 2); rect(c, '#5e7048', 21, 5, 13, 1);
  poly(c, RED, [[9, 9], [10, 10], [12, 10], [10.5, 11], [11, 13], [9, 11.5], [7, 13], [7.5, 11], [6, 10], [8, 10]]);
};
export const WIRE_W = 22, WIRE_H = 18;
export const paintWireCoil = c => {
  rect(c, '#3a3e50', 2, 6, 2, 12); rect(c, '#3a3e50', 18, 6, 2, 12); rect(c, '#8a90a8', 2, 6, 1, 12); rect(c, '#8a90a8', 18, 6, 1, 12);   // two stakes
  for (let k = 0; k < 5; k++) {
    const x = 3 + k * 4;
    c.save(); c.strokeStyle = '#14161f'; c.lineWidth = 1; c.beginPath(); c.ellipse(x + 0.5, 10.5, 3.5, 6, 0, 0, 7); c.stroke();
    c.strokeStyle = k % 2 ? '#c8ccd8' : '#e8ecf4'; c.beginPath(); c.ellipse(x, 10, 3.5, 6, 0, Math.PI * 0.9, Math.PI * 2.3); c.stroke(); c.restore();
    rect(c, '#ffffff', x - 3, 7, 1, 1); rect(c, '#ffffff', x + 2, 13, 1, 1);
  }
};

// A short dark stage for the still pictures and the Phaser side alike.
export function paintAll(A) {
  A.image(A.bake('wd_berlin', W, H, paintBerlin));
  A.bake('wd_wall', W, WALL_H, paintWall);
  A.bake('wd_front', W, H, paintFront);
  A.bake('wd_warden', BOSS_W, BOSS_H, c => paintWarden(c), { outline: true });
  A.bake('wd_warden_down', BOSS_W, BOSS_H, c => paintWarden(c, true), { outline: true });
  for (const k of ['rocket', 'wire', 'tank', 'simple']) A.bake('wd_gun_' + k, GUN_W, GUN_H, paintGun(k), { outline: true });
  for (let k = 0; k < 5; k++) A.bake('wd_queuer' + k, QUEUER_W, QUEUER_H, paintQueuer(k), { outline: true });
  A.bake('wd_crate', CRATE_W, CRATE_H, paintCrate, { outline: true });
  A.bake('wd_chute', CHUTE_W, CHUTE_H, paintChute, { outline: true });
  A.bake('wd_brick', 11, 8, paintBrick, { outline: true });
  A.bake('wd_bolt', 10, 10, paintBolt);
  A.bake('wd_rocket', 18, 8, paintRocket, { outline: true });
  A.bake('wd_tank', TANK_W, TANK_H, paintTank, { outline: true });
  A.bake('wd_wire', WIRE_W, WIRE_H, paintWireCoil);
}

// The queues outside the empty shops: [x, y, facing left].
export const QUEUES = [[44, 116], [36, 117], [28, 116], [20, 117], [12, 116], [4, 117], [128, 116], [138, 117], [148, 116], [370, 117], [362, 116], [354, 117], [346, 116], [416, 116], [426, 117], [436, 116], [446, 117], [456, 116], [466, 117]];

// ---------------------------------------------------------------- more pictures for the fight

// Wet cobbles splashing under your feet (the arena's hero rides a boat by default).
function paintBoots(c) {
  oval(c, '#0c1224', 13, 4, 12, 3); oval(c, '#1e2a48', 12, 3.5, 9, 2); rect(c, '#9aaad8', 6, 2, 5, 1); rect(c, '#c8d4f0', 16, 3, 3, 1);
}

// What the Wall leaves when it comes down: broken slabs with paint on them, and the cobbles joined.
function paintRubble(c) {
  const r = rnd(44);
  rect(c, '#151b2c', 0, 0, W, WALL_H);
  for (let y = 4; y < WALL_H; y += 4) for (let x = (y % 8) * 2; x < W; x += 9) rect(c, r() < 0.5 ? '#1e253a' : '#252e48', x, y, 8, 3);
  for (let i = 0; i < 26; i++) {
    const x = 8 + i * 18 + r() * 8, y = 12 + r() * 14, w = 8 + r() * 10, col = r() < 0.4 ? GRAFFITI[(r() * GRAFFITI.length) | 0] : CONC.base;
    poly(c, CONC.deep, [[x - 1, y + 7], [x + 1, y - 1], [x + w, y + 1], [x + w + 1, y + 8]]);
    poly(c, col, [[x, y + 6], [x + 2, y], [x + w - 1, y + 2], [x + w, y + 6]]);
    rect(c, CONC.hi, x + 2, y + 1, w / 2, 1);
  }
  for (let i = 0; i < 80; i++) rect(c, r() < 0.5 ? CONC.light : CONC.dark, r() * W, 6 + r() * 28, 1 + r() * 2, 1);
  alpha(c, 0.4, () => rect(c, '#05060c', 0, WALL_H - 4, W, 4));
}

// The cold grade over the whole square: darker at the edges.
function paintGrade(c) {
  const g = c.createRadialGradient(240, 170, 120, 240, 150, 320);
  g.addColorStop(0, 'rgba(4,6,20,0)'); g.addColorStop(1, 'rgba(4,6,20,0.45)');
  c.fillStyle = g; c.fillRect(0, 0, W, H);
}

// ---------------------------------------------------------------- the fight

const SEAM_MID = (EAST.bottom + WEST.top) / 2;
const TUN_HALF = 10;
const EYE_AT = { x: BOSS_AT.x, y: BOSS_Y + EYE.y };
const CORE = { x: BOSS_AT.x, y: BOSS_Y + 82 };     // the empty shop in its base
const SAG = 14;                                     // how far it sinks when it collapses
const BOSS_DEPTH = 120;                             // heroes on the strip stand in front of it
const FOOT = { x: BOSS_AT.x, y: BOSS_Y + BOSS_H };  // it leans and sinks about its feet
const COLLAPSE_MS = 8000;
const DMG = { core: 5, eye: 0.5, far: 0.25 };
const NEED = { 1: 3, 2: 4, 3: 2 };                  // crates to break it, alone (+1 for each friend)
const BUILDS = { 1: ['rocket', 'wire', 'tank', 'rocket'], 2: ['simple', 'rocket', 'simple', 'tank', 'simple', 'wire'], 3: ['rocket', 'wire', 'tank', 'simple'] };
const GUN_COOL = { rocket: 6200, wire: 6800, tank: 7200, simple: 3800 };
const BASE_GAP = { 1: 2700, 2: 2300, 3: 2600 };
const CRATE_GAP = { 1: 1600, 2: 1400, 3: 1300 };
const VOLLEY_MS = 5600;
const UPKEEP = 0.7;                                 // Goods a second for each gun it keeps up
const FALL = 1200;
const UPGRADES = ['rapid', 'shield', 'dash'];
const UP_NAME = { rapid: 'Faster shots!', shield: 'Shield up!', dash: 'Longer dash!' };
const CRATE_SPOTS = [];
for (let x = 36; x <= 444; x += 34) for (const y of [206, 226, 246]) if (y > 214 || TUNNELS.every(t => Math.abs(x - t) > 28)) CRATE_SPOTS.push({ x, y });

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const pick = a => a[Math.floor(Math.random() * a.length)];
const sideOf = p => (p.y <= EAST.bottom ? 'E' : p.y >= WEST.top ? 'W' : 'T');

// Where a gun sits on the tower, and which way it points.
function gunAt(i) {
  const s = SLOTS[i], left = s.x < BOSS_W / 2;
  return { x: BOSS_X + s.x + (left ? -8 : 8), y: BOSS_Y + s.y, left };
}
const muzzleOf = i => { const g = gunAt(i); return { x: g.x + (g.left ? -12 : 12), y: g.y + ST.sag }; };

// The next place to walk to on the way to a goal, going under the Wall by a tunnel.
export function route(from, goal) {
  const a = sideOf(from), b = goal.y <= SEAM_MID ? 'E' : 'W';
  const lip = s => (s === 'E' ? EAST.bottom - 6 : WEST.top + 8);
  if (a === 'T') {
    const t = TUNNELS.reduce((m, x) => (Math.abs(x - from.x) < Math.abs(m - from.x) ? x : m));
    return { x: t, y: lip(b) };
  }
  if (a === b) return goal;
  const t = TUNNELS.reduce((m, x) => (Math.abs(from.x - x) + Math.abs(x - goal.x) < Math.abs(from.x - m) + Math.abs(m - goal.x) ? x : m));
  if (Math.abs(from.x - t) > 4) return { x: t, y: lip(a) };
  return { x: t, y: lip(b) };
}

// All the crates the team has opened this phase: mine and everyone else's.
function teamCrates(G) { return ST.mine + G.theirs('c').reduce((s, v) => s + (+v || 0), 0); }

// A hit on you, unless a shield takes it.
function ouch(G) {
  ST.touched++;   // for the watch page: how often something reached you
  if (G.frozen || G.over || G.down || G.safeFor > 0 || G.dashFor > 0) return;
  if (ST.up.shield > 0) {
    ST.up.shield--;
    G.safeFor = 1000;
    sfx.play('ok');
    floatText(G, G.hero.x, G.hero.y - 30, 'Shield!', '#7ad8ff', { quick: true });
    return;
  }
  G.hurt();
}

function say(G, line, ms = 4000) {
  ST.title.setText(line).setAlpha(1).setVisible(true);
  ST.titleLeft = ms;
}
function hint(G, id, line, ms = 4000) {
  if (ST.hinted[id]) return;
  ST.hinted[id] = true;
  say(G, line, ms);
}

// ---------- the Wall ----------

// Nobody walks through the Wall. Only the two tunnels go under it.
function wallStep(G) {
  const h = G.hero;
  if (h.y <= EAST.bottom || h.y >= WEST.top) { ST.tun = null; ST.side = h.y <= EAST.bottom ? 'E' : 'W'; return; }
  if (ST.tun == null) {
    const t = TUNNELS.find(x => Math.abs(h.x - x) <= TUN_HALF);
    if (t == null) { h.y = ST.side === 'E' ? EAST.bottom : WEST.top; return; }
    ST.tun = t;
  }
  h.x = clamp(h.x, ST.tun - TUN_HALF, ST.tun + TUN_HALF);
}

// ---------- the guns ----------

function setGun(G, i, kind, free = false) {
  const g = gunAt(i), img = ST.gunImg[i];
  ST.guns[i] = { kind, cool: 2600 + i * 500 + Math.random() * 600 };
  img.setTexture('anim_wd_gun_' + kind).setPosition(g.x - FOOT.x, g.y - FOOT.y).setFlipX(g.left).setAlpha(1).setScale(1.7);
  G.tweens.add({ targets: img, scaleX: 1.25, scaleY: 1.25, duration: 260 });
  if (!free) { bits(G, g.x, g.y, 0xffe08a, 10, 18, BOSS_DEPTH + 2); sfx.play('drum'); }
}

function dropGuns(G) {
  ST.guns.forEach((gun, i) => {
    if (!gun) return;
    const img = ST.gunImg[i], g = gunAt(i);
    bits(G, g.x, g.y + ST.sag, 0x9aa0b0, 8, 20, BOSS_DEPTH + 2);
    G.tweens.add({ targets: img, y: g.y - FOOT.y + 60, alpha: 0, duration: 700 });
  });
  ST.guns = [null, null, null, null];
}

function gunCount() { return ST.guns.filter(Boolean).length; }

// A crate was opened somewhere on the team: the Warden matches it.
function build(G) {
  const n = ST.cycleBuilds++;
  ST.goods -= 100 / (NEED[ST.phase] + G.teamSize() - 1);
  if (ST.phase === 3 && gunCount() === 4) {
    ST.volleyIn = Math.min(ST.volleyIn, 900);   // no room for more: it fires everything sooner
  } else {
    const list = BUILDS[ST.phase];
    const slot = ST.phase === 3 ? ST.guns.findIndex(g => !g) : n % 4;
    setGun(G, slot, list[n % list.length]);
  }
  ST.says = (ST.says + 1) % 3;
  floatText(G, BOSS_AT.x, BOSS_Y + 4, ['"We will match it."', '"We will match it."', '"We will not fall behind."'][ST.says], '#c8d4ff');
  if (ST.goods <= 0) collapse(G);
}

function stepBuild(G, dt) {
  const total = teamCrates(G);
  if (total > ST.built) { ST.pending += total - ST.built; ST.built = total; }
  if (ST.down > 0 || ST.pending <= 0) return;
  ST.buildIn -= dt;
  if (ST.buildIn > 0) return;
  ST.pending--;
  ST.buildIn = 700;
  build(G);
}

// ---------- shortages ----------

function collapse(G) {
  ST.goods = 0;
  ST.down = COLLAPSE_MS;
  ST.cycleBuilds = 0;
  clearHazards();
  endTrap(G);
  dropGuns(G);
  ST.collapses++;
  sfx.play('boom');
  G.cameras.main.shake(700, 0.01);
  G.tweens.add({ targets: ST.boss, angle: 2.5, duration: 500 });
  // the queues spill out over the strip
  ST.queuers.forEach((q, i) => G.tweens.add({ targets: q.img, x: 14 + ((i * 97) % 452), y: EAST.top + 4 + ((i * 7) % 14), duration: 900 }));
  if (ST.collapses === 1) say(G, 'Shortages! It spent everything on guns. Go through a tunnel and hit its open core!', 5000);
  else say(G, 'Shortages! The core is open. Through a tunnel, quick!', 3200);
}

function rise(G) {
  ST.down = 0;
  ST.goods = 100;
  ST.baseIn = 1600;
  sfx.play('rumble');
  G.tweens.add({ targets: ST.boss, angle: 0, duration: 600 });
  ST.queuers.forEach(q => G.tweens.add({ targets: q.img, x: q.x, y: q.y, duration: 900 }));
  if (ST.phase === 3) { ST.guns.forEach((g, i) => { if (!g) setGun(G, i, BUILDS[3][i]); }); ST.volleyIn = 3000; }
  say(G, 'It refills its Goods and the race starts again. Open more crates.', 3200);
}

// ---------- crates ----------

function spawnCrate(G, at) {
  const h = G.hero;
  const free = CRATE_SPOTS.filter(s => Math.hypot(s.x - h.x, s.y - h.y) > 60 && ST.crates.every(c => Math.hypot(c.x - s.x, c.y - s.y) > 50));
  const s = at || pick(free.length ? free : CRATE_SPOTS);
  ST.crates.push({
    x: s.x, y: s.y, t: 0, landed: false,
    shade: G.add.ellipse(s.x, s.y + 2, 20, 6, 0x05060c, 1).setAlpha(0).setDepth(7),
    glow: soft(G, s.x, s.y - 6, 40, 32, 0x7ad8ff).setAlpha(0).setDepth(8),
    img: G.add.image(s.x, -20, 'anim_wd_crate').setDepth(s.y),
    chute: G.add.image(s.x, -36, 'anim_wd_chute').setDepth(s.y)
  });
}

// Flying bits, like the arena's burst, but drawn over the Wall or the tower.
function bits(G, x, y, color, n, dist, depth) {
  for (let i = 0; i < n; i++) {
    const a = Math.random() * Math.PI * 2, d = dist * (0.5 + Math.random() * 0.5);
    const p = G.add.rectangle(x, y, 2, 2, color).setDepth(depth);
    G.tweens.add({ targets: p, x: x + Math.cos(a) * d, y: y + Math.sin(a) * d, alpha: 0, duration: 350 + Math.random() * 200, onComplete: () => p.destroy() });
  }
}

// A soft round glow, tinted, added on top as light.
const soft = (G, x, y, w, h, col) => G.add.image(x, y, 'anim_wd_soft').setTint(col).setBlendMode(1).setScale(w / 64, h / 48);

function dropCrate(c) { [c.shade, c.glow, c.img, c.chute].forEach(o => o.destroy()); }

function stepCrates(G, dt, demo = false) {
  const max = G.teamSize() >= 3 ? 2 : 1;
  if (!demo && ST.down <= 0 && ST.crates.length < max) {
    ST.crateIn -= dt;
    if (ST.crateIn <= 0) { spawnCrate(G); ST.crateIn = CRATE_GAP[ST.phase]; }
  }
  const h = G.hero;
  ST.crates = ST.crates.filter(c => {
    c.t += dt;
    const k = Math.min(1, c.t / FALL), y = -20 + (c.y - 6 + 20) * (1 - (1 - k) * (1 - k));
    c.img.setPosition(c.x + Math.sin(c.t / 300) * (1 - k) * 4, y);
    c.chute.setPosition(c.img.x, y - 16).setAlpha(k < 1 ? 1 : Math.max(0, c.chute.alpha - dt / 300));
    c.shade.setAlpha(0.5 * k).setScale(0.4 + 0.6 * k);
    if (k >= 1 && !c.landed) { c.landed = true; burst(G, c.x, c.y, 0xc8d4f0, 6, 14); sfx.play('crack'); }
    c.glow.setAlpha(c.landed ? 0.6 + Math.sin(G.clock / 160) * 0.2 : 0);
    if (!demo && c.landed && !G.down && Math.abs(h.x - c.x) < 15 && Math.abs(h.y - c.y) < 13) { openCrate(G, c); return false; }
    return true;
  });
}

function openCrate(G, c) {
  dropCrate(c);
  ST.mine++;
  G.mine('c', ST.mine);
  ST.opened++;
  const cap = { rapid: 2, shield: 2, dash: 2 };
  let up = UPGRADES[(ST.opened - 1) % 3];
  if (ST.up[up] >= cap[up]) up = UPGRADES.find(u => ST.up[u] < cap[u]);
  if (up) { ST.up[up]++; floatText(G, c.x, c.y - 22, UP_NAME[up], '#7ad8ff'); }
  else { G.hearts = Math.min(5, G.hearts + 1); G.drawHearts(); floatText(G, c.x, c.y - 22, 'A heart back!', '#7ad8ff'); }
  burst(G, c.x, c.y - 6, 0x7ad8ff, 12, 22);
  sfx.play('pickup');
  hint(G, 'crate', 'Every upgrade you open, it matches with a new gun. But each gun costs it Goods.', 4200);
}

// What the upgrades do to your shots and your dash.
function upgradesStep(G) {
  if (G.shots > ST.lastShots) { ST.lastShots = G.shots; G.shotCool -= 90 * ST.up.rapid; }
  if (G.dashFor > ST.lastDash) { G.dashFor += 50 * ST.up.dash; G.dashCool -= 120 * ST.up.dash; }
  ST.lastDash = G.dashFor;
}

// ---------- caught in the searchlight ----------

const TRAP_R = 22;
function catchHero(G) {
  const h = G.hero;
  ST.caughtCool = 4200;
  const coils = [];
  for (let i = 0; i < 8; i++) {
    const a = i * Math.PI / 4, x = h.x + Math.cos(a) * TRAP_R, y = h.y + Math.sin(a) * TRAP_R * 0.6;
    coils.push(G.add.image(x, y - 6, 'anim_wd_wire').setDepth(y).setScale(0.75));
  }
  ST.trap = { x: h.x, y: h.y, t: 0, len: 3200, coils };
  sfx.play('alert');
  ST.hz.push({ kind: 'bolts', t: 0, warn: 500, n: 3, gap: 330, fired: 0, from: () => ({ x: EYE_AT.x, y: EYE_AT.y + ST.sag }), at: { x: h.x, y: h.y }, shots: [] });
  hint(G, 'trap', 'Caught in the searchlight! Wire walls pin you down. Dash out before the bolts land.', 3600);
}

function endTrap(G) {
  if (!ST.trap) return;
  ST.trap.coils.forEach(c => c.destroy());
  ST.trap = null;
}

function trapStep(G, dt) {
  const T = ST.trap;
  if (!T) return;
  T.t += dt;
  const h = G.hero, dx = h.x - T.x, dy = (h.y - T.y) / 0.6, d = Math.hypot(dx, dy);
  if (G.down || T.t > T.len) { endTrap(G); return; }
  if (d > TRAP_R - 4) {
    if (G.dashFor > 0) { burst(G, h.x, h.y - 6, 0xc8ccd8, 8, 16); endTrap(G); return; }
    const k = (TRAP_R - 4) / d;
    h.x = T.x + dx * k; h.y = T.y + dy * k * 0.6;
  }
}

// ---------- attacks ----------

function laneY(p) {
  return p.y <= SEAM_MID ? clamp(Math.round(p.y), EAST.top + 4, EAST.bottom) : clamp(Math.round(p.y), WEST.top + 4, WEST.bottom);
}

function baseAttack(G) {
  const heroes = G.heroes();
  if (!heroes.length) return;
  const p = pick(heroes);
  const opts = ST.phase >= 2 ? ['sweep', 'bolts', 'bricks'] : ['sweep', 'bolts'];
  const kind = opts[ST.baseN++ % opts.length];
  if (kind === 'sweep') {
    const left = p.x > 240;
    ST.hz.push({ kind: 'sweep', t: 0, warn: 900, len: 2500, y: laneY(p), x0: left ? 10 : W - 10, x1: left ? W - 10 : 10 });
    sfx.play('alert');
  } else if (kind === 'bolts') {
    ST.hz.push({ kind: 'bolts', t: 0, warn: 650, n: 3, gap: 280, fired: 0, from: () => ({ x: EYE_AT.x, y: EYE_AT.y + ST.sag }), uid: p.uid, at: { x: p.x, y: p.y }, shots: [] });
  } else {
    const spots = [];
    heroes.forEach(q => spots.push({ x: q.x + (Math.random() - 0.5) * 30, y: laneY(q) }));
    while (spots.length < 4 + Math.min(2, heroes.length - 1)) spots.push({ x: 30 + Math.random() * 420, y: WEST.top + 8 + Math.random() * (WEST.bottom - WEST.top - 8) });
    ST.hz.push({ kind: 'bricks', t: 0, warn: 1100, spots: spots.map(s => ({ ...s, img: G.add.image(s.x, -10, 'anim_wd_brick').setDepth(396).setAlpha(0) })) });
  }
}

function gunAttack(G, i) {
  const gun = ST.guns[i], heroes = G.heroes();
  if (!gun || !heroes.length) return;
  const p = pick(heroes), m = muzzleOf(i), g = gunAt(i);
  bits(G, m.x, m.y, 0xffd070, 6, 12, BOSS_DEPTH + 2);
  if (gun.kind === 'rocket') {
    ST.hz.push({ kind: 'rocket', t: 0, warn: 1100, y: laneY(p), dir: g.left ? 1 : -1, rockets: [] });
    sfx.play('alert');
  } else if (gun.kind === 'tank') {
    const y = p.y <= SEAM_MID ? WEST.top + 14 + Math.random() * 40 : laneY(p);
    ST.hz.push({ kind: 'tank', t: 0, warn: 1200, y, dir: g.left ? 1 : -1, img: null });
    sfx.play('rumble');
  } else if (gun.kind === 'wire') {
    const side = p.y <= SEAM_MID ? EAST : WEST;
    const spots = [-2, -1, 0, 1, 2].map(k => ({ x: clamp(p.x + k * 30, 16, W - 16), y: clamp(p.y + (k % 2 ? 8 : -6), side.top + 4, side.bottom) }));
    ST.hz.push({ kind: 'wire', t: 0, warn: 1000, stay: 4200, from: m, spots: spots.map(s => ({ ...s, img: G.add.image(m.x, m.y, 'anim_wd_wire').setDepth(396) })) });
    sfx.play('whoosh');
  } else {
    ST.hz.push({ kind: 'bolts', t: 0, warn: 450, n: 2, gap: 260, fired: 0, from: () => muzzleOf(i), uid: p.uid, at: { x: p.x, y: p.y }, shots: [] });
  }
}

function attacks(G, dt) {
  ST.baseIn -= dt;
  if (ST.baseIn <= 0 && ST.hz.length < 6) { ST.baseIn = BASE_GAP[ST.phase] + Math.random() * 500; baseAttack(G); }
  if (ST.phase === 3) {
    ST.volleyIn -= dt;
    if (ST.volleyIn <= 0 && gunCount()) {
      ST.volleyIn = VOLLEY_MS;
      ST.guns.forEach((g, i) => gunAttack(G, i));
      hint(G, 'volley', 'Every gun fires at once!', 2400);
    }
    return;
  }
  ST.guns.forEach((g, i) => {
    if (!g) return;
    g.cool -= dt;
    if (g.cool <= 0 && ST.hz.length < 7) { g.cool = GUN_COOL[g.kind] + Math.random() * 900; gunAttack(G, i); }
  });
}

function clearHz(z) {
  (z.shots || []).forEach(s => s.img.destroy());
  (z.rockets || []).forEach(r => r.img.destroy());
  (z.spots || []).forEach(s => s.img && s.img.destroy());
  if (z.img) z.img.destroy();
}
function clearHazards() { ST.hz.forEach(clearHz); ST.hz = []; }

// Each hazard moves on, and hurts you if you are in it. False when it is over.
function stepHazard(G, z, dt) {
  z.t += dt;
  const h = G.hero, live = !G.down;
  const body = { x: h.x, y: h.y - 10 };
  if (z.kind === 'sweep') {
    if (z.t >= z.warn) {
      const k = (z.t - z.warn) / z.len;
      z.x = z.x0 + (z.x1 - z.x0) * k;
      if (live && !ST.trap && ST.caughtCool <= 0 && G.safeFor <= 0 && G.dashFor <= 0 && Math.abs(h.x - z.x) < 24 && Math.abs(h.y - z.y) < 10) catchHero(G);
    }
    return z.t < z.warn + z.len;
  }
  if (z.kind === 'bolts') {
    if (z.t >= z.warn && z.fired < z.n && z.t >= z.warn + z.fired * z.gap) {
      const f = z.from(), tgt = (z.uid && G.heroes().find(p => p.uid === z.uid)) || z.at;
      const dx = tgt.x - f.x, dy = tgt.y - 10 - f.y, d = Math.hypot(dx, dy) || 1, v = 175;
      z.shots.push({ x: f.x, y: f.y, vx: dx / d * v, vy: dy / d * v, life: 2600, img: G.add.image(f.x, f.y, 'anim_wd_bolt').setDepth(396) });
      z.fired++;
      sfx.play('select');
    }
    z.shots = z.shots.filter(s => {
      s.x += s.vx * dt / 1000; s.y += s.vy * dt / 1000; s.life -= dt;
      s.img.setPosition(s.x, s.y);
      if (live && Math.hypot(s.x - body.x, s.y - body.y) < 8) { ouch(G); s.life = 0; }
      if (s.life > 0 && s.y < H + 10 && s.x > -10 && s.x < W + 10) return true;
      s.img.destroy();
      return false;
    });
    return z.fired < z.n || z.shots.length > 0;
  }
  if (z.kind === 'rocket') {
    if (z.t >= z.warn && !z.rockets.length && !z.done) {
      z.done = true;
      for (let i = 0; i < 3; i++) {
        const x = z.dir > 0 ? -20 - i * 70 : W + 20 + i * 70;
        z.rockets.push({ x, img: G.add.image(x, z.y - 8, 'anim_wd_rocket').setDepth(z.y + 1).setFlipX(z.dir < 0) });
      }
      sfx.play('whoosh');
    }
    z.rockets = z.rockets.filter(r => {
      r.x += z.dir * 330 * dt / 1000;
      r.img.setPosition(r.x, z.y - 8);
      if (Math.random() < 0.4) burst(G, r.x - z.dir * 10, z.y - 8, 0xffb24a, 1, 8);
      if (live && Math.abs(h.y - z.y) < 9 && Math.abs(h.x - r.x) < 11) ouch(G);
      if ((z.dir > 0 && r.x < W + 30) || (z.dir < 0 && r.x > -30)) return true;
      r.img.destroy();
      return false;
    });
    return !z.done || z.rockets.length > 0;
  }
  if (z.kind === 'tank') {
    if (z.t >= z.warn && !z.img) {
      z.x = z.dir > 0 ? -24 : W + 24;
      z.img = G.add.image(z.x, z.y - 8, 'anim_wd_tank').setDepth(z.y + 2).setFlipX(z.dir < 0);
    }
    if (!z.img) return true;
    z.x += z.dir * 210 * dt / 1000;
    z.img.setPosition(z.x, z.y - 8);
    if (Math.random() < 0.3) burst(G, z.x - z.dir * 16, z.y, 0x3a4058, 1, 10);
    if (live && Math.abs(h.x - z.x) < 17 && Math.abs(h.y - z.y) < 10) ouch(G);
    if ((z.dir > 0 && z.x < W + 30) || (z.dir < 0 && z.x > -30)) return true;
    z.img.destroy(); z.img = null;
    return false;
  }
  if (z.kind === 'wire') {
    const k = Math.min(1, z.t / z.warn);
    z.spots.forEach(s => {
      s.img.setPosition(z.from.x + (s.x - z.from.x) * k, z.from.y + (s.y - 8 - z.from.y) * k - Math.sin(k * Math.PI) * 30);
      if (k >= 1) s.img.setDepth(s.y);
    });
    if (k >= 1 && !z.landed) { z.landed = true; z.spots.forEach(s => burst(G, s.x, s.y, 0xc8ccd8, 4, 10)); sfx.play('crack'); }
    if (z.landed && live) z.spots.forEach(s => {
      if (Math.abs(h.x - s.x) < 10 && Math.abs(h.y - s.y) < 6) { ouch(G); h.x = s.x + (h.x >= s.x ? 11 : -11); }
    });
    if (z.t > z.warn + z.stay - 500) z.spots.forEach(s => s.img.setAlpha(Math.max(0, (z.warn + z.stay - z.t) / 500)));
    return z.t < z.warn + z.stay;
  }
  if (z.kind === 'bricks') {
    z.spots.forEach(s => {
      const fall = (z.t - (z.warn - 380)) / 380;
      s.img.setAlpha(fall > 0 ? 1 : 0).setPosition(s.x, s.y - 140 * (1 - clamp(fall, 0, 1)) - 4);
    });
    if (z.t < z.warn) return true;
    z.spots.forEach(s => {
      burst(G, s.x, s.y, 0x8e9098, 8, 16);
      if (live && Math.hypot(h.x - s.x, (h.y - s.y) * 1.7) < 15) ouch(G);
      s.img.destroy(); s.img = null;
    });
    sfx.play('crack');
    return false;
  }
  return false;
}

function stepHazards(G, dt) {
  ST.hz = ST.hz.filter(z => { const on = stepHazard(G, z, dt); if (!on) clearHz(z); return on; });
}

// ---------- drawing ----------

function view(G, dt) {
  const k = Math.min(1, dt / 180);
  ST.sag += ((ST.down > 0 ? SAG : 0) - ST.sag) * k;
  ST.boss.y = FOOT.y + ST.sag;
  const slumped = ST.down > 0 || ST.gone;
  if (ST.slumped !== slumped) { ST.slumped = slumped; ST.body.setTexture(slumped ? 'anim_wd_warden_down' : 'anim_wd_warden'); }
  ST.body.setTint(ST.down > 0 ? 0xd0b8b8 : 0xffffff);
  ST.shown += (ST.goods - ST.shown) * Math.min(1, dt / 300);
  ST.goodsBar.scaleX = clamp(ST.shown / 100, 0, 1);
  ST.armsBar.scaleX = gunCount() / 4;
  ST.goodsBar.setFillStyle(ST.shown < 30 ? (Math.floor(G.clock / 200) % 2 ? 0xff7a3a : 0xffd23a) : 0xffd23a);

  // the searchlight eye, and the open core
  const eye = { x: EYE_AT.x, y: EYE_AT.y + ST.sag };
  const firing = ST.hz.some(z => z.kind === 'bolts' && z.t < z.warn && z.from().y < eye.y + 1);
  ST.eyeGlow.setPosition(eye.x, eye.y).setAlpha(ST.down > 0 ? 0.1 : firing ? 0.9 + Math.sin(G.clock / 40) * 0.1 : 0.55);
  const pulse = 1 + Math.sin(G.clock / 110) * 0.12;
  ST.coreGlow.setPosition(CORE.x, CORE.y + ST.sag).setAlpha(ST.down > 0 ? 0.9 : 0).setScale(pulse * 80 / 64, pulse * 40 / 48);

  const g = ST.fx, b = ST.beam, top = ST.top;
  g.clear(); b.clear(); top.clear();
  const blink = Math.floor(G.clock / 120) % 2 ? 0.55 : 1;
  ST.hz.forEach(z => {
    if (z.kind === 'sweep') {
      if (z.t < z.warn) {
        g.fillStyle(0xa8c8ff, 0.12 * blink).fillRect(0, z.y - 9, W, 18);
        g.fillStyle(0xd8e8ff, blink);
        for (let x = 4; x < W; x += 12) g.fillRect(x, z.y - 10, 6, 1);
        const d = Math.sign(z.x1 - z.x0);
        for (const x of [80, 200, 320, 440]) g.fillTriangle(x + d * 6, z.y, x - d * 3, z.y - 5, x - d * 3, z.y + 5);
      } else {
        b.fillStyle(0xc8dcff, 0.13).fillTriangle(eye.x - 7, eye.y + 2, eye.x + 7, eye.y + 2, z.x + 28, z.y).fillTriangle(eye.x - 7, eye.y + 2, z.x - 28, z.y, z.x + 28, z.y);
        b.fillStyle(0xa8c8ff, 0.2).fillEllipse(z.x, z.y, 64, 20);
        b.fillStyle(0xeaf4ff, 0.25).fillEllipse(z.x, z.y, 44, 14);
        top.lineStyle(1, 0xeaf4ff, 0.85).strokeEllipse(z.x, z.y, 50, 17);
      }
    } else if (z.kind === 'bolts') {
      if (z.t < z.warn) {
        const f = z.from(), tgt = (z.uid && G.heroes().find(p => p.uid === z.uid)) || z.at;
        top.lineStyle(1, 0xa8c8ff, 0.45 * blink).lineBetween(f.x, f.y, tgt.x, tgt.y - 10);
        b.fillStyle(0xeaf4ff, 0.35).fillCircle(f.x, f.y, 5 + (z.t / z.warn) * 5);
      }
    } else if (z.kind === 'rocket') {
      if (z.t < z.warn || z.rockets.length) {
        const a = z.t < z.warn ? blink : 0.7;
        g.fillStyle(0xff3a2a, 0.18 * a).fillRect(0, z.y - 9, W, 18);
        g.fillStyle(0xff6a50, a);
        for (let x = 2; x < W; x += 12) { g.fillRect(x, z.y - 10, 6, 1); g.fillRect(x, z.y + 9, 6, 1); }
        if (z.t < z.warn) for (const x of [60, 180, 300, 420]) g.fillTriangle(x + z.dir * 7, z.y, x - z.dir * 3, z.y - 5, x - z.dir * 3, z.y + 5);
      }
    } else if (z.kind === 'tank') {
      const a = z.t < z.warn ? blink : 0.6;
      g.fillStyle(0xff3a2a, 0.16 * a).fillRect(0, z.y - 11, W, 22);
      g.fillStyle(0xffb04a, a);
      for (let x = 4; x < W; x += 16) { g.fillRect(x, z.y - 12, 8, 2); g.fillRect(x, z.y + 10, 8, 2); }
      if (z.t < z.warn) { const ex = z.dir > 0 ? 14 : W - 14; g.fillStyle(0xffd080, 0.35 * blink).fillEllipse(ex, z.y, 26, 20); }
    } else if (z.kind === 'wire') {
      if (z.t < z.warn) z.spots.forEach(s => { g.lineStyle(1, 0xff6a50, blink).strokeEllipse(s.x, s.y, 22, 9); g.fillStyle(0xff3a2a, 0.15).fillEllipse(s.x, s.y, 22, 9); });
      else z.spots.forEach(s => g.fillStyle(0x05060c, 0.4).fillEllipse(s.x, s.y + 1, 20, 5));
    } else if (z.kind === 'bricks') {
      const kk = 1 - z.t / z.warn;
      z.spots.forEach(s => {
        g.fillStyle(0xff3a2a, 0.15).fillEllipse(s.x, s.y, 30, 17);
        g.lineStyle(2, 0xff6a50, blink).strokeEllipse(s.x, s.y, 30, 17);
        g.lineStyle(1, 0xffd08a, blink).strokeEllipse(s.x, s.y, 30 * kk, 17 * kk);
      });
    }
  });
  // the trap ring, lit by the searchlight
  if (ST.trap) {
    const T = ST.trap;
    b.fillStyle(0xc8dcff, 0.1).fillTriangle(eye.x - 6, eye.y + 2, T.x - 26, T.y, T.x + 26, T.y).fillTriangle(eye.x - 6, eye.y + 2, eye.x + 6, eye.y + 2, T.x + 26, T.y);
    b.fillStyle(0xeaf4ff, 0.22).fillEllipse(T.x, T.y, 56, 22);
  }
  // during shortages: arrows at the tunnels
  if (ST.down > 0 && !ST.gone) {
    const bob = Math.sin(G.clock / 140) * 2;
    top.fillStyle(0xffe27a, 0.95);
    TUNNELS.forEach(x => { top.fillTriangle(x - 7, 172 + bob, x + 7, 172 + bob, x, 180 + bob); top.fillRect(x - 2, 164 + bob, 4, 8); });
  }
  // your shield
  if (ST.up.shield > 0 && !G.down) {
    const a = 0.6 + Math.sin(G.clock / 150) * 0.2;
    top.lineStyle(1, 0x9ae8ff, a).strokeEllipse(G.hero.x, G.hero.y - 12, 28, 36);
    if (ST.up.shield > 1) top.lineStyle(1, 0x9ae8ff, a * 0.6).strokeEllipse(G.hero.x, G.hero.y - 12, 32, 40);
  }

  // the words
  ST.titleLeft -= dt;
  ST.title.setAlpha(clamp(ST.titleLeft / 600, 0, 1));
  const u = ST.up, parts = [];
  if (u.rapid) parts.push('Fast x' + u.rapid);
  if (u.shield) parts.push('Shield ' + u.shield);
  if (u.dash) parts.push('Dash x' + u.dash);
  ST.counter.setText(ST.down > 0 ? 'Core open: ' + Math.ceil(ST.down / 1000) + 's' : parts.length ? 'Upgrades: ' + parts.join('  ') : 'Open crates to get upgrades');
}

// ---------- phase setup ----------

function clearPhase(G) {
  clearHazards();
  endTrap(G);
  ST.crates.forEach(dropCrate);
  ST.crates = [];
  ST.guns.forEach((g, i) => ST.gunImg[i].setAlpha(0));
  ST.guns = [null, null, null, null];
  ST.boss.angle = 0;
  ST.queuers.forEach(q => q.img.setPosition(q.x, q.y));
  G.clearShells();
}

function startPhase(G, n) {
  ST.phase = n;
  ST.goods = 100; ST.shown = 100;
  ST.built = 0; ST.mine = 0; ST.pending = 0; ST.buildIn = 0; ST.cycleBuilds = 0;
  ST.down = 0; ST.collapses = 0;
  ST.crateIn = 500; ST.baseIn = 2000; ST.volleyIn = 3500; ST.baseN = 0; ST.caughtCool = 0;
  G.mine('c', 0);
  if (n === 3) BUILDS[3].forEach((k, i) => setGun(G, i, k, true));
}

function freshState(view, phase) {
  return {
    ...view, phase, t: 0, goods: 100, shown: 100, guns: [null, null, null, null], built: 0, mine: 0, pending: 0, buildIn: 0, cycleBuilds: 0,
    down: 0, collapses: 0, sag: 0, hz: [], crates: [], crateIn: 500, baseIn: 2000, volleyIn: 3500, baseN: 0, caughtCool: 0, trap: null,
    up: { rapid: 0, shield: 0, dash: 0 }, opened: 0, lastShots: 0, lastDash: 0, side: 'W', tun: null,
    hinted: {}, titleLeft: 0, says: 0, gone: false, touched: 0
  };
}

// ---------- the exported fight ----------

let ST = null;

export const warden = {
  name: 'The Iron Warden',
  phases: 3,
  home: { x: 240, y: 226 },
  area: { top: AREA.top, bottom: AREA.bottom },
  bossAt: { x: BOSS_AT.x, y: BOSS_AT.y },
  teamHp: 0.9,
  winTitle: 'THE WALL COMES DOWN',
  recap: 'The Soviet economy put weapons and heavy industry ahead of everyday goods, so people waited in long lines for simple things like bathtub plugs. Keeping up in the arms race, even with simpler systems, pushed that economy to virtual collapse, and the Berlin Wall was torn down at the end of the Cold War.',
  lost: 'The Warden matched you. Open crates, make it build, and break it when it runs out of Goods.',
  wonLine: time => `The Wall came down: ${time}`,
  boss: null,

  paint(G) {
    paintAll(G.A);
    const A = G.A;
    A.bake('wd_boots', 26, 8, paintBoots);
    A.bake('wd_rubble', W, WALL_H, paintRubble);
    A.bake('wd_grade', W, H, paintGrade);
    A.bake('wd_soft', 64, 48, c => glow(c, '#ffffff', 32, 24, 31, 23, 10, 0.1));
    const wall = G.add.image(0, WALL_Y, 'anim_wd_wall').setOrigin(0).setDepth(WALL_Y + WALL_H);
    const rubble = G.add.image(0, WALL_Y, 'anim_wd_rubble').setOrigin(0).setDepth(WALL_Y + WALL_H - 1).setAlpha(0);
    G.add.image(0, 0, 'anim_wd_front').setOrigin(0).setDepth(400);
    G.add.rectangle(0, 0, W, H, 0xd8dcf0, 1).setOrigin(0).setDepth(268).setBlendMode(2);
    G.add.image(0, 0, 'anim_wd_grade').setOrigin(0).setDepth(269);
    const queuers = QUEUES.map(([x, y], i) => ({ x, y, img: G.add.image(x, y, 'anim_wd_queuer' + ((i * 3) % 5)).setOrigin(0.5, 1).setDepth(y - 4).setFlipX(x > 240) }));
    const body = G.add.image(BOSS_X - FOOT.x, BOSS_Y - FOOT.y, 'anim_wd_warden').setOrigin(0);
    const gunImg = [0, 1, 2, 3].map(i => { const g = gunAt(i); return G.add.image(g.x - FOOT.x, g.y - FOOT.y, 'anim_wd_gun_rocket').setAlpha(0).setFlipX(g.left); });
    const boss = G.add.container(FOOT.x, FOOT.y, [body, ...gunImg]).setDepth(BOSS_DEPTH);
    const eyeGlow = soft(G, EYE_AT.x, EYE_AT.y, 70, 60, 0x9ab8ff).setAlpha(0.6).setDepth(BOSS_DEPTH + 1);
    const coreGlow = soft(G, CORE.x, CORE.y, 80, 40, 0xffd060).setAlpha(0).setDepth(BOSS_DEPTH + 1);
    // the floodlight lamps on the strip glow
    [54, 160, 320, 426].forEach(x => soft(G, x, 61, 40, 28, 0xc8dcff).setAlpha(0.5).setDepth(BOSS_DEPTH - 2));
    const fx = G.add.graphics().setDepth(6);
    const beam = G.add.graphics().setDepth(395).setBlendMode(1);
    const top = G.add.graphics().setDepth(397);
    // the two meters
    const meter = (x, label, col) => {
      G.add.rectangle(x, 24, 96, 15, 0x140f26, 0.85).setOrigin(0).setDepth(420).setStrokeStyle(1, 0x3a3460);
      txt(G, x + 4, 25, label, { size: 12, color: '#e8ecf4' }).setDepth(421);
      G.add.rectangle(x + 44, 28, 48, 7, 0x241c3d).setOrigin(0).setDepth(421);
      return G.add.rectangle(x + 44, 28, 48, 7, col).setOrigin(0).setDepth(422);
    };
    const armsBar = meter(6, 'ARMS', 0xe0503c);
    const goodsBar = meter(378, 'GOODS', 0xffd23a);
    armsBar.scaleX = 0;
    const title = txt(G, W / 2, 152, '', { size: 12, ox: 0.5, oy: 0, color: '#ffe9b0', wrap: 440, align: 'center' }).setDepth(421).setStroke('#120a18', 3);
    const counter = txt(G, 6, H - 18, '', { size: 12, color: '#9ad8ff' }).setDepth(421).setStroke('#120a18', 3);
    this.boss = boss;
    this.view = { boss, body, gunImg, eyeGlow, coreGlow, fx, beam, top, armsBar, goodsBar, title, counter, queuers, wall, rubble };
    ST = freshState(this.view, G.phase || 1);
  },

  start(G) {
    ST = freshState(this.view, G.phase);
    // on foot on wet stone: no boat
    const hull = G.hero.list[G.hero.list.length - 1];
    hull.setTexture('anim_wd_boots').setScale(1);
    G.hero.list[0].setFillStyle(0x05060c, 0.5);
    startPhase(G, G.phase);
  },

  nextPhase(G) {
    clearPhase(G);
    startPhase(G, G.phase);
  },

  // Each phase shows its trick, then hands over.
  demo(G, done) {
    const n = G.phase;
    let t = 0;
    const at = ms => t >= ms && t - 30 < ms;
    const length = { 1: 9000, 2: 6200, 3: 5600 }[n];
    const ticking = G.time.addEvent({ delay: 30, loop: true, callback: () => {
      t += 30;
      if (n === 1) {
        if (at(30)) { say(G, 'The Iron Warden guards the Wall. The Soviet economy put weapons and heavy industry first, and even bathtub plugs ran short.', 3800); sfx.play('rumble'); G.cameras.main.shake(700, 0.005); }
        if (at(1200)) spawnCrate(G, { x: 150, y: 226 });
        if (at(3900)) say(G, 'Open crates in the West for upgrades. For each one, it builds a gun to match, and guns cost it Goods.', 2700);
        if (at(6700)) say(G, 'When its Goods run out, shortages hit and it collapses. Then go under the Wall by a tunnel and hit its core.', 2300);
        if (at(7000)) TUNNELS.forEach(x => floatText(G, x, 206, 'TUNNEL', '#ffd75e', { quick: true }));
      } else if (n === 2) {
        if (at(30)) { say(G, 'It keeps pace by settling for simpler systems. Cheaper guns mean more crates before it breaks.', 3600); sfx.play('phase'); }
        if (at(3700)) say(G, 'And now bricks rain from the Wall. Watch for the rings.', 2400);
      } else {
        if (at(30)) { say(G, 'The arms race pushed the Soviet economy to virtual collapse. Every gun at once now.', 3400); sfx.play('phase'); }
        if (at(3500)) say(G, 'One last collapse, and the Wall comes down.', 2000);
      }
      stepCrates(G, 30, true);
      view(G, 30);
      if (t >= length) { ticking.remove(); done(); }
    } });
  },

  targets(G) {
    if (!ST || ST.gone) return [];
    const list = [{ x: EYE_AT.x, y: EYE_AT.y + ST.sag, eye: true, open: false }];
    if (ST.down > 0) list.push({ x: CORE.x, y: CORE.y + ST.sag, core: true, open: true });
    return list;
  },

  hit(G, t) {
    if (!ST || ST.gone) return;
    const behind = G.hero.y > EAST.bottom + 1;   // in the West or in a tunnel: the Wall is in the way
    if (t.core) {
      if (ST.down <= 0) return;
      if (behind) {
        bits(G, t.x + (G.hero.x - t.x) * 0.5, WALL_Y + 6, 0x8e9098, 5, 12, 200);
        if (G.clock - (ST.blocked || 0) > 1600 && !(ST.titleLeft > 0)) { ST.blocked = G.clock; floatText(G, G.hero.x, G.hero.y - 34, 'The Wall is in the way. Use a tunnel!', '#ffd75e'); }
        return;
      }
      bits(G, t.x, t.y, 0xffe27a, 8, 18, BOSS_DEPTH + 2);
      sfx.play('crack');
      G.damage(DMG.core);
      return;
    }
    bits(G, t.x + (Math.random() - 0.5) * 16, t.y, 0x9aa0b0, 4, 10, BOSS_DEPTH + 2);
    G.damage(behind ? DMG.far : DMG.eye);
    if (G.clock - (ST.clang || 0) > 6000 && ST.down <= 0) { ST.clang = G.clock; floatText(G, t.x, t.y + 30, 'Barely a scratch. Make it pay for guns.', '#c9c4d8'); }
  },

  update(G, dt) {
    if (!ST || ST.gone) return;
    ST.t += dt;
    ST.caughtCool -= dt;
    if (!G.down) { wallStep(G); trapStep(G, dt); }
    else endTrap(G);
    upgradesStep(G);
    stepBuild(G, dt);
    if (ST.down > 0) { ST.down -= dt; if (ST.down <= 0) rise(G); }
    else {
      ST.goods -= UPKEEP * gunCount() * dt / 1000;
      if (ST.goods <= 0 && gunCount()) collapse(G);
      else attacks(G, dt);
    }
    stepHazards(G, dt);
    stepCrates(G, dt);
    view(G, dt);
    if (G.down && !ST.downSeen) { ST.downSeen = true; say(G, 'Knocked down! Your team races on. You are back in a moment.', 3000); }
  },

  // The tower folds into the queues, the Wall cracks, and the square is one again.
  finale(G, done) {
    ST.gone = true;
    clearHazards();
    endTrap(G);
    ST.crates.forEach(dropCrate); ST.crates = [];
    ST.fx.clear(); ST.beam.clear(); ST.top.clear();
    ST.counter.setText('');
    ST.coreGlow.setAlpha(0); ST.eyeGlow.setAlpha(0);
    dropGuns(G);
    ST.body.setTexture('anim_wd_warden_down');
    sfx.play('rumble');
    G.cameras.main.shake(1400, 0.008);
    G.tweens.add({ targets: ST.boss, y: FOOT.y + 70, angle: 6, alpha: 0, duration: 2200 });
    for (let i = 0; i < 14; i++) G.time.delayedCall(300 + i * 160, () => bits(G, 20 + ((i * 131) % 440), WALL_Y + 10 + (i % 3) * 8, i % 2 ? 0x8e9098 : 0xff5a8e, 8, 22, 200));
    G.time.delayedCall(1200, () => {
      sfx.play('boom');
      G.tweens.add({ targets: ST.wall, alpha: 0, duration: 900 });
      G.tweens.add({ targets: ST.rubble, alpha: 1, duration: 900 });
      say(G, 'The Wall comes down, and the two halves of the square join.', 3400);
    });
    G.time.delayedCall(4400, done);
  }
};

// For the watch page's bots.
export const WD = { EAST, WEST, TUNNELS, TUN_HALF, CORE, EYE_AT, DMG, SEAM_MID, route, sideOf };

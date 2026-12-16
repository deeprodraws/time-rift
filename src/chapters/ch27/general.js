// Chapter 27's boss, the Iron General. A made-up officer, faceless, built out
// of medals and radio antennas, who calls itself the true representative of
// the nation. It rides a giant pendulum over a capital's main plaza, under a
// board of export prices (coffee, bananas, sugar). Not any real leader.
// One rule runs the fight, the Price Pendulum. The board ticks on a fixed plan:
//  Boom:   prices climb (green arrows). The General is armored (hits do
//          little), the plaza is calm, and its soldiers march in.
//  Crash:  prices fall off a cliff and the board counts down. About 4 seconds
//          later the Crisis comes. Read the board and be in place for it.
//  Crisis: prices at the bottom (red). The armor falls off and hits do full
//          damage, but the streets turn dangerous: leaflet rain, static walls
//          across the lanes, aimed fire from its glove.
//  1 The pendulum: long swings, one Crisis after each crash.
//  2 Escalation: prices move faster, every swing is shorter and rougher.
//  3 The Gamble: at the top of each boom it hauls the pendulum back and sends
//    one sweep across the whole plaza. A dash goes through it. If every hero
//    dodges it, the gamble has failed and it stays in Crisis until beaten.
// (Stearns ch27, line numbers of chapter27-text.txt: economies that "continued
// to concentrate on exports" and so were "vulnerable to oscillations" in the
// world economy, lines 91-92, p. 791; growth under conservative regimes
// alternating with economic crisis and reform, "the political pendulum",
// lines 204-208, p. 792; "highly volatile prices" for coffee and bananas,
// line 347, p. 795, and swings in the world sugar market, line 452, p. 797;
// soldiers as "the true representatives of the nation", line 748, and military
// rule run "like a military chain of command", line 776, p. 802; Argentina's
// Falklands defeat "caused a loss of the military's credibility", lines 790-794,
// p. 802; by the mid-1980s the military returned government to civilians and
// went back "to their barracks", lines 796-807, p. 802-803.)
// Design: docs/boss-designs/ch27.md (on the boss-designs branch).
// 1 to 4 players (src/fight/team.js): Boom and Crisis follow the same plan from
// the start of the phase on every computer, so the whole team sees the same
// state. The soldiers are the same on every screen (each one's number fixes
// when and where it marches) and hits on them add up over the team. More heroes
// bring more soldiers, so the team can split up and clear them in a Boom. The
// Gamble breaks only if no hero's computer reports its hero caught.

import { W, H } from '../../config.js';
import { rect, poly, oval, blob, curve, stroke, rnd, wash, onto, mix, outline } from '../../core/anime.js';
import { burst, floatText, txt } from '../../core/ui.js';
import { sfx } from '../../core/sfx.js';

export const FLOOR = 118;                       // where the facades meet the plaza
// The board sits just under the fight's top bar (20 high), so nothing hides it.
export const PIVOT = { x: 240, y: 62 };         // the pendulum hangs from the board's lower edge
export const ROD = 78;                          // pivot to where the rod meets the General
export const BOARD = { x: 140, y: 22, w: 200, h: 40 };
export const SEAT = 58;                         // where the rod meets the General picture (from its top)

// ---------------------------------------------------------------- a tiny pixel font

const GL = {
  A: ['.#.', '#.#', '###', '#.#', '#.#'], B: ['##.', '#.#', '##.', '#.#', '##.'], C: ['.##', '#..', '#..', '#..', '.##'],
  D: ['##.', '#.#', '#.#', '#.#', '##.'], E: ['###', '#..', '##.', '#..', '###'], F: ['###', '#..', '##.', '#..', '#..'],
  G: ['.##', '#..', '#.#', '#.#', '.##'], H: ['#.#', '#.#', '###', '#.#', '#.#'], I: ['###', '.#.', '.#.', '.#.', '###'],
  K: ['#.#', '#.#', '##.', '#.#', '#.#'], L: ['#..', '#..', '#..', '#..', '###'], M: ['#...#', '##.##', '#.#.#', '#...#', '#...#'],
  N: ['#..#', '##.#', '#.##', '#..#', '#..#'], O: ['.#.', '#.#', '#.#', '#.#', '.#.'], P: ['##.', '#.#', '##.', '#..', '#..'],
  R: ['##.', '#.#', '##.', '#.#', '#.#'], S: ['.##', '#..', '.#.', '..#', '##.'], T: ['###', '.#.', '.#.', '.#.', '.#.'],
  U: ['#.#', '#.#', '#.#', '#.#', '###'], W: ['#...#', '#...#', '#.#.#', '##.##', '#...#'], X: ['#.#', '#.#', '.#.', '#.#', '#.#'],
  Y: ['#.#', '#.#', '.#.', '.#.', '.#.'],
  0: ['###', '#.#', '#.#', '#.#', '###'], 1: ['.#.', '##.', '.#.', '.#.', '###'], 2: ['##.', '..#', '.#.', '#..', '###'],
  3: ['##.', '..#', '.#.', '..#', '##.'], 4: ['#.#', '#.#', '###', '..#', '..#'], 5: ['###', '#..', '##.', '..#', '##.'],
  6: ['.##', '#..', '###', '#.#', '###'], 7: ['###', '..#', '.#.', '.#.', '.#.'], 8: ['###', '#.#', '###', '#.#', '###'],
  9: ['###', '#.#', '###', '..#', '##.'], '.': ['.', '.', '.', '.', '#'], ' ': ['..', '..', '..', '..', '..'],
  '-': ['...', '...', '###', '...', '...'], '!': ['#', '#', '#', '.', '#']
};
export const textW = (s, k = 1) => [...s].reduce((a, ch) => a + ((GL[ch] || GL[' '])[0].length + 1) * k, -k);
export function words(c, s, x, y, col, k = 1) {
  c.fillStyle = col;
  x = Math.round(x); y = Math.round(y);
  for (const ch of s) {
    const g = GL[ch] || GL[' '];
    g.forEach((row, j) => [...row].forEach((p, i) => { if (p === '#') c.fillRect(x + i * k, y + j * k, k, k); }));
    x += (g[0].length + 1) * k;
  }
}

// ---------------------------------------------------------------- the plaza

// The palette: dusty sunlit stone, pastel colonial walls, white trim, deep
// warm shade under the arcades. Light from high up, a little to the left, so
// shadows are short and fall straight down and slightly right.
const STONE = { hi: '#f4e4c0', lit: '#e8d2a4', base: '#dcc292', mid: '#cdb07e', dark: '#b69668', deep: '#8e7050' };
const TRIM = { hi: '#fffaf0', base: '#f4ead8', dark: '#d2c4aa' };
const SHADE = { arch: '#6a4a44', deep: '#4a3036', warm: '#8a6050' };
const IRON = '#2c2430';

function glow(c, col, x, y, rx, ry, n = 8, a = 0.06) {
  for (let i = n; i >= 1; i--) { c.globalAlpha = a; oval(c, col, x, y, rx * i / n, ry * i / n); }
  c.globalAlpha = 1;
}

// One colonial building front: pastel wall, white cornice, balconied windows
// upstairs, and an arcade of round arches at street level.
function facade(c, x, w, top, wall, o = {}) {
  const lit = mix(wall, '#fff4dc', 0.35), dark = mix(wall, '#5a3a48', 0.28), deep = mix(wall, '#3a2434', 0.5);
  const arcTop = FLOOR - 26;
  rect(c, wall, x, top, w, FLOOR - top);
  // a soft vertical light: lit on the left of each front, darker on the right
  rect(c, lit, x, top, 3, FLOOR - top); rect(c, dark, x + w - 3, top, 3, FLOOR - top);
  // plaster texture
  const r = rnd(x + top);
  for (let i = 0; i < w * (FLOOR - top) / 60; i++) rect(c, r() < 0.5 ? lit : dark, x + 3 + r() * (w - 6), top + 4 + r() * (arcTop - top - 6), 1 + (r() * 3 | 0), 1);
  // cornice and parapet
  rect(c, TRIM.base, x - 1, top, w + 2, 4); rect(c, TRIM.hi, x - 1, top, w + 2, 1); rect(c, deep, x - 1, top + 4, w + 2, 2);
  if (o.parapet) for (let k = x + 3; k < x + w - 3; k += 6) { rect(c, TRIM.base, k, top - 4, 3, 4); rect(c, TRIM.hi, k, top - 4, 1, 4); }
  if (o.tiles) { poly(c, '#c0603c', [[x - 2, top], [x + 4, top - 6], [x + w - 4, top - 6], [x + w + 2, top]]); for (let k = x; k < x + w; k += 3) rect(c, '#8e3e28', k, top - 5, 1, 5); rect(c, '#e08a5c', x + 3, top - 6, w - 6, 1); }
  // string course between floors
  const mid = Math.round((top + arcTop) / 2) + 2;
  rect(c, TRIM.base, x, mid, w, 2); rect(c, deep, x, mid + 2, w, 1);
  // windows: tall, with wooden shutters, white surrounds and iron balconies
  const n = Math.max(1, Math.round(w / 22)), step = w / n;
  for (const [y0, y1, balcony] of [[top + 9, mid - 3, true], [mid + 6, arcTop - 4, false]]) {
    if (y1 - y0 < 8) continue;
    for (let i = 0; i < n; i++) {
      const wx = Math.round(x + step * i + step / 2 - 5), wh = y1 - y0;
      rect(c, TRIM.base, wx - 2, y0 - 2, 14, wh + 3); rect(c, TRIM.hi, wx - 2, y0 - 2, 14, 1);
      poly(c, TRIM.base, [[wx - 2, y0 - 2], [wx + 5, y0 - 5], [wx + 12, y0 - 2]]);
      rect(c, SHADE.deep, wx, y0, 10, wh);
      rect(c, '#5a4a5e', wx + 1, y0 + 1, 8, 2);   // a little sky in the glass
      const sh = o.shutter || '#3a7a6a';
      rect(c, sh, wx - 1, y0, 3, wh); rect(c, sh, wx + 8, y0, 3, wh);
      for (let yy = y0 + 1; yy < y0 + wh; yy += 2) { rect(c, mix(sh, '#000000', 0.3), wx - 1, yy, 3, 1); rect(c, mix(sh, '#000000', 0.3), wx + 8, yy, 3, 1); }
      rect(c, mix(sh, '#ffffff', 0.35), wx - 1, y0, 1, wh);
      if (balcony) {
        const by = y0 + wh - 4;
        rect(c, TRIM.dark, wx - 4, by + 4, 18, 2); rect(c, deep, wx - 3, by + 6, 16, 1);
        rect(c, IRON, wx - 4, by - 2, 18, 1); for (let k = wx - 4; k <= wx + 13; k += 2) rect(c, IRON, k, by - 2, 1, 6);
        if ((i + x) % 3 === 0) { oval(c, '#3a8a4a', wx - 1, by - 3, 3, 2); oval(c, '#e8406a', wx - 2, by - 4, 1.5, 1.5); oval(c, '#ff8aa8', wx + 1, by - 4, 1.2, 1.2); }
      }
      // the shadow the surround casts, short and down to the right
      rect(c, dark, wx + 12, y0 - 1, 1, wh + 2);
    }
  }
  // the arcade: white columns, round arches, deep warm shade inside
  rect(c, TRIM.base, x, arcTop - 3, w, 3); rect(c, TRIM.hi, x, arcTop - 3, w, 1);
  const na = Math.max(1, Math.round(w / 18)), as = w / na;
  for (let i = 0; i < na; i++) {
    const ax = Math.round(x + as * i + 3), aw = Math.round(as - 6), cx = ax + aw / 2;
    poly(c, SHADE.arch, [...curve([[ax, arcTop + 7], [cx, arcTop + 1], [ax + aw, arcTop + 7]], false, 6), [ax + aw, FLOOR], [ax, FLOOR]]);
    // inside the shade: the shop doors at the back, and warm light bounced off the plaza
    rect(c, SHADE.deep, ax + 2, arcTop + 10, aw - 4, FLOOR - arcTop - 10);
    if (o.shops !== false) { rect(c, '#7a5a3a', cx - 3, FLOOR - 13, 6, 13); rect(c, '#ffd88a', cx - 2, FLOOR - 12, 4, 5); }
    rect(c, SHADE.warm, ax, FLOOR - 3, aw, 3); rect(c, '#a87a5a', ax, FLOOR - 1, aw, 1);
    // the column on the right of each arch
    rect(c, TRIM.base, ax + aw, arcTop, 6, FLOOR - arcTop); rect(c, TRIM.hi, ax + aw, arcTop, 2, FLOOR - arcTop); rect(c, TRIM.dark, ax + aw + 4, arcTop, 2, FLOOR - arcTop);
  }
  rect(c, TRIM.base, x, arcTop, 3, FLOOR - arcTop); rect(c, TRIM.hi, x, arcTop, 1, FLOOR - arcTop);
  // awnings out over the shop fronts (Boom)
  if (o.awnings) for (let i = 0; i < na; i += 2) {
    const ax = Math.round(x + as * i + 3), aw = Math.round(as - 6), col = o.awnings[(i / 2) % o.awnings.length];
    poly(c, col, [[ax - 1, arcTop + 8], [ax + aw + 1, arcTop + 8], [ax + aw + 3, arcTop + 14], [ax - 3, arcTop + 14]]);
    for (let k = ax; k < ax + aw; k += 4) rect(c, '#fff4e0', k, arcTop + 9, 2, 5);
    for (let k = ax - 3; k < ax + aw + 3; k += 3) rect(c, mix(col, '#000000', 0.25), k, arcTop + 14, 2, 1);
  }
}

// The six pastel fronts around the plaza: x, width, top, wall colour, details.
const FRONTS = [
  [0, 36, 46, '#e8a6a0', { parapet: true, shutter: '#2e6a8a', awnings: ['#c8463c'] }],
  [36, 36, 36, '#f2c862', { tiles: true, shutter: '#3a7a5a', awnings: ['#2e8a9a'] }],
  [72, 30, 52, '#9cd2bc', { parapet: true, shutter: '#8a4a3a', awnings: ['#d8a030'] }],
  [378, 32, 50, '#a8c8e8', { parapet: true, shutter: '#2a5a7a', awnings: ['#e86a4a'] }],
  [410, 36, 36, '#f0b0c8', { tiles: true, shutter: '#2e6a5a', awnings: ['#3a9a6a'] }],
  [446, 34, 46, '#f0d28a', { parapet: true, shutter: '#6a3a5a', awnings: ['#c8463c'] }]
];

// The cathedral front: two bell towers that hold the board's chains.
function cathedral(c) {
  const S = { hi: '#fff0d0', lit: '#f0d8a8', base: '#e2c490', dark: '#c4a06c', deep: '#8a6a48' };
  // the nave's high front, mostly behind the board
  rect(c, S.base, 138, 40, 204, FLOOR - 40);
  for (const px of [150, 212, 264, 326]) { rect(c, S.lit, px, 54, 4, FLOOR - 54); rect(c, S.dark, px + 4, 54, 2, FLOOR - 54); }
  rect(c, S.hi, 138, 56, 204, 2); rect(c, S.deep, 138, 58, 204, 1);
  rect(c, S.hi, 138, 82, 204, 2); rect(c, S.deep, 138, 84, 204, 1);
  // tall windows between the outer pilasters
  for (const wx of [176, 298]) { rect(c, S.deep, wx, 64, 8, 14); oval(c, S.deep, wx + 4, 64, 4, 3); rect(c, '#6a5a6e', wx + 1, 66, 6, 2); rect(c, S.deep, wx, 92, 8, 16); oval(c, S.deep, wx + 4, 92, 4, 3); }
  // two saints' niches either side of the door
  for (const nx of [196, 278]) {
    poly(c, S.deep, [...curve([[nx - 5, 66], [nx, 60], [nx + 5, 66]], false, 5), [nx + 5, 78], [nx - 5, 78]]);
    rect(c, '#b8a68a', nx - 2, 66, 4, 11); oval(c, '#c8b69a', nx, 64, 2, 2); rect(c, S.hi, nx - 6, 78, 12, 2);
    poly(c, S.deep, [...curve([[nx - 5, 94], [nx, 88], [nx + 5, 94]], false, 5), [nx + 5, 108], [nx - 5, 108]]);
    rect(c, S.lit, nx - 6, 108, 12, 2);
  }
  // the great door, deep in its arch
  poly(c, S.deep, [...curve([[224, 92], [240, 78], [256, 92]], false, 8), [256, FLOOR], [224, FLOOR]]);
  poly(c, '#5a3424', [...curve([[227, 94], [240, 82], [253, 94]], false, 8), [253, FLOOR], [227, FLOOR]]);
  for (let x = 230; x < 252; x += 5) rect(c, '#3e2218', x, 92, 1, FLOOR - 92);
  rect(c, '#e0a848', 239, 98, 2, 4);
  // steps up to the door
  for (let k = 0; k < 3; k++) { rect(c, k % 2 ? S.lit : S.hi, 214 - k * 4, FLOOR - 3 + k, 52 + k * 8, 1); }
  // the bell towers
  for (const tx of [102, 342]) {
    const tw = 36, T = 34;
    rect(c, S.base, tx, T, tw, FLOOR - T);
    rect(c, S.lit, tx, T, 4, FLOOR - T); rect(c, S.dark, tx + tw - 5, T, 5, FLOOR - T);
    for (let y = 62; y < FLOOR; y += 24) { rect(c, S.hi, tx - 2, y, tw + 4, 2); rect(c, S.deep, tx - 2, y + 2, tw + 4, 1); }
    // the belfry: an open arch with a bell hanging in the shade
    poly(c, S.deep, [...curve([[tx + 8, 46], [tx + tw / 2, 38], [tx + tw - 8, 46]], false, 6), [tx + tw - 8, 58], [tx + 8, 58]]);
    rect(c, '#2a1c20', tx + tw / 2 - 1, 42, 2, 3);
    oval(c, '#c8963a', tx + tw / 2, 49, 4, 4); rect(c, '#c8963a', tx + tw / 2 - 5, 51, 10, 2); rect(c, '#f2cc70', tx + tw / 2 - 2, 46, 2, 3);
    rect(c, S.hi, tx + 6, 58, tw - 12, 2);
    // small windows lower down
    rect(c, S.deep, tx + tw / 2 - 3, 70, 6, 10); oval(c, S.deep, tx + tw / 2, 70, 3, 2);
    rect(c, S.deep, tx + tw / 2 - 3, 94, 6, 12); oval(c, S.deep, tx + tw / 2, 94, 3, 2);
    // the tower top: cornice, balustrade, a tiled dome, a lantern and a cross
    rect(c, S.hi, tx - 3, T - 1, tw + 6, 3); rect(c, S.deep, tx - 3, T + 2, tw + 6, 1);
    for (let k = tx - 2; k < tx + tw + 2; k += 5) { rect(c, S.base, k, T - 5, 3, 4); rect(c, S.hi, k, T - 5, 1, 4); }
    rect(c, S.lit, tx - 2, T - 6, tw + 4, 1);
    blob(c, '#3a8a9a', [[tx + 4, T - 6], [tx + 8, T - 15], [tx + tw / 2, T - 19], [tx + tw - 8, T - 15], [tx + tw - 4, T - 6]]);
    blob(c, '#2a6474', [[tx + tw / 2 + 2, T - 6], [tx + tw / 2 + 2, T - 19], [tx + tw - 8, T - 15], [tx + tw - 4, T - 6]]);
    blob(c, '#7ac8c8', [[tx + 8, T - 7], [tx + 10, T - 14], [tx + 13, T - 15], [tx + 12, T - 7]]);
    for (let k = tx + 9; k < tx + tw - 6; k += 5) rect(c, '#24586a', k, T - 15 + Math.abs(k - tx - tw / 2) / 4, 1, 9 - Math.abs(k - tx - tw / 2) / 4);
    rect(c, S.hi, tx + tw / 2 - 3, T - 25, 6, 6); rect(c, S.dark, tx + tw / 2 + 1, T - 25, 2, 6); rect(c, S.deep, tx + tw / 2 - 1, T - 24, 2, 3);
    rect(c, '#f2cc70', tx + tw / 2 - 1, T - 33, 2, 8); rect(c, '#f2cc70', tx + tw / 2 - 3, T - 30, 6, 2);
  }
  // iron brackets that bolt the price board between the towers
  for (const [x0, x1] of [[136, 146], [334, 344]]) for (const y of [BOARD.y + 12, BOARD.y + 28]) {
    rect(c, '#2c2430', x0, y, x1 - x0, 4); rect(c, '#5a5464', x0, y, x1 - x0, 1);
    oval(c, '#9a8a6a', x0 + 2, y + 2, 1.5, 1.5);
  }
}

// Far away through the heat haze: hills, the new city's towers and a radio mast.
function farCity(c) {
  // pale hills and a far range with snow, washed out by haze
  poly(c, '#c6c4c8', curve([[-10, 74], [20, 46], [70, 34], [110, 40], [150, 30], [200, 44], [300, 40], [350, 28], [400, 34], [450, 26], [490, 38], [490, 80], [-10, 80]], false, 6));
  for (const [x, y] of [[70, 34], [150, 30], [350, 28], [450, 26]]) poly(c, '#eeeef0', [[x - 9, y + 5], [x, y], [x + 9, y + 5], [x + 4, y + 4], [x, y + 6], [x - 4, y + 4]]);
  poly(c, '#b8b4b8', curve([[-10, 70], [40, 56], [100, 60], [170, 52], [240, 58], [320, 50], [400, 56], [490, 50], [490, 82], [-10, 82]], false, 6));
  // modern office towers of the growing capital, flat and hazy
  const r = rnd(41);
  for (const [x, w, h] of [[2, 16, 40], [22, 12, 52], [96, 18, 30], [114, 10, 44], [352, 14, 46], [370, 20, 34], [430, 12, 54], [446, 18, 38]]) {
    rect(c, '#aeaab2', x, 92 - h, w, h); rect(c, '#bcb8be', x, 92 - h, 2, h);
    for (let yy = 94 - h; yy < 90; yy += 3) for (let xx = x + 2; xx < x + w - 1; xx += 3) if (r() < 0.8) rect(c, '#9a96a2', xx, yy, 2, 1);
  }
  // the state radio mast, a tall lattice with a red lamp, on the far right
  stroke(c, '#9c98a2', [[410, 92], [416, 24]], 2, 1); stroke(c, '#9c98a2', [[422, 92], [416, 24]], 2, 1);
  for (let y = 30; y < 90; y += 6) { const k = (y - 24) / 68; rect(c, '#9c98a2', 416 - k * 6, y, k * 12 + 1, 1); }
  rect(c, '#e85040', 415, 22, 3, 2);
  // the haze itself: everything far is lifted toward the hot white sky
  c.globalAlpha = 0.35; wash(c, ['#f6eedc', '#efe4cc'], 20, 96); c.globalAlpha = 1;
}

// A royal palm in a stone planter: tall pale trunk, drooping crown.
function palm(c, x, base, h, seed) {
  const p = rnd(seed), top = base - h;
  // the planter
  rect(c, STONE.lit, x - 10, base - 9, 20, 9); rect(c, STONE.hi, x - 10, base - 9, 20, 1); rect(c, STONE.dark, x + 6, base - 9, 4, 9);
  rect(c, TRIM.base, x - 11, base - 11, 22, 3); rect(c, TRIM.hi, x - 11, base - 11, 22, 1);
  rect(c, '#6a4a2e', x - 9, base - 12, 18, 1);
  // the trunk: smooth, grey-white, a little fat low down, a green crownshaft
  for (let y = top + 8; y < base - 11; y++) {
    const k = (y - top) / h, w = 3 + (k > 0.7 ? (k - 0.7) * 6 : 0);
    rect(c, '#d8d0c0', x - w / 2, y, w, 1); rect(c, '#f2ece0', x - w / 2, y, 1, 1); rect(c, '#a89c8c', x + w / 2 - 1, y, 1, 1);
    if (y % 5 === 0) rect(c, '#b8ae9c', x - w / 2, y, w, 1);
  }
  rect(c, '#5a9a4a', x - 2, top + 2, 4, 8); rect(c, '#8ac46a', x - 2, top + 2, 1, 8);
  // fronds arching out and drooping, dark under, lit on top
  for (let k = 0; k < 9; k++) {
    const a = -Math.PI + (k / 8) * Math.PI + (p() - 0.5) * 0.25, len = 14 + p() * 7;
    const ex = x + Math.cos(a) * len, ey = top + 2 + Math.abs(Math.cos(a)) * 9 - Math.sin(-a) * 4;
    const mx = x + Math.cos(a) * len * 0.55, my = top - 3 - Math.sin(-a) * 3;
    const col = k % 2 ? '#2e7a3e' : '#3e9448';
    stroke(c, col, curve([[x, top + 2], [mx, my], [ex, ey + 4]], false, 6), 3, 1);
    stroke(c, '#7ac45a', curve([[x, top + 1], [mx, my - 1], [(mx + ex) / 2, (my + ey) / 2]], false, 4), 1);
  }
  oval(c, '#2a6a32', x, top + 3, 3, 2);
}

// The plaza fountain: a tiered stone basin with thin jets.
function fountain(c, x, y) {
  oval(c, '#9c7c5a', x + 2, y + 4, 30, 6);           // its short shadow
  oval(c, STONE.dark, x, y, 28, 7); oval(c, STONE.lit, x, y - 2, 28, 7); oval(c, '#5aa8b8', x, y - 2, 24, 5);
  rect(c, STONE.dark, x - 28, y - 2, 56, 3);
  oval(c, '#5aa8b8', x, y - 2, 24, 5); oval(c, '#8ad8e0', x - 8, y - 3, 8, 1.5);
  rect(c, STONE.base, x - 3, y - 16, 6, 14); rect(c, STONE.hi, x - 3, y - 16, 2, 14); rect(c, STONE.dark, x + 2, y - 16, 1, 14);
  oval(c, STONE.dark, x, y - 16, 11, 3); oval(c, STONE.lit, x, y - 17, 11, 3); oval(c, '#6ab8c4', x, y - 17, 8, 1.5);
  rect(c, STONE.base, x - 1, y - 24, 2, 7); oval(c, STONE.hi, x, y - 24, 2, 2);
  for (const dx of [-1, 1]) stroke(c, '#c8f0f4', curve([[x, y - 25], [x + dx * 6, y - 28], [x + dx * 10, y - 18]], false, 5), 1);
  stroke(c, '#eafcff', [[x, y - 25], [x, y - 30]], 1);
}

// A loudspeaker pole: the General's radio voice reaches every corner.
function speakerPole(c, x, base) {
  rect(c, '#9c7c5a', x - 1, base, 6, 2);
  rect(c, '#4a4250', x - 1, base - 46, 3, 46); rect(c, '#7a7084', x - 1, base - 46, 1, 46);
  for (const [dx, flip] of [[-1, -1], [1, 1]]) {
    const hx = x + dx * 2;
    poly(c, '#8a8494', [[hx, base - 44], [hx + flip * 9, base - 48], [hx + flip * 9, base - 38], [hx, base - 41]]);
    poly(c, '#5a5464', [[hx + flip * 7, base - 47], [hx + flip * 9, base - 48], [hx + flip * 9, base - 38], [hx + flip * 7, base - 39]]);
  }
  rect(c, '#c8262c', x - 2, base - 50, 5, 3);
}

function plazaFloor(c) {
  // warm dusty stone, a touch lighter in the sunny middle, deeper at the front
  wash(c, ['#e6d0a2', '#e2c898', '#dcc08e', '#d4b483', '#c8a676'], FLOOR, H);
  const r = rnd(77);
  // big flagstones in perspective: rows close together far away, wide up close
  const rows = []; for (let z = 1; ; z++) { const y = FLOOR + Math.round(4 * z * z * 0.55 + z * 3); if (y > H) break; rows.push(y); }
  const VP = { x: 240, y: 30 }, xs = []; for (let X = -560; X <= 1040; X += 34) xs.push(X);
  for (let i = 0; i < rows.length; i++) {
    const y0 = i ? rows[i - 1] : FLOOR, y1 = rows[i];
    // a few slabs a shade off, so the floor is not a perfect grid
    for (let j = 0; j < xs.length - 1; j++) {
      if (r() > 0.22) continue;
      const k0 = (y0 - VP.y) / (H - VP.y), k1 = (y1 - VP.y) / (H - VP.y);
      const a0 = VP.x + (xs[j] - VP.x) * k0, b0 = VP.x + (xs[j + 1] - VP.x) * k0, a1 = VP.x + (xs[j] - VP.x) * k1, b1 = VP.x + (xs[j + 1] - VP.x) * k1;
      c.globalAlpha = 0.5; poly(c, r() < 0.5 ? '#e8d4a8' : '#cfb282', [[a0, y0], [b0, y0], [b1, y1], [a1, y1]]); c.globalAlpha = 1;
    }
    rect(c, '#c2a274', 0, y1, W, 1);
    if (y1 - y0 > 6) rect(c, '#efdcb2', 0, y1 + 1, W, 1);
  }
  for (const X of xs) {
    const pts = [];
    for (let y = FLOOR; y < H; y++) pts.push([VP.x + (X - VP.x) * (y - VP.y) / (H - VP.y), y]);
    for (const [x, y] of pts) if (x > -2 && x < W + 2) rect(c, '#c6a678', x, y, 1, 1);
  }
  // a wide ring of darker paving round the middle of the plaza: old stonework, kept low in contrast so it never reads as a hazard
  for (let a = 0; a < Math.PI * 2; a += 0.012) {
    for (const [rx, ry, col] of [[176, 44, '#c4a272'], [172, 42, '#eedab0']]) rect(c, col, 240 + Math.cos(a) * rx, 206 + Math.sin(a) * ry, 2, 1);
  }
  // dust, grit and tiny cracks
  for (let i = 0; i < 520; i++) {
    const y = FLOOR + 3 + r() * (H - FLOOR - 3), x = r() * W;
    rect(c, r() < 0.5 ? '#f2e2bc' : '#b89a6c', x, y, 1 + (r() * 2 | 0), 1);
  }
  // a darker kerb where the plaza meets the arcades, and their short shadow
  rect(c, '#a8865c', 0, FLOOR, W, 2); c.globalAlpha = 0.35; rect(c, '#7a5a44', 0, FLOOR + 2, W, 3); c.globalAlpha = 1;
}

export function paintPlaza(c) {
  // a hot, white-hazy midday sky: pale blue high up, bleached near the roofs
  wash(c, ['#a8c4d4', '#c4d6dc', '#dee2da', '#efe8d6', '#f6eedc'], 0, 96);
  // the high sun, off the top left: a bleached glare, no clouds today
  glow(c, '#fffbe8', 44, -6, 120, 80, 10, 0.07);
  oval(c, '#fffdf2', 44, -2, 16, 14);
  farCity(c);
  // the plaza's buildings: pastel fronts left and right, the cathedral between
  for (const [x, w, top, wall, o] of FRONTS) facade(c, x, w, top, wall, o);
  cathedral(c);
  // the plaza floor, then what stands on it at the back
  plazaFloor(c);
  // a strip of warm reflected light at the foot of the arcades
  c.globalAlpha = 0.25; rect(c, '#fff0c8', 0, FLOOR + 5, W, 4); c.globalAlpha = 1;
  palm(c, 30, 148, 82, 3); palm(c, 450, 148, 82, 7);
  fountain(c, 104, 142);
  speakerPole(c, 170, 136); speakerPole(c, 312, 136);
  // a green newspaper kiosk on the right, shut at midday
  const kx = 382, ky = 140;
  oval(c, '#a8865c', kx + 2, ky + 1, 15, 3);
  rect(c, '#3a7a5a', kx - 11, ky - 20, 22, 20); rect(c, '#5aa07a', kx - 11, ky - 20, 3, 20); rect(c, '#2a5a42', kx + 8, ky - 20, 3, 20);
  rect(c, '#f4e8d0', kx - 8, ky - 16, 16, 7); for (let i = 0; i < 4; i++) rect(c, ['#c8262c', '#2a4fa8', '#3a3a3a', '#d8a030'][i], kx - 7 + i * 4, ky - 15, 3, 5);
  poly(c, '#c8463c', [[kx - 14, ky - 20], [kx, ky - 28], [kx + 14, ky - 20]]); rect(c, '#8e2a24', kx - 14, ky - 21, 28, 1);
  rect(c, '#e0a848', kx - 1, ky - 31, 2, 3);
  // flowering bushes in low planters at the front corners, drawn whole
  for (const [x, y] of [[20, 262], [460, 262]]) {
    oval(c, '#9c7c5a', x + 2, y + 1, 18, 3);
    rect(c, STONE.lit, x - 16, y - 10, 32, 10); rect(c, STONE.hi, x - 16, y - 10, 32, 1); rect(c, STONE.dark, x + 11, y - 10, 5, 10);
    rect(c, TRIM.base, x - 17, y - 12, 34, 3); rect(c, TRIM.hi, x - 17, y - 12, 34, 1);
    blob(c, '#2e7a3e', [[x - 15, y - 12], [x - 13, y - 22], [x - 4, y - 28], [x + 6, y - 27], [x + 14, y - 20], [x + 15, y - 12]]);
    const q = rnd(x);
    for (let i = 0; i < 40; i++) { const a = q() * Math.PI, d = q() * 13; rect(c, q() < 0.6 ? '#d6457a' : '#ff8ab0', x + Math.cos(a) * d * 1.1 - 1, y - 14 - Math.sin(a) * d, 2, 2); }
    for (let i = 0; i < 10; i++) rect(c, '#5aa04a', x - 12 + q() * 24, y - 20 + q() * 6, 2, 1);
  }
  // colour grade: a warm wash over everything, then a soft darkening at the
  // bottom corners so the eye stays on the middle of the plaza
  c.globalAlpha = 0.06; rect(c, '#ffc870', 0, 0, W, H); c.globalAlpha = 1;
  for (let i = 0; i < 6; i++) { c.globalAlpha = 0.045; oval(c, '#6a3a2a', 0, H, 130 - i * 15, 70 - i * 8); oval(c, '#6a3a2a', W, H, 130 - i * 15, 70 - i * 8); }
  c.globalAlpha = 1;
}

// Crisis, painted over the plaza: the shops pull their shutters down, the
// awnings come in, dropped leaflets and a spilled fruit cart in the street,
// and the light turns hot and red-brown with dust.
export function paintCrisis(c) {
  const r = rnd(99);
  // steel shutters down over every arch
  for (const [x, w] of FRONTS) {
    const na = Math.max(1, Math.round(w / 18)), as = w / na, top = FLOOR - 26;
    for (let i = 0; i < na; i++) {
      const ax = Math.round(x + as * i + 3), aw = Math.round(as - 6);
      rect(c, '#8a8694', ax, top + 6, aw, FLOOR - top - 6);
      for (let y = top + 7; y < FLOOR; y += 2) rect(c, '#6a6676', ax, y, aw, 1);
      rect(c, '#a8a4b2', ax, top + 6, aw, 1); rect(c, '#4a4656', ax, FLOOR - 2, aw, 2);
      if (r() < 0.6) { rect(c, '#c8262c', ax + 2, top + 12 + r() * 6, 4 + r() * 4, 2); }   // daubed paint
    }
  }
  // the kiosk's posters torn, the radio mast lamp flashing hotter
  rect(c, '#ff3a2a', 414, 21, 5, 4);
  // smoke rising from the far side of the city, dark against the hot sky
  // (each plume starts just above the roofs, so it seems to rise from behind them)
  for (const [x, y0, w, sd] of [[46, 34, 1, 3], [296, 30, 1.3, 5], [440, 28, 0.9, 8]]) {
    const q = rnd(sd);
    for (let i = 0; i < 22; i++) {
      const t = i / 21, px = x + t * 26 * w + Math.sin(i * 0.9) * 4, py = y0 - t * (y0 + 6);
      c.globalAlpha = 0.5 - t * 0.3; oval(c, i % 3 ? '#4a3a3e' : '#6a5458', px + (q() - 0.5) * 6, py, (4 + t * 12) * w, (3 + t * 7) * w);
    }
    c.globalAlpha = 1;
  }
  // dust in the air: a hot red-brown haze over everything, thick at the back
  c.globalAlpha = 0.2; wash(c, ['#d0603a', '#b84a34', '#8a3a30'], 0, H); c.globalAlpha = 1;
  c.globalAlpha = 0.16; rect(c, '#e08a60', 0, FLOOR - 40, W, 46); c.globalAlpha = 1;
  // a fruit cart tipped on its side, bananas and coffee sacks spilled (drawn whole)
  const cx = 70, cy = 214;
  oval(c, '#7a5a40', cx + 6, cy + 6, 34, 5);
  rect(c, '#7a4a28', cx - 24, cy - 10, 38, 14); rect(c, '#a8703c', cx - 24, cy - 10, 38, 2);
  for (let k = cx - 20; k < cx + 14; k += 7) rect(c, '#4e2e18', k, cy - 8, 1, 12);
  rect(c, '#4e2e18', cx - 24, cy + 3, 38, 1);
  rect(c, '#5a3418', cx + 14, cy - 6, 10, 2);                 // the handles in the air
  oval(c, '#2a1810', cx - 14, cy - 13, 7, 7); oval(c, '#8a6a4a', cx - 14, cy - 13, 5, 5); oval(c, '#2a1810', cx - 14, cy - 13, 1.5, 1.5);
  for (let a = 0; a < 6.2; a += 1.05) stroke(c, '#2a1810', [[cx - 14, cy - 13], [cx - 14 + Math.cos(a) * 5, cy - 13 + Math.sin(a) * 5]], 1);
  for (const [bx, by] of [[cx - 30, cy + 8], [cx - 18, cy + 11], [cx - 6, cy + 9], [cx + 4, cy + 12]]) {
    stroke(c, '#f2c832', curve([[bx - 4, by - 2], [bx, by + 1], [bx + 5, by - 1]], false, 4), 2);
    rect(c, '#fff08a', bx - 2, by - 1, 3, 1); rect(c, '#5a3a10', bx - 5, by - 3, 1, 1);
  }
  for (const [sx, sy] of [[cx + 26, cy + 4], [cx + 38, cy + 9]]) {
    blob(c, '#c8a870', [[sx - 7, sy - 6], [sx + 7, sy - 6], [sx + 8, sy + 5], [sx - 8, sy + 5]]);
    rect(c, '#e8d0a0', sx - 6, sy - 6, 4, 10); rect(c, '#8a6a3a', sx - 6, sy - 7, 12, 2); rect(c, '#6a4a2a', sx - 2, sy - 2, 4, 4);
  }
  for (let i = 0; i < 18; i++) oval(c, '#4a2a1a', cx + 44 + r() * 18, cy + 8 + r() * 6, 1, 0.8);   // spilled beans
  // leaflets dropped about the plaza
  for (let i = 0; i < 14; i++) {
    const x = 30 + r() * 420, y = FLOOR + 20 + r() * (H - FLOOR - 34);
    if (x > 180 && x < 300 && y < 175) continue;
    poly(c, '#f4ecdc', [[x, y + 1], [x + 5, y], [x + 6, y + 4], [x + 1, y + 5]]); rect(c, '#c8262c', x + 1, y + 1, 3, 1); rect(c, '#9a8e80', x + 1, y + 3, 3, 1);
  }
}

// ---------------------------------------------------------------- the price board

// The three exports on the board: name, price at the bottom of a crash, price
// at the top of a boom. Game numbers for the fight, not real prices.
export const GOODS = [['COFFEE', 0.58, 1.68], ['BANANA', 0.33, 1.04], ['SUGAR', 0.09, 0.39]];

function arrow(c, x, y, up, col, dark) {
  if (up) { poly(c, col, [[x, y + 9], [x + 5, y], [x + 10, y + 9]]); rect(c, dark, x, y + 9, 11, 1); }
  else { poly(c, col, [[x, y], [x + 5, y + 9], [x + 10, y]]); rect(c, dark, x, y - 1, 11, 1); }
}

// The board of export prices that the whole fight watches. b: { title, down,
// v (0 crash to 1 boom), hist (the last few v values, oldest first), dim }.
// down: prices falling, so the arrows and the chart turn red.
export function drawBoard(c, b) {
  const { w, h } = BOARD, down = b.down;
  c.clearRect(0, 0, w, h);
  // an iron frame with a gilded edge
  rect(c, '#3a2e34', 0, 6, w, h - 6); rect(c, '#e0a848', 1, 7, w - 2, 1); rect(c, '#8a6a2a', 1, h - 2, w - 2, 1);
  rect(c, '#e0a848', 1, 7, 1, h - 9); rect(c, '#e0a848', w - 2, 7, 1, h - 9);
  rect(c, '#14181c', 3, 9, w - 6, h - 12);
  // a gold crest with the board's word, as wide as the word needs
  const tw = textW(b.title), half = Math.max(20, Math.ceil(tw / 2) + 3);
  poly(c, '#e0a848', [[w / 2 - half - 10, 7], [w / 2 - half - 2, 0], [w / 2 + half + 2, 0], [w / 2 + half + 10, 7]]);
  rect(c, '#3a2e34', w / 2 - half, 1, half * 2, 6); rect(c, '#ffe08a', w / 2 - half - 2, 0, half * 2 + 4, 1);
  if (!b.dim) words(c, b.title, w / 2 - tw / 2, 1, b.tcol || (down ? '#ff5a4a' : '#ffe08a'));
  const col = down ? '#ff5a4a' : '#6ae86a', dark = down ? '#8a1a1a' : '#1a6a2a';
  const cw = (w - 8) / 3, hist = b.hist && b.hist.length > 1 ? b.hist : [b.v, b.v];
  GOODS.forEach(([name, lo, hi], i) => {
    const x = 4 + Math.round(i * cw), y = 10;
    // one flap cell per good: its name, its price in big figures, an arrow, a chart
    rect(c, '#20262c', x + 1, y, cw - 2, h - 13);
    words(c, name, x + 4, y + 2, '#c8d0c8');
    const wob = Math.sin((b.seed || 0) * 1.3 + i * 2.1) * 0.03;
    const price = lo + (hi - lo) * Math.max(0, Math.min(1, b.v + wob));
    words(c, price.toFixed(2), x + 4, y + 9, down ? '#ff9a8a' : '#ffe08a', 2);
    arrow(c, x + cw - 17, y + 6, !down, col, dark);
    // the last few ticks along the bottom: climbing, or falling off a cliff
    rect(c, '#2e363c', x + 4, y + 25, cw - 10, 1);
    const pts = hist.map((v, k) => [x + 4 + k * (cw - 10) / (hist.length - 1), y + 25 - Math.max(0, Math.min(1, v + Math.sin(k * 1.7 + i * 2) * 0.06)) * 4]);
    stroke(c, col, pts, 1);
    if (i) rect(c, '#e0a848', x - 1, y, 1, h - 13);
  });
  // the pendulum's hub, under the middle
  oval(c, '#3a2e34', w / 2, h - 3, 6, 4); oval(c, '#c8963a', w / 2, h - 3, 4, 3); rect(c, '#f2cc70', w / 2 - 2, h - 5, 2, 1);
  // a little glare on the glass, top left
  c.globalAlpha = 0.1; poly(c, '#ffffff', [[4, 9], [30, 9], [20, h - 4], [4, h - 4]]); c.globalAlpha = 1;
}

// The two still boards from stage 1 (a boom, and a crash).
export const paintBoard = crisis => c => {
  const hist = Array.from({ length: 15 }, (_, k) => { const t = k / 14; return crisis ? (t < 0.5 ? 0.6 + t * 0.6 : 0.9 - (t - 0.5) * 1.9) : 0.1 + t * 0.8; });
  drawBoard(c, { title: crisis ? 'CRISIS!' : 'EXPORTS', down: crisis, v: crisis ? 0 : 1, hist });
};

// The pendulum rod: iron, with a brass sleeve near the top. Drawn as a tall
// strip (pivot at the top) so the scene can turn it.
export function paintRod(c) {
  rect(c, '#8a5e22', 0, 0, 5, ROD); rect(c, '#e0a838', 1, 0, 2, ROD); rect(c, '#ffe08a', 1, 0, 1, ROD);
  for (const y of [12, ROD - 26]) { rect(c, '#3a2e34', 0, y, 5, 4); rect(c, '#9a8a6a', 1, y + 1, 1, 1); }
}

// ---------------------------------------------------------------- the General

// The Iron General, seated on its pendulum bob: a faceless officer made of
// medals and radio antennas. armored (Boom): steel helmet, shoulder plates,
// a breastplate with the medals pinned on, antennas straight. Not armored
// (Crisis): just the tunic, medals hanging crooked, antennas bent and
// sparking, the blank visor glowing red.
export const GEN_W = 84, GEN_H = 92;
export const paintGeneral = armored => c => {
  const OL = { deep: '#262c1e', dark: '#38422c', base: '#4e5c3a', lit: '#6e7e50', hi: '#8e9c66' };
  const GOLD = { dark: '#9a6a1e', base: '#e0a838', hi: '#ffe08a' };
  const STEEL = { deep: '#3c4250', dark: '#5c6474', base: '#8e98a8', lit: '#c4ccd8', hi: '#eef2f8' };
  const BRASS = { dark: '#7a4e1c', base: '#c8963a', lit: '#e8b858', hi: '#ffe8a0' };
  const cx = GEN_W / 2;
  // radio antennas behind the shoulders, red lamps on top
  const ant = (x0, y0, x1, y1, bend) => {
    const pts = bend ? curve([[x0, y0], [(x0 + x1) / 2 + bend, (y0 + y1) / 2], [x1 + bend * 2, y1 + 6]], false, 6) : [[x0, y0], [x1, y1]];
    stroke(c, '#3a3440', pts, 2, 1);
    const [ex, ey] = pts[pts.length - 1];
    oval(c, armored ? '#e83a2a' : '#ff8a3a', ex, ey, 2, 2); rect(c, '#fff0c0', ex - 1, ey - 1, 1, 1);
    // little cross-bars on the mast, like a radio aerial
    for (let t = 0.3; t < 0.9; t += 0.25) { const i = Math.floor(t * (pts.length - 1)); rect(c, '#5a5464', pts[i][0] - 2, pts[i][1], 5, 1); }
  };
  ant(cx - 18, 38, cx - 30, 4, armored ? 0 : -6);
  ant(cx + 18, 38, cx + 32, 0, armored ? 0 : 7);
  ant(cx + 6, 24, cx + 12, 6, armored ? 0 : 5);
  // a field radio set strapped on its back, peeking out on the left
  rect(c, '#3e4a30', cx - 26, 40, 10, 16); rect(c, '#5e6e44', cx - 26, 40, 10, 2); rect(c, '#1c2216', cx - 24, 45, 6, 3); oval(c, '#c8963a', cx - 21, 52, 1.5, 1.5);

  // the pendulum bob it sits on: a big brass disc, seen a little from above
  oval(c, BRASS.dark, cx, 80, 30, 10); oval(c, BRASS.base, cx, 78, 30, 10); oval(c, BRASS.lit, cx - 4, 76, 24, 7);
  oval(c, BRASS.hi, cx - 10, 75, 10, 3);
  rect(c, BRASS.dark, cx - 30, 78, 60, 2);
  for (let a = 0.3; a < 6.2; a += 0.6) rect(c, BRASS.dark, cx + Math.cos(a) * 26, 78 + Math.sin(a) * 8, 1, 1);   // rivets
  // a star stamped on its front rim
  poly(c, BRASS.dark, [[cx, 82], [cx + 2, 86], [cx + 6, 86], [cx + 3, 88], [cx + 4, 92], [cx, 90], [cx - 4, 92], [cx - 3, 88], [cx - 6, 86], [cx - 2, 86]].map(([x, y]) => [x, y - 4]));
  // the rod's yoke, gripping the bob from behind
  rect(c, '#2c2430', cx - 3, 54, 6, 22);

  // boots dangling over the bob's rim, the legs bent at the knee
  for (const s of [-1, 1]) {
    const kx = cx + s * 11;
    rect(c, OL.dark, kx - 6, 62, 12, 8);                        // thigh, seen end on
    rect(c, OL.base, kx - 5, 68, 10, 10); rect(c, OL.lit, kx - 5, 68, 2, 10);
    rect(c, GOLD.base, kx + (s > 0 ? 3 : -4), 68, 1, 10);       // a gold stripe down the trouser
    blob(c, '#1c1a20', [[kx - 6, 77], [kx + 6, 77], [kx + 7, 86], [kx + s * 4 + 2, 88], [kx - 6, 87]]);
    rect(c, '#5a5464', kx - 4, 79, 3, 1);                       // shine on the boot
  }

  // the torso: a broad, square tunic
  const body = [[cx - 21, 34], [cx + 21, 34], [cx + 23, 64], [cx - 23, 64]];
  poly(c, OL.base, body);
  onto(c, () => {
    poly(c, OL.dark, [[cx + 6, 34], [cx + 24, 34], [cx + 24, 64], [cx + 10, 64]]);
    poly(c, OL.lit, [[cx - 22, 34], [cx - 15, 34], [cx - 17, 64], [cx - 24, 64]]);
    rect(c, OL.deep, cx - 23, 58, 46, 6);                     // belt
    rect(c, GOLD.base, cx - 4, 58, 8, 6); rect(c, GOLD.hi, cx - 3, 59, 2, 1); rect(c, OL.deep, cx - 2, 60, 4, 2);
    rect(c, OL.deep, cx - 1, 36, 2, 22);                      // tunic opening
    for (let y = 40; y < 58; y += 5) oval(c, GOLD.base, cx + 3, y, 1, 1);
  });
  // a sash across the chest
  poly(c, '#c8262c', [[cx - 19, 34], [cx - 13, 34], [cx + 22, 58], [cx + 16, 58]]);
  onto(c, () => rect(c, '#e8504a', cx - 20, 34, 3, 30));

  // the medals: rows of ribbons with gold and silver discs, a whole wall of them
  const medal = (x, y, rib, disc, tilt) => {
    rect(c, rib[0], x, y, 2, 3); rect(c, rib[1], x + 2, y, 2, 3); rect(c, rib[0], x + 4, y, 1, 3);
    const dy = tilt ? 5 : 4, dx = tilt || 0;
    stroke(c, rib[1], [[x + 2, y + 3], [x + 2 + dx, y + dy]], 1);
    oval(c, disc[0], x + 2.5 + dx, y + dy + 2, 2.2, 2.2); rect(c, disc[1], x + 2 + dx, y + dy + 1, 1, 1);
  };
  const RIBS = [['#c8262c', '#f4ecd8'], ['#2a4fa8', '#f2b134'], ['#2f8a5a', '#f4ecd8'], ['#7a2a8a', '#f2b134'], ['#f2b134', '#c8262c']];
  const DISC = [[GOLD.base, GOLD.hi], ['#b8c0cc', '#ffffff'], ['#c87a3a', '#ffd0a0']];
  let k = 0;
  for (let row = 0; row < 3; row++) for (let col = 0; col < 4; col++) {
    const x = cx - 20 + col * 6, y = 38 + row * 7;
    const tilt = armored ? 0 : [1, -1, 2, 0, -2, 1, 0, -1, 2, 1, -1, 0][k];
    if (!armored && k === 5) { k++; continue; }   // one already fallen off
    medal(x, y, RIBS[k % 5], DISC[(k * 2) % 3], tilt); k++;
  }
  // a big star order on the right breast
  const so = [cx + 12, 44];
  poly(c, GOLD.dark, [[so[0], so[1] - 7], [so[0] + 2, so[1] - 2], [so[0] + 7, so[1] - 2], [so[0] + 3, so[1] + 1], [so[0] + 5, so[1] + 6], [so[0], so[1] + 3], [so[0] - 5, so[1] + 6], [so[0] - 3, so[1] + 1], [so[0] - 7, so[1] - 2], [so[0] - 2, so[1] - 2]]);
  oval(c, GOLD.base, so[0], so[1], 3, 3); oval(c, '#c8262c', so[0], so[1], 1.5, 1.5);

  // the arms: one fist on its knee, one arm thrown out, pointing (giving orders)
  rect(c, OL.dark, cx - 31, 38, 9, 18); rect(c, OL.lit, cx - 31, 38, 2, 18);
  rect(c, OL.base, cx - 30, 54, 10, 7); oval(c, '#1c1a20', cx - 24, 63, 4, 3);   // gloved fist
  stroke(c, OL.base, [[cx + 24, 40], [cx + 34, 36], [cx + 40, 30]], 7, 6);
  stroke(c, OL.dark, [[cx + 26, 44], [cx + 36, 39]], 2);
  rect(c, GOLD.base, cx + 33, 33, 3, 6);                         // gold cuff
  oval(c, '#1c1a20', cx + 41, 28, 3.5, 3.5); rect(c, '#1c1a20', cx + 42, 22, 3, 6);   // pointing glove

  // the collar and the faceless head: no face, only a blank dark visor
  rect(c, OL.deep, cx - 9, 30, 18, 6); rect(c, '#c8262c', cx - 9, 31, 4, 3); rect(c, '#c8262c', cx + 5, 31, 4, 3);
  oval(c, '#1a1820', cx, 24, 10, 9);
  rect(c, '#1a1820', cx - 10, 20, 20, 8);
  const visor = armored ? '#2a3a4a' : '#6a1a1a';
  rect(c, visor, cx - 9, 21, 18, 5);
  rect(c, armored ? '#8ab0d0' : '#ff5a3a', cx - 7, 22, 6, 1);   // a glint, or a red glow
  if (!armored) { rect(c, '#ff8a5a', cx + 2, 22, 5, 1); }

  // the peaked cap: olive crown, black peak, gold braid and badge
  blob(c, OL.base, [[cx - 14, 16], [cx - 11, 8], [cx, 5], [cx + 11, 8], [cx + 14, 16]]);
  onto(c, () => { rect(c, OL.lit, cx - 14, 5, 7, 12); rect(c, OL.dark, cx + 7, 5, 8, 12); });
  rect(c, '#14121a', cx - 15, 16, 30, 4); rect(c, '#4a4656', cx - 13, 16, 12, 1);
  rect(c, GOLD.base, cx - 13, 14, 26, 2); rect(c, GOLD.hi, cx - 13, 14, 10, 1);
  oval(c, GOLD.base, cx, 10, 3.5, 3.5); oval(c, '#c8262c', cx, 10, 1.5, 1.5);

  // epaulettes with gold fringe
  for (const s of [-1, 1]) {
    const ex = cx + s * 22;
    oval(c, GOLD.base, ex, 36, 7, 3); rect(c, GOLD.hi, ex - 4, 34, 6, 1);
    for (let i = -6; i <= 6; i += 2) rect(c, GOLD.dark, ex + i, 38, 1, 4);
  }

  if (armored) {
    // the armor: a steel breastplate frame around the medals, plates on the
    // shoulders and thighs, and a steel dome over the cap
    stroke(c, STEEL.base, [[cx - 22, 35], [cx - 22, 58]], 3); stroke(c, STEEL.lit, [[cx - 23, 35], [cx - 23, 58]], 1);
    stroke(c, STEEL.dark, [[cx + 22, 35], [cx + 22, 58]], 3);
    rect(c, STEEL.base, cx - 22, 57, 44, 3); rect(c, STEEL.lit, cx - 22, 57, 44, 1);
    for (const s of [-1, 1]) {
      const ex = cx + s * 24;
      blob(c, STEEL.dark, [[ex - 10, 39], [ex - 8, 31], [ex, 28], [ex + 8, 31], [ex + 10, 39], [ex, 37]]);
      blob(c, STEEL.base, [[ex - 9, 37], [ex - 7, 30], [ex, 27], [ex + 7, 30], [ex + 9, 36], [ex, 35]]);
      blob(c, STEEL.lit, [[ex - 7, 33], [ex - 5, 29], [ex - 1, 28], [ex - 2, 33]]);
      for (let i = -6; i <= 6; i += 6) rect(c, STEEL.deep, ex + i, 33, 1, 1);
      rect(c, STEEL.base, cx + s * 11 - 6, 62, 12, 4); rect(c, STEEL.lit, cx + s * 11 - 6, 62, 12, 1);
    }
    blob(c, STEEL.dark, [[cx - 16, 15], [cx - 13, 4], [cx, 0], [cx + 13, 4], [cx + 16, 15]]);
    blob(c, STEEL.base, [[cx - 15, 14], [cx - 12, 4], [cx - 1, 1], [cx + 8, 4], [cx + 10, 14]]);
    blob(c, STEEL.hi, [[cx - 12, 10], [cx - 10, 4], [cx - 6, 2], [cx - 7, 10]]);
    rect(c, STEEL.deep, cx - 16, 14, 32, 2);
    rect(c, GOLD.base, cx - 1, 1, 2, 12);                       // a gold crest down the dome
    oval(c, GOLD.base, cx, 9, 3, 3); oval(c, '#c8262c', cx, 9, 1.4, 1.4);
    // a steel bar across the visor
    rect(c, STEEL.lit, cx - 10, 24, 20, 1);
  } else {
    // armor gone: sparks from the bent antennas and a bead of sweat
    for (const [x, y] of [[cx - 38, 12], [cx + 44, 6], [cx + 22, 10]]) {
      rect(c, '#fff0a0', x, y, 1, 3); rect(c, '#fff0a0', x - 1, y + 1, 3, 1); rect(c, '#ffb03a', x + 2, y + 3, 1, 1); rect(c, '#ffb03a', x - 2, y - 1, 1, 1);
    }
    oval(c, '#bfe8ff', cx + 12, 26, 1, 1.5);
    // a torn seam on the tunic
    stroke(c, OL.deep, [[cx - 14, 50], [cx - 10, 54], [cx - 13, 57]], 1);
  }
};

// ---------------------------------------------------------------- the troops and hazards

// A soldier of the General's guard (Boom): steel helmet, khaki-olive tunic,
// a red armband, a rifle on its shoulder. step: 0 or 1 for walking.
export const SOLDIER_W = 18, SOLDIER_H = 26;
export const paintSoldier = step => c => {
  const T = { dark: '#3a4226', base: '#5e6a3a', lit: '#808e52' };
  // boots and trousers, stepping
  rect(c, '#1c1a20', 5 - step, 22, 3, 4); rect(c, '#1c1a20', 10 + step, 22, 3, 4);
  rect(c, T.dark, 5, 17, 8, 6); rect(c, T.base, 5 - step, 17, 3, 5); rect(c, T.base, 10 + step, 17, 3, 5);
  // tunic with a belt and a red armband
  rect(c, T.base, 4, 9, 10, 9); rect(c, T.lit, 4, 9, 2, 9); rect(c, T.dark, 12, 9, 2, 9);
  rect(c, '#2a2418', 4, 15, 10, 1); rect(c, '#e0a838', 8, 15, 2, 1);
  rect(c, '#c8262c', 3, 11, 2, 3);
  rect(c, T.dark, 2, 10, 2, 6); rect(c, '#c89070', 2, 15, 2, 2);   // arm and hand
  // the face, in the shade of the helmet
  oval(c, '#d8a07a', 9, 7, 3.5, 3); rect(c, '#b07a5a', 6, 8, 7, 1);
  rect(c, '#1c1a20', 7, 6, 1, 1); rect(c, '#1c1a20', 10, 6, 1, 1);
  // a round steel helmet with a wide brim
  blob(c, '#4a5640', [[3, 5], [4, 1], [9, -1], [14, 1], [15, 5]]);
  rect(c, '#2e3826', 2, 4, 14, 2); rect(c, '#7a8a66', 6, 1, 4, 1); rect(c, '#9aa886', 6, 1, 2, 1);
  // a rifle carried at the slope, with a steel tip
  stroke(c, '#5a3a20', [[12, 17], [17, 2]], 2);
  rect(c, '#c8ccd8', 16, 0, 1, 3);
  rect(c, '#c89070', 12, 12, 2, 2);
};

// A leaflet fluttering down (the General's propaganda rain).
export function paintLeaflet(c) {
  poly(c, '#f6eedc', [[1, 2], [10, 0], [11, 7], [2, 9]]);
  onto(c, () => { rect(c, '#d8ccb4', 0, 6, 12, 4); });
  rect(c, '#c8262c', 3, 2, 6, 2); rect(c, '#8a8494', 3, 5, 5, 1);
}

// A static wall: two radio posts with crackling static between them that
// blocks a lane. Drawn whole, 70 wide.
export function paintStatic(c) {
  const r = rnd(5);
  oval(c, 'rgba(40,60,120,0.25)', 35, 26, 34, 3);
  for (const x of [4, 64]) {
    rect(c, '#3a3440', x, 2, 3, 24); rect(c, '#6a6478', x, 2, 1, 24);
    rect(c, '#5a5464', x - 2, 24, 7, 3); oval(c, '#8ac0ff', x + 1, 2, 2.5, 2.5); rect(c, '#e8f4ff', x, 1, 1, 1);
  }
  c.globalAlpha = 0.28; rect(c, '#6a9ae8', 7, 4, 57, 20); c.globalAlpha = 1;
  for (let y = 5; y < 23; y += 3) {
    const pts = []; for (let x = 7; x <= 64; x += 4) pts.push([x, y + (r() - 0.5) * 3]);
    stroke(c, r() < 0.4 ? '#e8f4ff' : '#8ac0ff', pts, 1);
  }
  for (let i = 0; i < 30; i++) rect(c, r() < 0.5 ? '#ffffff' : '#bcd8ff', 8 + r() * 55, 4 + r() * 19, 1, 1);
}

// A shot from the General's pointing hand: a hot orange round.
export function paintShot(c) {
  oval(c, '#ff8a2a', 4, 4, 3.5, 3.5); oval(c, '#ffe08a', 3.5, 3.5, 1.6, 1.6);
}

// ---------------------------------------------------------------- the ending's people, and the heroes' footing

// A plaza-goer coming back once the General has gone: a pastel shirt, dark
// trousers, a straw hat or dark hair. k picks the colours.
export const CIV_W = 12, CIV_H = 20;
export const paintCivilian = k => c => {
  const [shirt, side] = [['#f0b0c8', '#c86a8a'], ['#9cd2bc', '#4a9a84'], ['#f2c862', '#c8962a'], ['#a8c8e8', '#5a86b8']][k % 4];
  const skin = ['#d8a07a', '#b07a5a', '#e8b890', '#9a6a4a'][k % 4];
  rect(c, '#3a3440', 3, 13, 2, 6); rect(c, '#3a3440', 7, 13, 2, 6);            // legs
  rect(c, '#1c1a20', 2, 18, 3, 2); rect(c, '#1c1a20', 7, 18, 3, 2);            // shoes
  rect(c, shirt, 2, 7, 8, 7); rect(c, mix(shirt, '#ffffff', 0.35), 2, 7, 2, 7); rect(c, side, 8, 7, 2, 7);
  rect(c, skin, 1, 8, 1, 5); rect(c, skin, 10, 8, 1, 5);                        // arms
  oval(c, skin, 6, 4, 2.6, 2.6);
  if (k % 2) { rect(c, '#e8d08a', 1, 2, 10, 1); rect(c, '#d8b860', 3, 0, 6, 2); rect(c, '#a8803a', 3, 1, 6, 1); }
  else { rect(c, '#2a1c1a', 3, 1, 6, 2); rect(c, '#2a1c1a', 3, 2, 1, 2); }
};

// What each hero stands on: a short, warm midday shadow on the paving.
const paintFoot = c => { c.globalAlpha = 0.4; oval(c, '#5a3a2a', 17, 8, 12, 3.5); c.globalAlpha = 0.5; oval(c, '#4a2e22', 17, 8, 8, 2.2); c.globalAlpha = 1; };

// ---------------------------------------------------------------- the fight

// The schedule. Every player's computer runs the same plan from the start of
// the phase, so Boom and Crisis come at the same moment for the whole team.
// A crash on the board always comes 4 seconds before the Crisis (the "fall").
//  boom    prices climb: armored, calm, soldiers march in
//  fall    prices crash: still armored, the board counts down to the Crisis
//  crisis  prices at the bottom: armor off, leaflets, static walls, aimed fire
//  rise    prices recover: still open, but the armor comes back soon
//  gamble  phase 3 only: one sweep across the whole plaza
const AREA = { top: 168, bottom: 248 };
const PLAN = {
  1: [['boom', 8000], ['fall', 4000], ['crisis', 6000], ['rise', 2000]],
  2: [['boom', 6500], ['fall', 4000], ['crisis', 4500], ['rise', 2000]],
  3: [['boom', 4500], ['gamble', 5800], ['fall', 4000], ['crisis', 4500], ['rise', 2000]]
};
const ARMORED = { boom: true, fall: true, gamble: true, crisis: false, rise: false };
const WIND = 2600, WAVE_V = 300, SNAP = 450;      // the Gamble: wind-up, how fast the sweep goes, the big swing
const HIT_CRISIS = 5, HIT_ARMOR = 0.4, SOLDIER_HP = 2;
const TICK = { 1: 260, 2: 160, 3: 150 };           // how often the prices change on the board
const SWING = { boom: [0.26, 4800], fall: [0.34, 4200], gamble: [0.3, 4000], crisis: [0.62, 3200], rise: [0.5, 3400] };
const RATE = {   // ms between: its aimed shot (calm), its two-shot burst (Crisis), leaflets, static walls
  1: { shot: 3600, burst: 2400, leaf: 1700, wall: 4600 },
  2: { shot: 3000, burst: 2000, leaf: 1400, wall: 3800 },
  3: { shot: 3000, burst: 1900, leaf: 1300, wall: 3600 }
};
const STATUS = {
  boom: ['BOOM: it is armored', '#c9c4d8'], fall: ['CRASH: Crisis in ', '#ff8a7a'], gamble: ['THE GAMBLE: dash through!', '#ff8a7a'],
  crisis: ['CRISIS: armor off, hit it!', '#ffe27a'], rise: ['Prices recover: armor soon', '#8ade6a']
};

let ST;

const cycleLen = n => PLAN[n].reduce((a, [, l]) => a + l, 0);
function segAt(n, t) {
  const L = cycleLen(n), c = Math.floor(t / L);
  let r = t - c * L, start = c * L;
  for (const [mode, len] of PLAN[n]) {
    if (r < len) return { mode, c, r, len, k: r / len, start };
    r -= len; start += len;
  }
  return { mode: 'rise', c, r: 0, len: 1, k: 1, start };
}
function now() {
  if (ST.fake) return ST.fake;
  if (ST.broken) return { mode: 'crisis', c: -1, r: 0, len: 1, k: 0.5, start: 0, broken: true };
  return segAt(ST.phase, ST.t);
}
const isDown = s => s.broken || !ARMORED[s.mode];

// ---------- the pendulum ----------

const bobAt = th => ({ x: PIVOT.x + Math.sin(th) * ROD, y: PIVOT.y + Math.cos(th) * ROD });
const torso = () => ({ x: PIVOT.x + Math.sin(ST.th) * (ROD - 12), y: PIVOT.y + Math.cos(ST.th) * (ROD - 12) });
// its pointing glove, where the aimed shots come from
function muzzle() {
  const b = bobAt(ST.th), c = Math.cos(ST.th), s = Math.sin(ST.th);
  return { x: b.x + 41 * c - 30 * s, y: b.y - 41 * s - 30 * c };
}

function stepSwing(G, dt, s) {
  let [amp, per] = SWING[s.mode];
  if (ST.phase > 1) { amp += 0.06; per *= 0.8; }
  if (s.broken) { amp = 0.7; per = 2600; }
  ST.amp += (amp - ST.amp) * Math.min(1, dt / 900);
  ST.ph += Math.PI * 2 * dt / per;
  const swing = ST.amp * Math.sin(ST.ph);
  // the Gamble takes over the swing: it hauls itself far back, then lets go
  const g = ST.gam;
  let want = 0, pose = -0.74;
  if (g && !g.over) {
    if (g.r < WIND) want = 1;
    else if (g.r < WIND + SNAP) { want = 1; const k = (g.r - WIND) / SNAP; pose = -0.74 + 1.48 * (1 - (1 - k) * (1 - k)); }
    else { want = 0; pose = 0.74; }
  }
  ST.pose = want ? pose : ST.pose;
  ST.hold += (want - ST.hold) * Math.min(1, dt / (want ? 500 : 1100));
  ST.th = swing * (1 - ST.hold) + (ST.pose == null ? 0 : ST.pose) * ST.hold;
  place();
}

function place() {
  const b = bobAt(ST.th);
  ST.gen.setPosition(b.x, b.y).setRotation(-ST.th);
  ST.rod.setRotation(-ST.th);
  ST.shade.setPosition(b.x, 177);
}

// ---------- the board ----------

function priceAt(s, t) {
  const wob = Math.sin(t / 230) * 0.03 + Math.sin(t / 97) * 0.02;
  if (s.broken) return 0.04 + wob;
  switch (s.mode) {
    case 'boom': return 0.45 + 0.5 * s.k + wob;
    case 'gamble': return 0.93 + Math.sin(t / 50) * 0.06;     // the top of the boom, and nervous
    case 'fall': return 0.97 - 0.93 * Math.pow(s.k, 0.8) + wob * 0.4;
    case 'crisis': return 0.05 + wob;
    default: return 0.05 + 0.4 * s.k + wob;                    // rise
  }
}

function boardNow(G, b) {
  ST.lastBoard = b;
  drawBoard(ST.bctx, b);
  outline(ST.bctx, BOARD.w, BOARD.h);
  ST.btex.refresh();
}

function stepBoard(G, dt, s, force = false) {
  ST.tickIn -= dt;
  if (ST.tickIn > 0 && !force) return;
  ST.tickIn = s.broken ? 140 : TICK[ST.phase];
  ST.seed++;
  const v = priceAt(s, G.clock);
  ST.hist.push(v);
  if (ST.hist.length > 15) ST.hist.shift();
  const left = Math.max(1, Math.ceil((s.len - s.r) / 1000));
  const title = s.broken ? 'CRISIS!' : { boom: 'EXPORTS', gamble: 'GAMBLE!', fall: 'CRASH ' + left, crisis: 'CRISIS!', rise: 'PRICES UP' }[s.mode];
  const blink = (s.mode === 'fall' || s.mode === 'gamble') && ST.seed % 4 === 0;
  boardNow(G, { title, down: s.broken || s.mode === 'fall' || s.mode === 'crisis', v, hist: ST.hist, seed: ST.seed, dim: blink, tcol: s.mode === 'gamble' ? '#ffb03a' : null });
  // the same news in words, small, for phones
  const [say, col] = s.broken ? ['CRISIS for good: hit it!', '#ffe27a'] : STATUS[s.mode];
  const line = say + (s.mode === 'fall' && !s.broken ? left : '');
  if (ST.statusText !== line) { ST.statusText = line; ST.status.setText(line).setColor(col); }
}

// ---------- Boom and Crisis ----------

function enter(G, s) {
  const key = s.broken ? 'broken' : s.mode + s.c;
  if (key === ST.segKey) return;
  ST.segKey = key;
  const armored = !isDown(s);
  if (armored !== ST.armored) { if (armored) armorOn(G); else armorOff(G); }
  if (s.broken) return;
  if (s.mode === 'fall') { floatText(G, 240, 84, 'Prices crash!', '#ff8a7a'); sfx.play('alert'); }
  if (s.mode === 'crisis') { ST.leafIn = 700; ST.wallIn = 1500; ST.shotIn = 900; }
  if (s.mode === 'boom') { ST.shotIn = 2200; if (!ST.fake) planSoldiers(G, s); }
  if (s.mode === 'gamble') startGamble(G, s);
}

function armorOff(G) {
  ST.armored = false;
  ST.gen.setTexture('anim_gen_general0');
  const t = torso();
  burst(G, t.x, t.y, 0xc4ccd8, 18, 40);
  burst(G, t.x, t.y - 20, 0x8e98a8, 10, 30);
  sfx.play('boom');
  G.cameras.main.shake(220, 0.006);
  floatText(G, 240, 100, 'ARMOR OFF: FIRE!', '#ffe27a');
}

function armorOn(G) {
  ST.armored = true;
  ST.gen.setTexture('anim_gen_general1');
  const t = torso();
  burst(G, t.x, t.y, 0x8e98a8, 10, 26);
  sfx.play('bad');
  floatText(G, 240, 100, 'ARMORED', '#c9c4d8', { quick: true });
}

// ---------- its soldiers (Boom) ----------

// The same soldiers march in on every screen: when, from where and to where
// all come from the soldier's number. Hits on a soldier add up over the team.
function planSoldiers(G, s) {
  const n = (ST.phase === 1 ? 3 : 4) + Math.min(3, G.teamSize() - 1);
  for (let k = 0; k < n; k++) ST.plan.push({ id: s.c * 10 + k + 1 + ST.phase * 1000, at: s.start + 400 + k * 1200 });
}

function soldierSpec(id) {
  const q = rnd(id * 7 + 3);
  const left = q() < 0.5, y = AREA.top + 12 + Math.floor(q() * 5) * 14, post = left ? 44 + q() * 100 : 436 - q() * 100;
  return { left, y, post, from: left ? -14 : W + 14 };
}

const soldierHits = (G, id) => (ST.mySh[id] || 0) + G.theirs('sh').reduce((a, o) => a + (+(o && o[id]) || 0), 0);

function addSoldier(G, id, at) {
  const sp = soldierSpec(id);
  const shade = G.add.ellipse(sp.from, sp.y, 16, 5, 0x5a3a2a, 0.35).setDepth(sp.y - 1);
  const img = G.add.image(sp.from, sp.y + 1, 'anim_gen_soldier0').setOrigin(0.5, 1).setDepth(sp.y).setFlipX(!sp.left);
  ST.soldiers.push({ id, ...sp, t0: at, x: sp.from, img, shade, fireIn: 1400 + (id % 4) * 500, warn: 0, flash: 0, dead: false });
}

function killSoldier(G, s) {
  s.dead = true;
  burst(G, s.x, s.y - 12, 0x808e52, 12, 24);
  burst(G, s.x, s.y - 12, 0xffd75e, 6, 16);
  sfx.play('ok');
  floatText(G, s.x, s.y - 34, 'off duty', '#ffe27a', { quick: true });
  s.img.destroy(); s.shade.destroy();
}

function stepSoldiers(G, dt, s, fire) {
  ST.plan = ST.plan.filter(p => {
    if (ST.t < p.at) return true;
    if (soldierHits(G, p.id) < SOLDIER_HP && ST.soldiers.length < 7) addSoldier(G, p.id, p.at);
    return false;
  });
  ST.soldiers = ST.soldiers.filter(o => {
    if (soldierHits(G, o.id) >= SOLDIER_HP) { if (!o.dead) killSoldier(G, o); return false; }
    const walk = Math.abs(o.post - o.from) / 42 * 1000, age = ST.t - o.t0, k = Math.min(1, age / walk);
    o.x = o.from + (o.post - o.from) * k;
    const stepping = k < 1;
    o.img.setPosition(o.x, o.y + 1 - (stepping && Math.floor(age / 160) % 2 ? 1 : 0));
    o.img.setTexture(stepping && Math.floor(age / 160) % 2 ? 'anim_gen_soldier1' : 'anim_gen_soldier0');
    o.shade.setPosition(o.x, o.y);
    o.flash -= dt;
    if (o.warn > 0) {
      o.warn -= dt;
      if (o.warn <= 0 && fire && !G.down) { shoot(G, o.x + (o.left ? 6 : -6), o.y - 22, 92); sfx.play('crack'); }
    } else if (!stepping && fire) {
      o.fireIn -= dt;
      if (o.fireIn <= 0) { o.fireIn = 3400; o.warn = 380; }
    }
    if (o.flash > 0) o.img.setTint(0xffffff); else if (o.warn > 0) o.img.setTint(0xff9a8a); else o.img.clearTint();
    return true;
  });
}

// ---------- its fire and the dangerous streets (Crisis) ----------

function shoot(G, x, y, speed, to) {
  const h = to || { x: G.hero.x, y: G.hero.y - 10 }, dx = h.x - x, dy = h.y - y, d = Math.hypot(dx, dy) || 1;
  ST.shots.push({ x, y, vx: dx / d * speed, vy: dy / d * speed, life: 5000, img: G.add.image(x, y, 'anim_gen_shot').setDepth(400) });
}

// an aimed shot: a red line from its glove first, then the round
function aim(G, delay, off = 0) {
  const g = G.add.graphics().setDepth(150);
  ST.aims.push({ warn: 520 + delay, tx: G.hero.x + off, ty: G.hero.y - 10, g });
  if (!delay) sfx.play('alert');
}

function leaflets(G, n, spots) {
  const h = G.hero;
  for (let i = 0; i < n; i++) {
    const p = spots ? spots[i] : i === 0 ? { x: h.x, y: h.y } : { x: 30 + Math.random() * 420, y: AREA.top + 6 + Math.random() * (AREA.bottom - AREA.top - 6) };
    const g = G.add.graphics().setDepth(3);
    const img = G.add.image(p.x, p.y - 70, 'anim_gen_leaflet').setDepth(400).setVisible(false);
    ST.leaves.push({ tx: p.x, ty: p.y, warn: 1000 + i * 160, g, img });
  }
  sfx.play('whoosh');
}

function staticWall(G, at) {
  const h = G.hero;
  let p = at;
  for (let k = 0; !p && k < 10; k++) {
    const q = { x: 70 + Math.random() * 340, y: AREA.top + 14 + Math.random() * (AREA.bottom - AREA.top - 18) };
    if (Math.abs(q.x - h.x) > 46 || Math.abs(q.y - h.y) > 22) p = q;
  }
  if (!p) return;
  const img = G.add.image(p.x, p.y, 'anim_gen_static').setOrigin(0.5, 0.9).setDepth(p.y).setAlpha(0.3);
  ST.walls.push({ x: p.x, y: p.y, warn: 900, live: 3600, img });
  sfx.play('crack');
}

function attacks(G, dt, s) {
  if (s.mode === 'gamble') return;
  const R = RATE[ST.phase], hot = isDown(s);
  ST.shotIn -= dt;
  if (ST.shotIn <= 0) { ST.shotIn = hot ? R.burst : R.shot; aim(G, 0); if (hot) aim(G, 280, (Math.random() < 0.5 ? -1 : 1) * 30); }
  if (!hot) return;
  ST.leafIn -= dt;
  if (ST.leafIn <= 0) { ST.leafIn = s.broken ? R.leaf * 0.9 : R.leaf; leaflets(G, 3); }
  ST.wallIn -= dt;
  if (ST.wallIn <= 0) { ST.wallIn = R.wall; staticWall(G); }
}

function stepFire(G, dt, hurts = true) {
  const h = G.hero, hx = h.x, hy = h.y - 10;
  ST.aims = ST.aims.filter(a => {
    a.warn -= dt;
    a.g.clear();
    const m = muzzle();
    if (a.warn > 0) {
      if (a.warn < 520) a.g.lineStyle(1, 0xff5a3a, Math.floor(a.warn / 80) % 2 ? 0.45 : 0.95).lineBetween(m.x, m.y, a.tx, a.ty);
      return true;
    }
    a.g.destroy();
    shoot(G, m.x, m.y, 130, { x: a.tx, y: a.ty });
    sfx.play('crack');
    return false;
  });
  ST.shots = ST.shots.filter(b => {
    b.x += b.vx * dt / 1000; b.y += b.vy * dt / 1000; b.life -= dt;
    b.img.setPosition(b.x, b.y);
    if (hurts && Math.hypot(b.x - hx, b.y - hy) < 9) { burst(G, b.x, b.y, 0xff8a2a, 6, 12); G.hurt(); b.img.destroy(); return false; }
    if (b.life <= 0 || b.y > H + 10 || b.x < -10 || b.x > W + 10) { b.img.destroy(); return false; }
    return true;
  });
  ST.leaves = ST.leaves.filter(l => {
    l.warn -= dt;
    const f = Math.floor(l.warn / 90) % 2;
    l.g.clear().fillStyle(0x5a3a2a, 0.22).fillEllipse(l.tx, l.ty, 30, 11).lineStyle(1.5, 0xe8402a, f ? 0.55 : 0.95).strokeEllipse(l.tx, l.ty, 30, 11);
    if (l.warn < 600) {
      const k = Math.max(0, l.warn) / 600;
      l.img.setVisible(true).setPosition(l.tx + Math.sin(l.warn / 70) * 5, l.ty - 6 - 70 * k).setAngle(Math.sin(l.warn / 90) * 30);
    }
    if (l.warn > 0) return true;
    burst(G, l.tx, l.ty - 4, 0xf4ecdc, 8, 16);
    if (hurts && ((h.x - l.tx) / 16) ** 2 + ((h.y - l.ty) / 8) ** 2 < 1) G.hurt();
    l.g.destroy(); l.img.destroy();
    return false;
  });
  ST.walls = ST.walls.filter(w => {
    if (w.warn > 0) { w.warn -= dt; w.img.setAlpha(Math.floor(w.warn / 100) % 2 ? 0.2 : 0.5); return true; }
    w.live -= dt;
    w.img.setAlpha(w.live < 600 && Math.floor(w.live / 80) % 2 ? 0.4 : 1).setFlipX(Math.floor(G.clock / 70) % 2 === 0);
    // the static blocks the lane: it stings and shoves you back, but a dash goes through
    if (hurts && !G.down && G.dashFor <= 0 && Math.abs(h.x - w.x) < 33 && Math.abs(h.y - w.y) < 8) {
      G.hurt();
      h.y = Phaser.Math.Clamp(w.y + (h.y < w.y ? -9 : 9), AREA.top, AREA.bottom);
      G.target = null;
    }
    if (w.live > 0) return true;
    w.img.destroy();
    return false;
  });
}

// ---------- the Gamble (phase 3) ----------

// It hauls the pendulum far back, then lets go: one sweep crosses the whole
// plaza from left to right. A dash through it dodges it. If no hero is caught,
// the gamble has failed and the General stays in Crisis until it is beaten.
// Each hero's computer says whether its own hero was caught (shared as "g").
function startGamble(G, s) {
  ST.gam = { n: s.c, r: 0, x: -30, hit: false, decided: false, over: false };
  floatText(G, 240, 84, 'THE GAMBLE! Get ready to dash', '#ff8a7a');
  sfx.play('alert');
  G.cameras.main.shake(300, 0.004);
}

function stepGamble(G, dt, s) {
  const g = ST.gam, w = ST.wave.clear();
  if (!g || g.over) return;
  g.r = s.mode === 'gamble' ? s.r : g.r + dt;
  const h = G.hero, top = AREA.top - 30, ht = AREA.bottom - top + 14;
  if (g.r < WIND) {
    // the warning: the whole plaza is in the way, from the left edge across
    const on = Math.floor(g.r / 150) % 2;
    w.fillStyle(0xe8402a, on ? 0.35 : 0.15).fillRect(0, top, 14, ht);
    for (let y = AREA.top + 4; y < AREA.bottom; y += 26) for (let x = 30 + (g.r / 12) % 40; x < W; x += 40) {
      w.fillStyle(0xe8402a, 0.22 + 0.1 * on).fillTriangle(x, y - 5, x + 7, y, x, y + 5);
    }
  } else {
    g.x = -20 + (g.r - WIND) / 1000 * WAVE_V;
    if (g.x < W + 40) {
      // a wall of the General's colours rolling across, with a bright front
      w.fillStyle(0xc8262c, 0.22).fillRect(g.x - 70, top, 61, ht);
      w.fillStyle(0xc8262c, 0.12).fillRect(g.x - 130, top, 60, ht);
      const cols = [0xc8262c, 0xf4ecd8, 0xe0a838];
      for (let y = top, i = 0; y < top + ht; y += 6, i++) w.fillStyle(cols[(i + Math.floor(g.r / 90)) % 3], 0.95).fillRect(g.x - 9, y, 18, 6);
      w.fillStyle(0xfff0c0, 1).fillRect(g.x + 9, top, 2, ht);
      w.fillStyle(0x24122a, 1).fillRect(g.x - 11, top, 2, ht);
      if (Math.random() < 0.5) burst(G, g.x, AREA.top + Math.random() * (AREA.bottom - AREA.top), 0xf4ecd8, 2, 14);
      if (!ST.fake && !g.hit && !G.down && G.dashFor <= 0 && Math.abs(h.x - g.x) < 12) {
        g.hit = true;
        ST.gHits.push(g.n);
        G.hurt();
        floatText(G, h.x, h.y - 40, 'caught by the gamble', '#ff8a7a', { quick: true });
      }
    }
  }
  if (g.r >= WIND && !g.snapped) { g.snapped = true; sfx.play('whoosh'); sfx.play('boom'); G.cameras.main.shake(500, 0.009); }
  if (ST.fake || g.decided || (s.mode === 'gamble' && s.r < s.len - 150)) return;
  // decide: everyone's word is in by now
  g.decided = true; g.over = true; w.clear();
  const caught = g.hit || G.theirs('g').some(list => Array.isArray(list) && list.includes(g.n));
  if (!caught) {
    ST.broken = true;
    sfx.play('boom');
    G.cameras.main.flash(300, 255, 230, 190);
    G.cameras.main.shake(500, 0.01);
    floatText(G, 240, 84, 'The gamble failed! Its credibility is broken', '#ffe27a');
  } else floatText(G, 240, 84, 'Someone was caught. The gamble holds, for now', '#ff8a7a');
}

// ---------- phase setup ----------

function clearPhase(G) {
  ST.soldiers.forEach(o => { o.img.destroy(); o.shade.destroy(); }); ST.soldiers = [];
  ST.shots.forEach(b => b.img.destroy()); ST.shots = [];
  ST.aims.forEach(a => a.g.destroy()); ST.aims = [];
  ST.leaves.forEach(l => { l.g.destroy(); l.img.destroy(); }); ST.leaves = [];
  ST.walls.forEach(w => w.img.destroy()); ST.walls = [];
  ST.plan = [];
  ST.gam = null;
  ST.wave.clear();
}

function startPhase(G, n) {
  ST.phase = n;
  ST.t = 0; ST.segKey = null; ST.broken = false; ST.fake = null;
  ST.shotIn = 2200; ST.leafIn = 700; ST.wallIn = 1500; ST.tickIn = 0;
  ST.hold = 0; ST.pose = null; ST.hist = [];
  ST.mySh = {}; G.mine('sh', ST.mySh);
  ST.gHits = []; G.mine('g', ST.gHits);
  ST.armored = true; ST.gen.setTexture('anim_gen_general1');
  ST.cA = 0; ST.crisis.setAlpha(0).setVisible(false);
  stepBoard(G, 0, now(), true);
}

function stepStreet(G, dt, s) {
  const want = isDown(s) ? 1 : s.mode === 'fall' ? 0.3 * s.k : 0;
  ST.cA += (want - ST.cA) * Math.min(1, dt / 500);
  ST.crisis.setVisible(ST.cA > 0.02).setAlpha(ST.cA);
}

// One step of everything. fire false: nothing shoots at the hero (the demos).
function step(G, dt, s, fire) {
  enter(G, s);
  stepSwing(G, dt, s);
  stepBoard(G, dt, s);
  stepStreet(G, dt, s);
  stepSoldiers(G, dt, s, fire && s.mode !== 'gamble');
  if (fire) attacks(G, dt, s);
  stepFire(G, dt, fire);
  stepGamble(G, dt, s);
}

// ---------- the exported fight ----------

export const general = {
  name: 'The Iron General',
  phases: 3,
  home: { x: 240, y: 224 },
  area: AREA,
  bossAt: { x: 240, y: 120 },
  boss: null,
  winTitle: 'BACK TO THE BARRACKS',
  recap: 'Latin American economies kept concentrating on exports, which left them vulnerable to swings in the world economy, and export prices for coffee, bananas and sugar rose and fell sharply. Growth under conservative regimes alternated with economic crisis and attempts at reform: a political pendulum. Military officers came to see themselves as the true representatives of the nation and took over governments. In Argentina, defeat in the Falklands war cost the military its credibility, and by the mid-1980s soldiers across South America were returning government to civilians.',
  lost: 'The General holds the plaza. Watch the board: when prices crash, the Crisis comes next.',
  wonLine: time => `The plaza is free: ${time}`,

  paint(G) {
    const A = G.A;
    A.image(A.bake('gen_plaza', W, H, paintPlaza));
    const crisis = A.image(A.bake('gen_crisis', W, H, paintCrisis)).setVisible(false);
    for (const s of [0, 1]) A.bake('gen_soldier' + s, SOLDIER_W, SOLDIER_H, paintSoldier(s), { outline: true });
    A.bake('gen_general1', GEN_W, GEN_H, paintGeneral(true), { outline: true });
    A.bake('gen_general0', GEN_W, GEN_H, paintGeneral(false), { outline: true });
    A.bake('gen_leaflet', 12, 10, paintLeaflet, { outline: true });
    A.bake('gen_static', 70, 30, paintStatic);
    A.bake('gen_shot', 8, 8, paintShot, { outline: true });
    A.bake('gen_foot', 34, 14, paintFoot);
    for (const k of [0, 1, 2, 3]) A.bake('gen_civ' + k, CIV_W, CIV_H, paintCivilian(k), { outline: true });
    // the board is its own canvas, repainted as the prices tick
    if (G.textures.exists('gen_boardlive')) G.textures.remove('gen_boardlive');
    const btex = G.textures.createCanvas('gen_boardlive', BOARD.w, BOARD.h);
    G.events.once('shutdown', () => { if (G.textures.exists('gen_boardlive')) G.textures.remove('gen_boardlive'); });
    const shade = G.add.ellipse(PIVOT.x, 177, 58, 9, 0x5a3a2a, 0.3).setDepth(2);
    // the rod hangs from the hub at the board's lower edge; the board sits in front
    const rod = G.add.image(PIVOT.x, PIVOT.y, A.bake('gen_rod', 5, ROD, paintRod, { outline: true })).setOrigin(0.5, 0).setDepth(7);
    const gen = G.add.image(PIVOT.x, PIVOT.y + ROD, 'anim_gen_general1').setOrigin(0.5, SEAT / GEN_H).setDepth(11);
    const board = G.add.image(BOARD.x, BOARD.y, 'gen_boardlive').setOrigin(0).setDepth(12);
    const wave = G.add.graphics().setDepth(300);
    const status = txt(G, 8, 24, '', { size: 12, color: '#c9c4d8' }).setDepth(421).setStroke('#120a18', 3);
    this.boss = gen;
    this.view = { crisis, board, btex, bctx: btex.getContext(), rod, gen, shade, wave, status };
    ST = { ...this.view, phase: 1, t: 0, th: 0, amp: 0.2, ph: 0, hold: 0, pose: null, hist: [], seed: 0, tickIn: 0,
      soldiers: [], shots: [], aims: [], leaves: [], walls: [], plan: [], gam: null, mySh: {}, gHits: [], armored: true, cA: 0, gone: false };
    place();
  },

  start(G) {
    ST = { ...ST, ...this.view, phase: 1, clang: 0, gone: false };
    // the heroes stand on hot paving, each with a short midday shadow
    const hull = G.hero.list[G.hero.list.length - 1];
    hull.setTexture('anim_gen_foot').setScale(1);
    startPhase(G, G.phase);
  },

  nextPhase(G) {
    clearPhase(G);
    startPhase(G, G.phase);
  },

  // Each phase shows its trick, quickly, then hands over.
  demo(G, done) {
    const n = G.phase;
    let t = 0;
    const at = (ms, fn) => { if (t >= ms && t - 30 < ms) fn(); };
    const say = (ms, line, col) => at(ms, () => floatText(G, 240, 84, line, col));
    const length = { 1: 7400, 2: 5200, 3: 7600 }[n];
    const seg = (mode, r, len, c = 0) => ({ mode, r, len, k: Math.min(1, r / len), c, start: 0 });
    const hero = G.hero;
    const ticking = G.time.addEvent({ delay: 30, loop: true, callback: () => {
      t += 30;
      ST.t += 30;
      if (n === 1) {   // a boom with a soldier, the crash, then the Crisis
        ST.fake = t < 2400 ? seg('boom', t, 2400) : t < 4400 ? seg('fall', (t - 2400) * 2, 4000) : seg('crisis', t - 4400, 3000);
        at(60, () => addSoldier(G, -1, ST.t));
        say(200, 'BOOM: prices climb. It wears armor', '#c9c4d8');
        say(2420, 'Prices crash on the board...', '#ff8a7a');
        at(4430, () => { leaflets(G, 2, [{ x: 120, y: 200 }, { x: 360, y: 230 }]); staticWall(G, { x: 330, y: 190 }); });
        say(4900, '...4 seconds later: CRISIS. Hit it now!', '#ffe27a');
      } else if (n === 2) {   // the same, faster
        ST.fake = t < 1500 ? seg('boom', t, 1500) : t < 3000 ? seg('fall', (t - 1500) * 2.7, 4000) : seg('crisis', t - 3000, 2200);
        say(200, 'Prices move faster now', '#ff8a7a');
        say(3100, 'Shorter swings, rougher streets', '#ffe27a');
        at(3200, () => leaflets(G, 2, [{ x: 150, y: 190 }, { x: 330, y: 214 }]));
      } else {   // the Gamble: wind up, sweep, a hero dashes through it
        ST.fake = seg('gamble', Math.min(t * 1.1, 5600), 5800, 99);
        say(200, 'THE GAMBLE: one sweep across the plaza', '#ff8a7a');
        say(2700, 'Dash through it!', '#ffe27a');
        const g = ST.gam;
        if (g && g.x > hero.x - 70 && g.x < hero.x && !ST.demoDash) { ST.demoDash = 170; burst(G, hero.x, hero.y + 8, 0xd8fbf4, 6, 14); sfx.play('whoosh'); }
        if (ST.demoDash > 0) { ST.demoDash -= 30; hero.x -= 390 * 0.03; }
        say(4900, 'If every hero dodges, it stays in CRISIS', '#ffe27a');
      }
      step(G, 30, ST.fake, false);
      if (t >= length) {
        ticking.remove();
        ST.demoDash = 0;
        clearPhase(G);
        startPhase(G, n);
        if (n === 3) hero.x = 240;
        done();
      }
    } });
  },

  targets(G) {
    if (ST.gone) return [];
    const list = [{ ...torso(), general: true, open: !ST.armored }];
    ST.soldiers.forEach(o => { if (!o.dead) list.push({ x: o.x, y: o.y - 13, soldier: o, open: ST.armored }); });
    return list;
  },

  hit(G, t) {
    if (ST.gone) return;
    if (t.soldier) {
      const o = t.soldier;
      if (o.dead) return;
      ST.mySh[o.id] = (ST.mySh[o.id] || 0) + 1;
      burst(G, t.x, t.y, 0xffd75e, 6, 14);
      sfx.play('crack');
      o.flash = 80;
      if (soldierHits(G, o.id) >= SOLDIER_HP) { killSoldier(G, o); ST.soldiers = ST.soldiers.filter(x => x !== o); }
      return;
    }
    if (!t.general) return;
    if (ST.armored) {
      burst(G, t.x + (Math.random() - 0.5) * 24, t.y, 0xc4ccd8, 4, 12);
      sfx.play('crack');
      if (G.clock - ST.clang > 900) { ST.clang = G.clock; floatText(G, t.x, t.y + 24, 'CLANG: wait for the Crisis', '#c9c4d8', { quick: true }); }
      G.damage(HIT_ARMOR);
      return;
    }
    burst(G, t.x, t.y, 0xffd75e, 12, 28);
    burst(G, t.x, t.y, 0xe0a838, 4, 18);
    sfx.play('crack');
    floatText(G, t.x, t.y + 22, '-' + HIT_CRISIS, '#ffd75e');
    G.damage(HIT_CRISIS);
  },

  update(G, dt) {
    ST.t += dt;
    step(G, dt, now(), true);
  },

  // Its medals fall off, it climbs down and marches out. The shops open again
  // and the people come back to the plaza.
  finale(G, done) {
    clearPhase(G);
    ST.gone = true;
    ST.status.setText('');
    ST.hist = Array.from({ length: 15 }, (_, k) => 0.2 + k * 0.03);
    boardNow(G, { title: 'BARRACKS', down: false, v: 0.6, hist: ST.hist });
    sfx.play('boom');
    G.cameras.main.shake(600, 0.008);
    ST.gen.setTexture('anim_gen_general0');
    const b = bobAt(ST.th);
    for (let i = 0; i < 14; i++) G.time.delayedCall(i * 90, () => {
      const m = G.add.circle(b.x - 16 + Math.random() * 30, b.y - 20 + Math.random() * 14, 2, i % 3 ? 0xe0a838 : 0xb8c0cc).setStrokeStyle(1, 0x24122a).setDepth(13);
      G.tweens.add({ targets: m, y: 176 + Math.random() * 10, x: m.x + (Math.random() - 0.5) * 30, duration: 700, ease: 'Bounce.easeOut', onComplete: () => G.tweens.add({ targets: m, alpha: 0, duration: 1400, delay: 600, onComplete: () => m.destroy() }) });
    });
    G.tweens.add({ targets: [ST.gen, ST.rod], rotation: 0, duration: 700 });
    G.tweens.add({ targets: ST.shade, x: PIVOT.x, duration: 700 });
    G.time.delayedCall(1300, () => {
      ST.rod.setRotation(0);
      G.tweens.add({ targets: ST.gen, y: 196, duration: 500, ease: 'Bounce.easeOut' });
      G.tweens.add({ targets: ST.shade, y: 200, duration: 500 });
      G.time.delayedCall(700, () => {
        sfx.play('whoosh');
        G.tweens.add({ targets: [ST.gen, ST.shade], x: W + 60, duration: 2400, ease: 'Sine.easeIn' });
        G.tweens.add({ targets: ST.gen, y: 192, duration: 160, yoyo: true, repeat: 7 });
      });
    });
    G.tweens.add({ targets: ST.crisis, alpha: 0, duration: 2400, delay: 800 });
    [[-10, 186, 120], [-10, 214, 170], [-10, 238, 90], [W + 10, 192, 330], [W + 10, 226, 380], [W + 10, 244, 300]].forEach(([x, y, to], i) => {
      const c = G.add.image(x, y, 'anim_gen_civ' + (i % 4)).setOrigin(0.5, 1).setDepth(y).setFlipX(x > 240);
      G.tweens.add({ targets: c, x: to, duration: 2200, delay: 1600 + i * 180, ease: 'Sine.easeOut' });
    });
    G.time.delayedCall(4400, done);
  }
};

// For the watch page's bots.
export const GEN = {
  AREA, WIND, SOLDIER_HP, HIT_CRISIS, HIT_ARMOR,
  now: () => now(), isDown: s => isDown(s), torso: () => torso(), soldierHits: (G, id) => soldierHits(G, id)
};

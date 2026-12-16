// Chapter 19's boss, the Iron Caudillo. A made-up strongman on an iron horse:
// he stands for the caudillos, the army commanders who took power by force
// after independence, not for any real person. One rule runs the fight, the
// Fork in the Republic: twice the team picks the road the country takes, on
// two floor plates, and the road rebuilds the rest of the fight.
//  1 The strongman: he tears up a constitution and rules the plaza. Torn
//    constitutions fall (red rings first), peso sprays come at you, coffee
//    beans fan out, and a cavalry charge runs down a red lane. After a charge
//    his horse skids and the gold sash opens for 3 seconds: hit it.
//  2 Fork 1, Centralist or Federalist. Centralist: no helpers, but heavy
//    armor (two sash hits in a row crack it) and a charge there and back.
//    Federalist: he is weaker, but three regional caudillos hold the corners
//    and shoot. Each one knocked down makes him reel with his sash open.
//  3 Fork 2, Export boom or Local trade. Export: a rail line lights up, a cart
//    ride through him hits hard, but the port's price board counts down and at
//    zero the rails go dead for 8 seconds while he fires a big volley. Local:
//    workshops are cover that blocks pesos and slowly heals you, and every hit
//    counts a little, but charges flatten them for a while.
//    At the end he leaps down and races along the palace for the door, sash
//    open. Centralist: the plaza crowd rises and his armor cracks wide open.
//    Federalist: the caudillos you knocked down turn on him. Export: the last
//    price crash hits him too.
// The vote: plates stay open 5 seconds and the plate with more heroes wins
// (a tie goes to the plate stood on first). Every hero on one plate for 2
// seconds locks it at once, so a solo player picks in 2 seconds. If nobody
// stands on one, the Caudillo picks for you (Centralist, Export boom).
// History (Stearns ch19, line numbers of chapter19-text.txt): caudillos with
// personally loyal armies who "sometimes seized the national government",
// and the army that "made and unmade governments", lines 776-782; centralists
// and federalists, lines 795-798 and 813-833; constitutions "overturned with
// a change in government", lines 868-872; open ports helped the port cities and
// big landowners but damaged local industries, lines 976-981; railroads to the
// ports and dependence on exports, lines 1008-1013; regional caudillos with
// gauchos, Rosas's federalism, and the jealous caudillos and liberal exiles
// who drove him from power in 1852, lines 1289-1309; export specialties and
// prices "determined by conditions outside the region", lines 2221-2228;
// Diaz's strong centralized government, foreign-financed railroads, lines
// 2262-2265, and repression planting the seeds of revolution, lines 1267-1272;
// the 1910 uprising, lines 2976-2980.
// Design: docs/boss-designs/ch19.md (branch boss-designs).
// 1 to 4 players (src/fight/team.js): every computer runs its own Caudillo. The
// team shares the boss's health, each fork's pick (the first one shared wins,
// and two at once go to the lowest seat), and hits on the corner caudillos.
//
// The place: a dusty plaza before an old single-storey presidential palace at
// golden afternoon. A customhouse and the port are on the left, ranch country
// on the right, and a railroad between them runs from the ranches to the port.

import { W, H } from '../../config.js';
import { rect, poly, oval, blob, curve, stroke, rnd, wash, cloud, onto, mix } from '../../core/anime.js';
import { burst, floatText, txt } from '../../core/ui.js';
import { sfx } from '../../core/sfx.js';

const SUN = { x: 158, y: 86 };            // low over the sea, between customhouse and palace
const SEA_Y = 92;                          // the sea's horizon
const PAL = { x0: 192, x1: 376, base: 128, door: 284 };
const RAIL_Y = 140;                        // the railroad across the back of the plaza
const FLOOR = { top: 152, bottom: 248 };

// The light: warm and low from the left. Shade is a cool dusty mauve.
const GOLD = '#ffd27a', RIM = '#ffe6a8', SHADE = '#6a4a58', INKY = '#2a1a24';
const IRON = { base: '#3c3848', dark: '#262230', deep: '#18141e', light: '#5e5870', rim: '#ffbe70' };
const COAT = { base: '#2e6a48', dark: '#1c4632', light: '#4a8e62', rim: '#c8d880' };
const SASH = { base: '#e8b030', dark: '#a8701c', light: '#ffe48a', hi: '#fff8d0' };

// ---------------------------------------------------------------- the plaza

// A long thin evening cloud, lit gold from underneath.
function streak(c, x, y, len, th, seed) {
  const r = rnd(seed);
  for (let i = 0; i < 6; i++) {
    const k = i / 5, cx = x + (k - 0.5) * len * 0.9 + (r() - 0.5) * 8, rx = len * (0.18 + r() * 0.12), ry = th * (0.6 + r() * 0.5);
    oval(c, '#b97466', cx, y - 1, rx, ry);
    oval(c, '#e2986c', cx, y + 0.5, rx * 0.95, ry * 0.7);
    oval(c, '#ffd08a', cx - 2, y + ry * 0.55, rx * 0.8, Math.max(1, ry * 0.3));
  }
}

// A soft cast shadow, drawn as a long sheared shape away from the low sun.
function castShadow(c, x0, x1, y, len, alpha = 0.32, slope = 0.22) {
  c.globalAlpha = alpha;
  poly(c, SHADE, [[x0, y], [x1, y], [x1 + len, y + len * slope], [x0 + len * 0.9, y + len * slope]]);
  c.globalAlpha = 1;
}

// A long shadow thrown straight away from the low sun, so the shadows on the
// plaza fan out toward you the way they do at the end of the day.
function ray(c, x, y, len, w = 3, alpha = 0.3) {
  const dx = x - SUN.x, dy = y - SUN.y, d = Math.hypot(dx, dy), ux = dx / d, uy = dy / d, px = -uy, py = ux;
  c.globalAlpha = alpha;
  poly(c, SHADE, [[x + px * w / 2, y + py * w / 2], [x - px * w / 2, y - py * w / 2], [x + ux * len - px * w * 0.8, y + uy * len - py * w * 0.8], [x + ux * len + px * w * 0.8, y + uy * len + py * w * 0.8]]);
  c.globalAlpha = 1;
}

function paintSky(c) {
  wash(c, ['#8a5266', '#b46a62', '#d88a62', '#eeac6a', '#f8cc84', '#fde4a6'], 0, SEA_Y + 2);
  // haze glow round the low sun
  for (let i = 16; i >= 1; i--) { c.globalAlpha = 0.045; oval(c, '#fff0b8', SUN.x, SUN.y, 10 + i * 13, 8 + i * 7); }
  c.globalAlpha = 1;
  // long evening clouds, lit from underneath
  streak(c, 300, 18, 150, 4, 3); streak(c, 70, 30, 110, 3, 5); streak(c, 420, 40, 120, 3, 7);
  streak(c, 210, 52, 90, 2, 9); streak(c, 30, 60, 70, 2, 11);
  // the sun itself, flattened a little by the haze
  oval(c, '#ffe6a0', SUN.x, SUN.y, 13, 12); oval(c, '#fff4cc', SUN.x, SUN.y, 10, 9.5); oval(c, '#fffcee', SUN.x - 1, SUN.y - 1, 6, 6);
  // a thin haze band crossing the sun
  rect(c, '#f4c886', SUN.x - 18, SUN.y + 3, 36, 1); rect(c, '#f4c886', SUN.x - 12, SUN.y - 4, 24, 1);
  // birds heading home
  for (const [x, y] of [[262, 34], [270, 30], [279, 36], [356, 24], [364, 27]]) { stroke(c, '#6a3a44', [[x - 3, y - 1], [x, y + 1], [x + 3, y - 1]], 1); }
}

// Far mountains behind the ranch land, faded by the dust in the air.
function paintFar(c) {
  const ridge = curve([[300, 96], [330, 84], [356, 78], [384, 82], [410, 72], [438, 76], [462, 68], [490, 74]], false, 10);
  poly(c, '#b88a86', [...ridge, [490, 120], [300, 120]]);
  const ridge2 = curve([[330, 98], [372, 88], [404, 90], [436, 84], [470, 88], [490, 86]], false, 10);
  poly(c, '#c89c88', [...ridge2, [490, 120], [330, 120]]);
  // sun on the left faces of the peaks
  onto(c, () => {
    c.globalAlpha = 0.5;
    for (const [px, py] of [[356, 78], [410, 72], [462, 68]]) poly(c, '#dcae92', curve([[px, py], [px - 20, py + 24], [px - 8, py + 26], [px - 2, py + 10]], true, 6));
    c.globalAlpha = 1;
  });
}

function paintSea(c) {
  wash(c, ['#f6d08c', '#e0a470', '#b87866', '#8e5c64'], SEA_Y, 124, 0, PAL.x0 + 10);
  // the sun's path on the water: short bright dashes, wider closer in
  const r = rnd(21);
  for (let y = SEA_Y + 1; y < 128; y += 2) {
    const k = (y - SEA_Y) / 36, spread = 6 + k * 26;
    for (let i = 0; i < 3 + k * 4; i++) rect(c, r() > 0.4 ? '#fff4c8' : '#ffe09a', SUN.x + (r() - 0.5) * spread * 2, y, 2 + r() * (3 + k * 6), 1);
  }
  // small waves
  for (let i = 0; i < 90; i++) { const y = SEA_Y + 3 + r() * 30, x = r() * (PAL.x0 + 10); if (Math.abs(x - SUN.x) > 16) rect(c, r() > 0.5 ? '#9a6262' : '#f0c080', x, y, 3 + r() * 6, 1); }
  // a sailing ship far out, dark against the light
  const sx = 174, sy = SEA_Y + 2;
  poly(c, '#6a4048', [[sx - 12, sy - 3], [sx + 12, sy - 3], [sx + 9, sy + 1], [sx - 9, sy + 1]]);
  for (const [mx, mh] of [[sx - 5, 18], [sx + 3, 22]]) { rect(c, '#5a3440', mx, sy - 3 - mh, 1, mh); poly(c, '#c4907a', [[mx - 5, sy - mh + 1], [mx + 5, sy - mh + 1], [mx + 4, sy - 6], [mx - 4, sy - 6]]); }
}

// A steamship at the pier, backlit by the low sun: a dark hull, a rim of gold,
// and a funnel with smoke drifting off to the right.
function paintSteamer(c) {
  const x = 92, y = 112;   // waterline, left end of the hull
  // smoke first, so the funnel sits in front of it
  cloud(c, x + 60, y - 58, 0.42, ['#8a6670', '#b48a84', '#e8bc96'], 4);
  cloud(c, x + 34, y - 50, 0.3, ['#7a5a66', '#a68082', '#dcb092'], 6);
  // masts and rigging
  for (const [mx, mh] of [[x + 8, 44], [x + 46, 40]]) {
    rect(c, '#3a2430', mx, y - 10 - mh, 2, mh); rect(c, '#3a2430', mx - 8, y - 10 - mh + 8, 18, 1);
    stroke(c, '#5a3a44', [[mx + 1, y - 10 - mh], [mx + 26, y - 10]], 1);
  }
  stroke(c, '#5a3a44', [[x + 9, y - 54], [x - 6, y - 8]], 1);
  // the funnel
  rect(c, '#2a1a22', x + 24, y - 36, 9, 24); rect(c, '#b8312a', x + 24, y - 34, 9, 4); rect(c, '#ffb070', x + 24, y - 36, 1, 24);
  rect(c, '#1a1018', x + 23, y - 37, 11, 2);
  // the deckhouse and the paddle box
  rect(c, '#4a3038', x + 10, y - 16, 36, 7); rect(c, '#ffc27a', x + 10, y - 16, 36, 1);
  for (let k = 0; k < 6; k++) rect(c, '#ffe2a0', x + 13 + k * 6, y - 14, 2, 2);
  oval(c, '#3a2430', x + 30, y - 9, 10, 8); oval(c, '#5a3a42', x + 30, y - 9, 7, 5); for (let k = 0; k < 5; k++) rect(c, '#3a2430', x + 23 + k * 3, y - 14, 1, 9);
  // the hull, long and low
  poly(c, '#2e1c26', [[x - 8, y - 9], [x + 62, y - 9], [x + 56, y + 2], [x - 2, y + 2]]);
  rect(c, '#ffc27a', x - 8, y - 9, 70, 1); rect(c, '#8a2a2a', x - 4, y - 2, 60, 2);
  // its reflection
  c.globalAlpha = 0.35; poly(c, '#3a2430', [[x - 2, y + 3], [x + 56, y + 3], [x + 50, y + 10], [x + 4, y + 10]]); c.globalAlpha = 1;
}

// The customhouse on the left: thick stone, a cornice, warehouse arches open
// on the pier. The port city kept the money from its customs (Stearns 19).
function paintCustomhouse(c) {
  const x0 = -4, x1 = 74, top = 54, mid = 92, base = 132;
  // side wall facing the sun: bright
  poly(c, '#e8b888', [[x1, top + 4], [x1 + 8, top + 8], [x1 + 8, base - 2], [x1, base]]);
  onto(c, () => { for (let y = top + 10; y < base; y += 6) rect(c, '#d8a478', x1, y, 8, 1); rect(c, '#fff0c0', x1, top + 4, 1, base - top); });
  // the front, lit at a glancing angle
  rect(c, '#c49474', x0, top, x1 - x0, base - top);
  wash(c, ['#d2a27c', '#b88468', '#a87460'], top, base, x0, x1);
  onto(c, () => {
    for (let y = top + 3; y < base; y += 5) for (let x = x0 + ((y / 5) % 2) * 6; x < x1; x += 12) rect(c, '#9a6a58', x, y, 1, 5);
    for (let y = top + 3; y < base; y += 5) rect(c, '#a87862', x0, y, x1 - x0, 1);
  });
  // cornice and roof line with a flag
  rect(c, '#e8c494', x0, top - 4, x1 - x0 + 10, 4); rect(c, '#fff0c4', x0, top - 4, x1 - x0 + 10, 1); rect(c, '#7a5050', x0, top, x1 - x0, 2);
  rect(c, '#d8ac84', x0, mid - 3, x1 - x0, 3); rect(c, '#7a5050', x0, mid, x1 - x0, 1);
  rect(c, '#3a2430', 36, top - 26, 1, 22);
  poly(c, '#c8a040', [[37, top - 26], [52, top - 24], [50, top - 19], [37, top - 20]]);
  poly(c, '#2e6a48', [[37, top - 20], [50, top - 19], [52, top - 14], [37, top - 15]]);
  // upper windows with green shutters
  for (const wx of [10, 34, 58]) {
    rect(c, '#3a2230', wx - 5, top + 10, 10, 18); rect(c, '#ffd890', wx - 4, top + 11, 2, 16);
    rect(c, '#3e6a50', wx - 9, top + 10, 4, 18); rect(c, '#3e6a50', wx + 5, top + 10, 4, 18); rect(c, '#6a9a74', wx - 9, top + 10, 1, 18);
    rect(c, '#e0b890', wx - 7, top + 28, 14, 2);
  }
  // ground floor: big warehouse arches, crates and bales inside
  for (const ax of [12, 46]) {
    poly(c, '#2a1820', [[ax - 13, base], [ax - 13, mid + 14], [ax + 13, mid + 14], [ax + 13, base]]);
    oval(c, '#2a1820', ax, mid + 14, 13, 11);
    rect(c, '#5a3a30', ax - 10, base - 12, 9, 12); rect(c, '#7a5038', ax - 10, base - 12, 9, 2);
    oval(c, '#8a6a48', ax + 5, base - 6, 6, 6); oval(c, '#a8845a', ax + 4, base - 8, 3, 2);
    stroke(c, '#e8c490', [[ax - 13, base], [ax - 13, mid + 14]], 1);
    rect(c, '#e8c494', ax - 2, mid + 2, 4, 3);
  }
}

function paintPier(c) {
  const y = 118;
  // pilings and the plank deck from the customhouse to the palace corner
  for (let x = 74; x < PAL.x0 + 4; x += 10) { rect(c, '#3a2228', x, y + 6, 3, 12); rect(c, '#c48a5a', x, y + 6, 1, 12); }
  rect(c, '#8a5a40', 70, y, PAL.x0 - 66, 7); rect(c, '#e8b07a', 70, y, PAL.x0 - 66, 1);
  for (let x = 72; x < PAL.x0 + 4; x += 6) rect(c, '#6a4232', x, y + 1, 1, 6);
  rect(c, '#5a3428', 70, y + 6, PAL.x0 - 66, 2);
}

// A wooden derrick crane on the pier, lifting a bale of hides onto the ship.
function paintCrane(c) {
  const bx = 84, by = 118;
  stroke(c, '#4a2a28', [[bx - 8, by], [bx, by - 40]], 2); stroke(c, '#4a2a28', [[bx + 8, by], [bx, by - 40]], 2);
  stroke(c, '#e8b07a', [[bx - 9, by], [bx - 1, by - 40]], 1);
  stroke(c, '#5a3430', [[bx, by - 36], [bx + 30, by - 52]], 2); stroke(c, '#ffc890', [[bx, by - 37], [bx + 30, by - 53]], 1);
  stroke(c, '#3a2228', [[bx, by - 40], [bx + 30, by - 52]], 1);
  rect(c, '#3a2228', bx + 29, by - 52, 1, 18);
  // the hanging bale: a hide bundle bound with rope
  poly(c, '#8a5a3a', [[bx + 23, by - 34], [bx + 37, by - 34], [bx + 38, by - 24], [bx + 22, by - 24]]);
  rect(c, '#c48a5a', bx + 23, by - 34, 14, 2); rect(c, '#3a2228', bx + 29, by - 34, 1, 10); rect(c, '#3a2228', bx + 22, by - 30, 16, 1);
  rect(c, '#b8724a', bx - 3, by - 14, 6, 6);   // the winch
  oval(c, '#3a2228', bx, by - 11, 2, 2);
}

// Sacks of coffee and bales of hides waiting on the pier for the ships.
function paintCargo(c) {
  const y = 118;
  for (const [x, yy] of [[164, y], [174, y], [169, y - 6], [184, y]]) {
    oval(c, '#b8905c', x, yy - 4, 5, 4.5); oval(c, '#e0bc84', x - 1, yy - 6, 3, 2); rect(c, '#6a4a30', x - 3, yy - 6, 6, 1);
  }
  rect(c, '#7a4a32', 130, y - 9, 14, 9); rect(c, '#b07a4a', 130, y - 9, 14, 2); rect(c, '#3a2228', 136, y - 9, 1, 9);
}

// The presidential palace: old, single storey, a long arcade of round arches
// under a tile roof, a heavy wooden door in the middle and a bell gable with
// the flag. Low light rakes across it from the left.
function paintPalace(c) {
  const { x0, x1, base, door } = PAL, top = 72, arc = 94;
  const WALL = '#dca878', WALL_L = '#f2c890', WALL_D = '#ae7a60';
  // the back wall and its parapet with small urns
  wash(c, [WALL_L, WALL, WALL_D], top, base, x0, x1);
  onto(c, () => { for (let x = x0; x < x1; x += 3) if (x % 7 === 0) rect(c, '#d2a478', x, top + 2, 1, base - top); });
  rect(c, '#f8dca8', x0 - 2, top - 3, x1 - x0 + 4, 3); rect(c, '#fff2c8', x0 - 2, top - 3, x1 - x0 + 4, 1); rect(c, '#9a6a5a', x0 - 2, top, x1 - x0 + 4, 1);
  for (let x = x0 + 8; x < x1; x += 24) { if (Math.abs(x - door) < 34) continue; rect(c, '#e8c090', x - 2, top - 8, 4, 5); oval(c, '#f0cc98', x, top - 9, 3, 2); rect(c, '#fff0c8', x - 2, top - 8, 1, 5); }
  // the bell gable over the door, with a clock and a little bell
  const g = curve([[door - 30, top], [door - 28, top - 10], [door - 18, top - 14], [door - 12, top - 24], [door, top - 30], [door + 12, top - 24], [door + 18, top - 14], [door + 28, top - 10], [door + 30, top]], false, 6);
  poly(c, WALL, [...g, [door + 30, top + 2], [door - 30, top + 2]]);
  onto(c, () => { poly(c, WALL_L, [[door - 30, top + 2], [door - 30, top - 12], [door - 6, top - 30], [door - 2, top - 30], [door - 22, top + 2]]); poly(c, WALL_D, [[door + 10, top - 26], [door + 32, top - 10], [door + 32, top + 2], [door + 16, top + 2]]); });
  stroke(c, '#fff2c8', g.slice(0, Math.ceil(g.length / 2)), 1);
  // a round bell opening with an old bronze bell, and a carved shell above it
  oval(c, '#9a6a5a', door, top - 13, 8, 9); oval(c, '#3a1e2a', door, top - 13, 6.5, 7.5);
  poly(c, '#b8843a', [[door - 4, top - 9], [door - 3, top - 15], [door, top - 17], [door + 3, top - 15], [door + 4, top - 9]]);
  rect(c, '#ffd88a', door - 3, top - 14, 1, 4); rect(c, '#7a4a2a', door - 5, top - 9, 10, 1); oval(c, '#7a4a2a', door, top - 8, 1, 1);
  for (let k = -2; k <= 2; k++) stroke(c, '#c8946a', [[door, top - 22], [door + k * 3, top - 26]], 1);
  // the flagpole and a made-up flag, catching the wind toward the right
  rect(c, '#3a2430', door - 1, top - 56, 2, 26); rect(c, '#ffe0a0', door - 1, top - 56, 1, 26); oval(c, SASH.base, door, top - 57, 2, 2);
  const fl = (y, col) => poly(c, col, [[door + 1, top - 54 + y], [door + 12, top - 56 + y], [door + 24, top - 52 + y], [door + 24, top - 47 + y], [door + 12, top - 51 + y], [door + 1, top - 49 + y]]);
  fl(0, '#2e6a48'); fl(5, '#e8b030'); fl(10, '#2e6a48');
  oval(c, '#b8312a', door + 9, top - 46, 2, 2);
  onto(c, () => rect(c, '#ffffff', door + 1, top - 56, 1, 16));
  // the arcade roof: a band of old terracotta tile
  poly(c, '#9a4a34', [[x0 - 4, arc - 2], [x1 + 4, arc - 2], [x1 + 8, arc + 4], [x0 - 8, arc + 4]]);
  for (let x = x0 - 6; x < x1 + 6; x += 4) { rect(c, '#c8643e', x, arc - 2, 3, 5); rect(c, '#e88a56', x, arc - 2, 1, 5); }
  rect(c, '#5a2a26', x0 - 8, arc + 4, x1 - x0 + 16, 2);
  // the arcade: pillars and dark round arches
  const n = 11, step = (x1 - x0) / n;
  for (let i = 0; i < n; i++) {
    const cx = x0 + step * (i + 0.5);
    if (Math.abs(cx - door) < 14) continue;
    poly(c, '#3a1e2a', [[cx - 6.5, base], [cx - 6.5, arc + 16], [cx + 6.5, arc + 16], [cx + 6.5, base]]);
    oval(c, '#3a1e2a', cx, arc + 16, 6.5, 7);
    poly(c, '#5a3440', [[cx - 4, base], [cx - 4, arc + 20], [cx + 4, arc + 20], [cx + 4, base]]);   // the wall inside
    rect(c, '#e8b880', cx - 2, arc + 22, 4, 8); rect(c, '#3a2230', cx - 1, arc + 23, 2, 6);            // a window glowing inside
    rect(c, '#a86c58', cx - 6, base - 2, 13, 2);
  }
  for (let i = 0; i <= n; i++) {   // pillar faces: lit on the left
    const px = x0 + step * i;
    if (Math.abs(px - door) < 20 && i !== 0 && i !== n) continue;
    rect(c, '#f8d8a0', px - 3, arc + 6, 2, base - arc - 6); rect(c, '#c49070', px - 1, arc + 6, 3, base - arc - 6);
    rect(c, '#fff2c8', px - 4, arc + 6, 8, 2); rect(c, '#b07a62', px - 4, base - 3, 8, 3);
  }
  // the great door: dark wood with iron studs under a carved stone arch
  poly(c, '#d8a478', [[door - 18, base], [door - 18, arc + 6], [door + 18, arc + 6], [door + 18, base]]);
  oval(c, '#d8a478', door, arc + 8, 18, 14);
  onto(c, () => rect(c, '#fff0c4', door - 18, arc - 6, 4, 40));
  poly(c, '#3a2026', [[door - 12, base], [door - 12, arc + 12], [door + 12, arc + 12], [door + 12, base]]);
  oval(c, '#3a2026', door, arc + 12, 12, 10);
  poly(c, '#6a3a28', [[door - 10, base], [door - 10, arc + 14], [door + 10, arc + 14], [door + 10, base]]);
  oval(c, '#6a3a28', door, arc + 14, 10, 8);
  rect(c, '#3a2026', door, arc + 6, 1, base - arc - 6);
  for (let y = arc + 14; y < base - 2; y += 5) for (const dx of [-7, -3, 3, 7]) rect(c, '#c8a060', door + dx, y, 1, 1);
  rect(c, '#9a5a38', door - 10, arc + 14, 2, base - arc - 14);
  oval(c, SASH.base, door - 3, arc + 26, 1.5, 1.5); oval(c, SASH.base, door + 3, arc + 26, 1.5, 1.5);
  // a coat of arms over the door
  oval(c, '#c89038', door, arc + 1, 5, 4); oval(c, '#2e6a48', door, arc + 1, 3, 2.5);
  // the steps in front
  for (let k = 0; k < 3; k++) { rect(c, k % 2 ? '#e0b080' : '#f0c890', door - 26 - k * 4, base + k * 3, 52 + k * 8, 3); rect(c, '#9a6a58', door - 26 - k * 4, base + k * 3 + 2, 52 + k * 8, 1); }
  // the light falls off along the palace, away from the sun
  for (let x = x0; x < x1 + 8; x += 2) { c.globalAlpha = 0.2 * (x - x0) / (x1 - x0); rect(c, SHADE, x, top - 3, 2, base - top + 3); }
  c.globalAlpha = 1;
  // the palace's long shadow on the plaza, off to the right
  castShadow(c, x1 - 40, x1, base, 30, 0.22, 0.25);
}

// Two old cannons guarding the steps. The army made and unmade governments.
function paintCannon(c, x, y, face) {
  oval(c, '#3a2430', x, y - 4, 5, 5); oval(c, '#7a5040', x, y - 4, 3.5, 3.5); oval(c, '#3a2430', x, y - 4, 1, 1);
  stroke(c, '#2a2028', [[x, y - 7], [x + face * 14, y - 12]], 4, 3);
  stroke(c, '#7a7080', [[x, y - 9], [x + face * 14, y - 13]], 1);
  oval(c, '#120a10', x + face * 15, y - 12, 1.5, 1.5);
  ray(c, x, y + 1, 16, 8, 0.28);
}

// The ranch country on the right: golden grass hills, fence lines, a ranch
// house far off, cattle grazing and one big shade tree.
function paintRanch(c) {
  const r = rnd(41);
  const far = curve([[PAL.x1 - 10, 108], [400, 98], [430, 100], [456, 94], [490, 98]], false, 10);
  poly(c, '#cfa070', [...far, [490, 150], [PAL.x1 - 10, 150]]);
  const near = curve([[PAL.x1 - 4, 124], [396, 114], [424, 118], [454, 110], [490, 114]], false, 10);
  poly(c, '#d6a85e', [...near, [490, 150], [PAL.x1 - 4, 150]]);
  onto(c, () => {
    for (let i = 0; i < 260; i++) rect(c, r() > 0.5 ? '#e8c070' : '#b88a4e', PAL.x1 + r() * 120, 96 + r() * 56, 2 + r() * 3, 1);
    poly(c, '#f0cc7c', [[PAL.x1, 126], [396, 114], [404, 116], [PAL.x1 + 10, 132]]);
  });
  // a ranch house far off with a red roof
  rect(c, '#f0d8b0', 446, 92, 18, 7); rect(c, '#c49a80', 458, 92, 6, 7); poly(c, '#b8583a', [[444, 92], [455, 87], [466, 92]]); rect(c, '#4a2a2a', 450, 94, 2, 4);
  // fence lines running over the hills
  const fence = (pts, n) => {
    for (let i = 0; i < n; i++) {
      const k = i / (n - 1), x = pts[0][0] + (pts[1][0] - pts[0][0]) * k, y = pts[0][1] + (pts[1][1] - pts[0][1]) * k, hgt = 3 + k * 4;
      rect(c, '#6a4434', x, y - hgt, 1, hgt + 1);
    }
    stroke(c, '#8a5a40', [[pts[0][0], pts[0][1] - 2], [pts[1][0], pts[1][1] - 5]], 1);
  };
  fence([[400, 104], [478, 112]], 9);
  fence([[384, 120], [470, 130]], 8);
  // cattle: little dark shapes, lit on the left
  for (const [x, y, s] of [[414, 108, 1], [426, 110, -1], [440, 107, 1], [462, 104, 1], [398, 123, -1], [452, 124, 1], [470, 120, -1]]) {
    rect(c, '#4a2a26', x - 3, y - 2, 6, 3); rect(c, '#4a2a26', x + s * 3, y - 3, 2, 2);
    rect(c, '#4a2a26', x - 3, y + 1, 1, 2); rect(c, '#4a2a26', x + 2, y + 1, 1, 2);
    rect(c, '#c88a5a', x - 3, y - 2, 2, 1);
  }
  // the shade tree: a big spreading crown of olive leaves, lit on the left
  const tx = 416, ty = 128;
  ray(c, tx + 2, ty, 26, 8, 0.28);
  stroke(c, '#3a2420', [[tx, ty], [tx + 1, ty - 12], [tx - 6, ty - 22]], 5, 2); stroke(c, '#3a2420', [[tx + 1, ty - 10], [tx + 9, ty - 20]], 3, 1);
  rect(c, '#c08a5a', tx - 2, ty - 12, 1, 12);
  const puffs = [[-20, -26, 9], [-10, -34, 10], [4, -36, 10], [16, -30, 9], [22, -22, 7], [-2, -24, 11], [-16, -20, 7], [10, -20, 8]];
  for (const [dx, dy, rr] of puffs) oval(c, '#3e4628', tx + dx, ty + dy + 2, rr + 1, rr * 0.8);
  for (const [dx, dy, rr] of puffs) oval(c, '#56603a', tx + dx, ty + dy, rr, rr * 0.75);
  for (const [dx, dy, rr] of puffs) if (dx < 8) oval(c, '#7e8048', tx + dx - 3, ty + dy - 3, rr * 0.6, rr * 0.4);
  for (const [dx, dy, rr] of puffs) if (dx < -4) oval(c, '#b8a85a', tx + dx - 5, ty + dy - 4, rr * 0.3, rr * 0.22);
  for (let i = 0; i < 50; i++) { const [dx, dy, rr] = puffs[(r() * puffs.length) | 0], a = r() * Math.PI * 2; rect(c, r() > 0.6 ? '#7e8048' : '#3e4628', tx + dx + Math.cos(a) * rr, ty + dy + Math.sin(a) * rr * 0.75, 2, 1); }
}

// The railroad from the ranch land to the port. It runs across the back of
// the plaza and climbs away into the hills on the right, where a little
// train is bringing cattle and hides down to the ships.
function paintRails(c) {
  // the line climbing into the hills, narrowing with distance
  const climb = curve([[398, RAIL_Y], [420, RAIL_Y - 4], [440, RAIL_Y - 14], [458, RAIL_Y - 26], [472, RAIL_Y - 34]], false, 14);
  climb.forEach(([x, y], i) => { const k = 1 - i / (climb.length - 1); if (i % 2 === 0) rect(c, '#5a3a30', x, y - 2 - 2 * k, 1 + k, 4 + 5 * k); });
  stroke(c, '#5a4a50', climb.map(([x, y], i) => [x, y - 2 - 2 * (1 - i / (climb.length - 1))]), 1);
  stroke(c, '#ffe0a0', climb.map(([x, y], i) => [x, y + 1 + 2 * (1 - i / (climb.length - 1))]), 1);
  // the little train up on the hill
  const lx = 464, ly = RAIL_Y - 32;
  cloud(c, lx - 12, ly - 14, 0.26, ['#9a7a7a', '#c8a096', '#f4d0a4'], 13);
  rect(c, '#2a1a22', lx - 6, ly - 6, 10, 5); rect(c, '#2a1a22', lx - 4, ly - 10, 3, 4); rect(c, '#2a1a22', lx + 2, ly - 9, 4, 3);
  rect(c, '#ffc27a', lx - 6, ly - 6, 10, 1); rect(c, '#b8312a', lx - 6, ly - 3, 10, 1);
  for (const dx of [8, 18]) { rect(c, '#5a3a30', lx + dx, ly - 4, 8, 4); rect(c, '#c48a5a', lx + dx, ly - 4, 8, 1); }
  // the main line across the plaza: sleepers, then two shining rails
  for (let x = 58; x < 402; x += 7) { rect(c, '#5a3a30', x, RAIL_Y - 3, 3, 9); rect(c, '#8a5a42', x, RAIL_Y - 3, 1, 9); }
  for (const y of [RAIL_Y - 2, RAIL_Y + 3]) { rect(c, '#4a3a40', 56, y, 344, 2); rect(c, '#ffe0a0', 56, y, 344, 1); }
  // buffers at the pier end
  rect(c, '#7a2a24', 52, RAIL_Y - 5, 5, 10); rect(c, '#c85a3a', 52, RAIL_Y - 5, 2, 10);
  // a goods wagon loaded with coffee sacks, waiting by the pier
  const wx = 92;
  for (const dx of [6, 26]) { oval(c, '#2a1a22', wx + dx, RAIL_Y + 1, 4, 4); oval(c, '#8a7a80', wx + dx, RAIL_Y + 1, 2, 2); }
  rect(c, '#6a3a2a', wx, RAIL_Y - 14, 32, 12); rect(c, '#a8643e', wx, RAIL_Y - 14, 32, 2); rect(c, '#4a2620', wx, RAIL_Y - 4, 32, 2);
  for (let k = 0; k < 4; k++) rect(c, '#4a2620', wx + 4 + k * 8, RAIL_Y - 12, 1, 8);
  for (const [dx, dy] of [[6, 0], [14, 0], [22, 0], [10, -5], [18, -5]]) { oval(c, '#b8905c', wx + dx, RAIL_Y - 17 + dy, 4.5, 3.5); oval(c, '#e0bc84', wx + dx - 1, RAIL_Y - 18 + dy, 2.5, 1.5); }
  ray(c, wx + 30, RAIL_Y + 5, 20, 10, 0.24);
}

// The plaza floor: packed dust, cart ruts, hoof prints, lit warm from the left.
function paintGround(c) {
  const r = rnd(77);
  wash(c, ['#cc9a64', '#d8a86c', '#d09c62', '#be8a58', '#a8764e'], 126, H);
  // a warm pool of light on the left, near the sun
  for (let i = 10; i >= 1; i--) { c.globalAlpha = 0.04; oval(c, '#ffe0a0', 130, 170, 40 + i * 18, 18 + i * 6); }
  c.globalAlpha = 1;
  // the low sun throws a fan of light and shade across the dust
  c.save(); c.beginPath(); c.rect(0, 148, W, H - 148); c.clip();
  const fan = [[-0.2, 0.08, 1], [0.05, 0.06, 0], [0.3, 0.1, 1], [0.62, 0.07, 0], [0.9, 0.09, 1], [1.2, 0.06, 0], [1.5, 0.1, 1], [1.85, 0.07, 0]];
  for (const [a, wdt, lit] of fan) {
    const ang = Math.PI / 2 - 0.95 + a, L = 600;
    c.globalAlpha = lit ? 0.07 : 0.09;
    poly(c, lit ? '#fff0c0' : SHADE, [[SUN.x, SUN.y], [SUN.x + Math.cos(ang - wdt) * L, SUN.y + Math.sin(ang - wdt) * L], [SUN.x + Math.cos(ang + wdt) * L, SUN.y + Math.sin(ang + wdt) * L]]);
  }
  c.globalAlpha = 1; c.restore();
  // dust texture: short horizontal flecks, lighter and darker
  for (let i = 0; i < 1300; i++) {
    const y = 128 + r() * (H - 128), x = r() * W, k = (y - 128) / (H - 128);
    rect(c, r() > 0.5 ? mix('#e6bc80', '#c89664', k) : mix('#b88454', '#94643e', k), x, y, 1 + r() * (2 + k * 4), 1);
  }
  // little stones with a lit top and a shadow to the right
  for (let i = 0; i < 70; i++) { const x = r() * W, y = 150 + r() * 118; rect(c, '#8a6046', x + 1, y + 1, 2, 1); rect(c, '#f0cc90', x, y, 2, 1); }
  // cart ruts sweeping in from the port
  for (const off of [0, 9]) stroke(c, '#a8784e', curve([[-4, 210 + off], [90, 196 + off], [200, 190 + off], [300, 196 + off], [420, 214 + off], [490, 226 + off]]), 2);
  for (const off of [0, 9]) stroke(c, '#e4b67a', curve([[-4, 212 + off], [90, 198 + off], [200, 192 + off], [300, 198 + off], [420, 216 + off], [490, 228 + off]]), 1);
  // hoof prints where his horse has been riding round and round
  for (let i = 0; i < 26; i++) {
    const a = i / 26 * Math.PI * 2, x = 240 + Math.cos(a) * 150 + (r() - 0.5) * 6, y = 200 + Math.sin(a) * 34;
    oval(c, '#a07048', x, y, 2, 1); rect(c, '#e8c088', x - 1, y - 1, 2, 1);
  }
  // dry grass tufts along the plaza's edges
  for (let i = 0; i < 26; i++) {
    const x = r() < 0.5 ? r() * 40 : W - r() * 40, y = 150 + r() * 112;
    for (let k = 0; k < 4; k++) stroke(c, k % 2 ? '#b8944a' : '#e0c070', [[x + k, y], [x + k * 2 - 3, y - 3 - r() * 4]], 1);
  }
  // a dark edge where the plaza meets the rails and the palace steps
  rect(c, '#9a6a4a', 0, 147, W, 1); rect(c, '#e8bc80', 0, 148, W, 1);
}

// Iron lamp posts at the rail edge, each with a long shadow to the right.
function paintLamp(c, x, y) {
  ray(c, x, y, 70, 3, 0.3);
  rect(c, '#2a2028', x - 3, y - 3, 6, 3);
  rect(c, '#2a2028', x - 1, y - 38, 3, 36); rect(c, '#ffc27a', x - 1, y - 38, 1, 36);
  poly(c, '#2a2028', [[x - 5, y - 40], [x + 6, y - 40], [x + 4, y - 50], [x - 3, y - 50]]);
  rect(c, '#ffe6a0', x - 3, y - 48, 6, 7); rect(c, '#fff8e0', x - 2, y - 47, 2, 5);
  poly(c, '#2a2028', [[x - 4, y - 50], [x + 5, y - 50], [x + 0.5, y - 54]]);
}

// Bottom corners: a pile of hide bales and coffee sacks on the port side, a
// broken bit of ranch fence on the other. Small, so the corners stay clear.
function paintCorners(c) {
  castShadow(c, 4, 40, 262, 22, 0.3, 0.12);
  for (const [x, y] of [[8, 262], [24, 262], [16, 254]]) {
    poly(c, '#7a4a32', [[x - 8, y], [x - 8, y - 9], [x + 8, y - 9], [x + 8, y]]);
    rect(c, '#c4844e', x - 8, y - 9, 16, 2); rect(c, '#3a2228', x - 2, y - 9, 1, 9); rect(c, '#e8a870', x - 8, y - 9, 1, 9);
  }
  for (const [x, y] of [[38, 262], [44, 256]]) { oval(c, '#b8905c', x, y - 4, 6, 5); oval(c, '#e8c48a', x - 2, y - 6, 3, 2); rect(c, '#6a4a30', x - 3, y - 7, 6, 1); }
  for (const x of [440, 458, 476]) { castShadow(c, x, x + 3, 262, 22, 0.3, 0.12); rect(c, '#5a3a2c', x, 240, 3, 22); rect(c, '#c48a5a', x, 240, 1, 22); }
  rect(c, '#7a5038', 438, 246, 42, 2); rect(c, '#e0a870', 438, 246, 42, 1);
  stroke(c, '#7a5038', [[438, 254], [462, 252]], 2);
  // a cattle skull on a post, ranch country's mark
  oval(c, '#f4e8d0', 459, 238, 4, 3); rect(c, '#f4e8d0', 457, 238, 4, 5); rect(c, '#5a3a2c', 457, 238, 1, 1); rect(c, '#5a3a2c', 460, 238, 1, 1);
  stroke(c, '#f4e8d0', [[455, 236], [451, 233]], 1); stroke(c, '#f4e8d0', [[463, 236], [467, 233]], 1);
}

export function paintPlaza(c) {
  paintSky(c);
  paintFar(c);
  paintSea(c);
  paintSteamer(c);
  paintRanch(c);
  paintCustomhouse(c);
  paintPier(c);
  paintCrane(c);
  paintCargo(c);
  paintGround(c);
  paintPalace(c);
  paintCannon(c, PAL.door - 34, PAL.base + 8, -1);
  paintCannon(c, PAL.door + 34, PAL.base + 8, 1);
  paintRails(c);
  paintLamp(c, 176, 150); paintLamp(c, 356, 150);
  paintCorners(c);
  // dust in the air: a gold haze over the far half, so the plaza floor reads clearly
  for (let y = 70; y < 140; y++) { c.globalAlpha = 0.14 * Math.sin((y - 70) / 70 * Math.PI) * (y < 105 ? 1 : (140 - y) / 35); rect(c, '#ffd89a', 0, y, W, 1); }
  // the colour grade: the sun's warmth from the left, a cooler dusk to the right and below
  for (let i = 8; i >= 1; i--) { c.globalAlpha = 0.03; oval(c, '#ffd080', SUN.x, SUN.y + 40, 60 + i * 34, 40 + i * 20); }
  for (let i = 1; i <= 8; i++) { c.globalAlpha = 0.03; rect(c, '#4a2a48', W - i * 14, 0, i * 14, H); rect(c, '#4a2a48', 0, H - i * 4, W, i * 4); }
  c.globalAlpha = 1;
}

// ---------------------------------------------------------------- the boss

// The Iron Caudillo on his iron horse, mid-gallop, facing left. A green coat,
// a cocked hat with a plume, a sabre held high, a stack of paper constitutions
// under one arm, and across his chest the gold sash of medals: his weak point.
export const BOSS_W = 140, BOSS_H = 152;
const OY = 42;                              // the picture's local y = 0 sits this far down
export const SASH_AT = { x: 76, y: 24 + OY };   // the sash's middle, in the boss picture

export function paintCaudillo(c) {
  c.save(); c.translate(0, OY);
  const I = IRON;
  // ---- the horse: far legs first, darker
  const leg = (pts, w0, w1, col) => stroke(c, col, pts, w0, w1);
  leg([[56, 70], [62, 82]], 8, 6, I.deep); leg([[62, 82], [56, 92], [48, 96]], 5, 4, I.deep); oval(c, '#0e0a10', 46, 97, 4, 3);
  leg([[92, 70], [96, 86]], 11, 6, I.deep); leg([[96, 86], [92, 98], [94, 106]], 5, 4, I.deep); oval(c, '#0e0a10', 95, 107, 5, 3);
  // the tail streaming back in iron plates
  for (let k = 0; k < 7; k++) poly(c, k % 2 ? I.dark : I.base, [[104 + k * 4, 50 + k * 2.5], [114 + k * 4, 50 + k * 3.5], [112 + k * 4, 58 + k * 3.5], [104 + k * 4, 56 + k * 2.5]]);
  // the barrel, the round rump and the deep chest
  blob(c, I.base, [[42, 60], [50, 48], [66, 44], [90, 44], [106, 48], [112, 60], [106, 74], [86, 78], [62, 78], [48, 74]]);
  oval(c, I.base, 98, 58, 16, 16);
  // the neck, arched, and the head reaching forward
  poly(c, I.base, [[42, 66], [36, 50], [30, 38], [32, 28], [42, 24], [52, 32], [60, 48], [58, 58]]);
  poly(c, I.base, [[34, 24], [26, 26], [16, 34], [6, 44], [6, 50], [14, 54], [24, 48], [34, 42], [40, 34]]);
  // near legs: the front one thrown forward, the hind one driving back
  leg([[50, 68], [40, 80]], 10, 7, I.base); leg([[40, 80], [30, 86], [22, 90]], 6, 4, I.base);
  oval(c, '#16101a', 19, 91, 5, 3.5); rect(c, SASH.base, 14, 93, 9, 1);
  leg([[104, 66], [112, 82]], 13, 8, I.base); leg([[112, 82], [122, 90], [130, 92]], 6, 4, I.base);
  oval(c, '#16101a', 132, 92, 5, 3.5); rect(c, SASH.base, 128, 94, 8, 1);
  // shading: plates and rivets, lit from the left, dark underneath
  onto(c, () => {
    blob(c, I.dark, [[54, 72], [82, 68], [110, 62], [106, 76], [80, 80], [52, 78]]);
    leg([[104, 70], [112, 84]], 5, 3, I.dark);
    poly(c, I.light, [[42, 60], [48, 50], [58, 46], [50, 62], [44, 72]]);
    poly(c, I.light, [[30, 38], [32, 28], [38, 26], [36, 40], [44, 62], [38, 58]]);
    poly(c, I.light, [[6, 46], [16, 34], [26, 27], [30, 28], [16, 42], [8, 50]]);
    leg([[47, 66], [38, 78], [28, 84], [21, 87]], 2, 1, I.light);
    leg([[100, 62], [109, 78], [121, 87], [129, 89]], 2, 1, I.light);
    for (const y of [56, 66]) stroke(c, I.deep, [[50, y], [110, y - 2]], 1);
    for (const x of [64, 84]) stroke(c, I.deep, [[x, 45], [x - 2, 78]], 1);
    stroke(c, I.deep, curve([[86, 46], [92, 58], [90, 74]]), 1);
    for (let y = 50; y < 76; y += 6) for (let x = 52; x < 110; x += 8) rect(c, '#8a8498', x + (y % 12 ? 4 : 0), y, 1, 1);
    // the low sun catching the front edges
    stroke(c, I.rim, [[6, 47], [10, 40], [20, 31], [28, 26], [36, 23]], 1);
    stroke(c, I.rim, [[41, 64], [34, 48], [30, 38]], 1);
    stroke(c, I.rim, [[43, 60], [50, 49], [66, 45], [86, 44]], 1);
    stroke(c, I.rim, [[48, 68], [39, 79], [29, 85], [22, 88]], 1);
  });
  // the chanfron plate, a glowing eye, flared nostrils and a puff of steam
  poly(c, I.dark, [[12, 38], [28, 28], [32, 32], [18, 44]]); rect(c, '#8a8498', 20, 35, 1, 1); rect(c, '#8a8498', 25, 32, 1, 1);
  rect(c, '#ff7a2a', 24, 33, 5, 3); rect(c, '#ffe08a', 25, 33, 2, 2);
  rect(c, '#0e0a10', 8, 48, 3, 2);
  // the bit and reins
  stroke(c, '#7a2a24', [[14, 50], [32, 44], [48, 46], [60, 38]], 1); rect(c, SASH.base, 13, 49, 2, 2);
  // ears and an iron mane of blades along the neck
  poly(c, I.base, [[34, 25], [36, 14], [40, 25]]); poly(c, I.light, [[34, 25], [36, 15], [37, 25]]);
  for (let k = 0; k < 7; k++) poly(c, k % 2 ? I.dark : I.deep, [[40 + k * 3, 24 + k * 4], [49 + k * 3, 22 + k * 4], [45 + k * 3, 30 + k * 4]]);
  // the saddle blanket: red with a gold fringe
  poly(c, '#8a2026', [[60, 42], [94, 42], [96, 60], [62, 62]]);
  poly(c, '#c8383a', [[60, 42], [94, 42], [94, 46], [60, 46]]);
  for (let x = 62; x < 96; x += 3) rect(c, SASH.base, x, 60, 2, 3);
  rect(c, '#e8604a', 60, 42, 1, 20);
  // ---- the rider
  // the far arm, raised high with a curved sabre
  stroke(c, COAT.dark, [[84, 8], [94, -4], [98, -14]], 7, 5);
  oval(c, '#b8a8a0', 99, -16, 3.5, 3.5);
  rect(c, SASH.base, 96, -16, 7, 2);
  stroke(c, '#c8c8d8', curve([[100, -18], [104, -28], [112, -34], [122, -36]], false, 6), 2, 1);
  stroke(c, '#ffffff', curve([[101, -20], [105, -29], [113, -35]], false, 6), 1);
  // coat tails falling over the horse's back
  poly(c, COAT.dark, [[78, 32], [96, 34], [102, 44], [82, 44]]);
  // the leg: white breeches, a tall black boot in a gold stirrup
  poly(c, '#ece4d8', [[64, 34], [80, 36], [76, 48], [64, 52]]);
  poly(c, '#b8aca4', [[72, 42], [80, 36], [76, 48], [70, 50]]);
  poly(c, '#1e1820', [[62, 48], [72, 46], [72, 62], [60, 66], [58, 64]]);
  rect(c, '#5a5060', 63, 49, 1, 14); rect(c, SASH.base, 56, 65, 11, 2);
  // the barrel chest in a green coat with gold buttons
  blob(c, COAT.base, [[62, 6], [74, 0], [86, 6], [90, 18], [86, 36], [74, 38], [62, 36], [58, 20]]);
  onto(c, () => {
    blob(c, COAT.light, [[61, 8], [70, 2], [70, 18], [66, 36], [58, 26]]);
    blob(c, COAT.dark, [[84, 4], [92, 18], [86, 38], [78, 38], [82, 18]]);
    stroke(c, COAT.rim, [[59, 28], [59, 16], [63, 6]], 1);
    for (let k = 0; k < 5; k++) rect(c, SASH.base, 66, 8 + k * 6, 2, 2);
  });
  rect(c, '#1e1820', 60, 33, 30, 4); rect(c, SASH.base, 73, 33, 6, 4); rect(c, SASH.light, 74, 34, 2, 2);   // the belt
  // the gold sash of medals, from shoulder to hip
  poly(c, SASH.dark, [[82, 2], [91, 8], [69, 37], [61, 32]]);
  poly(c, SASH.base, [[83, 3], [89, 7], [68, 35], [62, 32]]);
  poly(c, SASH.light, [[83, 3], [85, 4], [64, 34], [62, 32]]);
  for (const [mx, my, kind] of [[83, 10], [77, 18, 1], [72, 25], [67, 31, 1]]) {
    rect(c, kind ? '#b8312a' : '#2f5fa8', mx - 1, my - 3, 3, 3);
    if (kind) { poly(c, SASH.hi, [[mx, my - 1], [mx + 1.5, my + 2], [mx + 4.5, my + 2], [mx + 2, my + 4], [mx + 3, my + 7], [mx, my + 5], [mx - 3, my + 7], [mx - 2, my + 4], [mx - 4.5, my + 2], [mx - 1.5, my + 2]]); rect(c, '#b8312a', mx - 1, my + 2, 2, 2); }
    else { oval(c, SASH.dark, mx, my + 2, 3.5, 3.5); oval(c, SASH.light, mx, my + 2, 2.5, 2.5); rect(c, SASH.hi, mx - 1, my + 1, 1, 1); }
  }
  // gold epaulettes with fringe
  for (const [ex, ey] of [[62, 5], [86, 5]]) { oval(c, SASH.base, ex, ey, 7, 3); oval(c, SASH.light, ex - 1, ey - 1, 4, 1.5); for (let k = -5; k <= 5; k += 2) rect(c, SASH.dark, ex + k, ey + 2, 1, 4); }
  // the near arm, clamping the stack of constitutions to his side
  stroke(c, COAT.base, [[62, 8], [54, 20], [58, 28]], 8, 6);
  stroke(c, COAT.light, [[59, 8], [52, 19]], 2);
  // the stack: cream sheets with lines of writing, tied round with a red ribbon
  for (let k = 0; k < 6; k++) {
    const y = 16 + k * 3;
    poly(c, k % 2 ? '#e4d6b8' : '#f6eedc', [[36 + k, y], [58, y - 1], [59, y + 3], [37 + k, y + 4]]);
    rect(c, '#a8987a', 39 + k, y + 1, 15, 1);
  }
  poly(c, '#fbf6e8', [[33, 14], [56, 13], [58, 16], [42, 17], [35, 20]]);   // a curled top sheet
  for (let k = 0; k < 4; k++) rect(c, '#6a5a4a', 39 + k * 4, 15, 3, 1);
  rect(c, '#b8312a', 40, 25, 19, 2);
  oval(c, '#b8312a', 44, 26, 2.5, 2.5); oval(c, '#e8604a', 43, 25, 1, 1);   // the wax seal
  oval(c, '#b8a8a0', 58, 28, 3.5, 3);   // his gauntlet
  // the head: an iron face, a great moustache, glowing eyes, a high gold collar
  rect(c, COAT.dark, 68, -4, 13, 6); rect(c, SASH.base, 68, 0, 13, 1);
  oval(c, I.base, 74, -12, 8, 9);
  onto(c, () => { oval(c, I.light, 71, -15, 4, 5); oval(c, I.dark, 79, -10, 4, 7); stroke(c, I.rim, [[66, -8], [67, -16], [71, -20]], 1); });
  poly(c, '#120c14', [[64, -6], [72, -9], [74, -6], [70, -4], [64, -3]]);
  poly(c, '#120c14', [[74, -6], [76, -9], [83, -6], [82, -3], [76, -4]]);
  rect(c, '#ff8a30', 69, -14, 3, 2); rect(c, '#ff8a30', 76, -14, 3, 2); rect(c, '#ffe08a', 70, -14, 1, 1); rect(c, '#ffe08a', 77, -14, 1, 1);
  stroke(c, I.deep, [[68, -17], [72, -16]], 1); stroke(c, I.deep, [[76, -16], [80, -17]], 1);
  // the cocked hat worn side to side, gold trim, a tall red and white plume
  poly(c, '#1a1620', [[54, -18], [62, -27], [74, -30], [86, -27], [94, -18], [84, -20], [74, -19], [64, -20]]);
  stroke(c, SASH.base, [[55, -18], [64, -20], [74, -19], [84, -20], [93, -18]], 1);
  rect(c, '#3a3446', 62, -27, 8, 1);
  oval(c, '#b8312a', 74, -24, 3, 3); oval(c, '#f4f1e8', 74, -24, 1.5, 1.5);
  blob(c, '#f4eee4', [[72, -26], [68, -34], [70, -41], [76, -38], [78, -28]]);
  blob(c, '#c8383a', [[76, -26], [78, -36], [84, -41], [84, -32], [80, -26]]);
  rect(c, '#ffffff', 69, -37, 1, 5);
  c.restore();
}

// The glow that marks the sash as his weak point (drawn on top, additive).
export function paintSashGlow(c) {
  for (let i = 8; i >= 1; i--) { c.globalAlpha = 0.06; oval(c, '#ffe48a', 20, 20, 4 + i * 2, 4 + i * 2); }
  c.globalAlpha = 1;
}

// ---------------------------------------------------------------- props and helpers

// A regional caudillo: a smaller rider on a chestnut horse, red striped
// poncho, flat black hat and a lance with a pennant. He holds a corner of the
// plaza with his own loyal riders (the gauchos, Stearns 19).
export function paintRival(c) {
  const H_ = '#8a4a2a', HD = '#5a2e1e', HL = '#c07a48';
  stroke(c, HD, [[16, 28], [14, 38]], 3); stroke(c, HD, [[32, 28], [36, 38]], 3);
  blob(c, H_, [[10, 22], [18, 18], [32, 18], [38, 24], [34, 30], [14, 30]]);
  poly(c, H_, [[12, 24], [6, 14], [10, 10], [16, 16]]);
  poly(c, H_, [[8, 10], [1, 14], [1, 18], [6, 18], [11, 14]]);
  stroke(c, H_, [[12, 28], [8, 38]], 3); stroke(c, H_, [[30, 28], [32, 38]], 3);
  for (const [x, y] of [[8, 39], [32, 39], [14, 39], [36, 39]]) rect(c, '#1a1018', x - 1, y, 3, 1);
  stroke(c, '#2a1a16', [[38, 22], [42, 30]], 2);   // tail
  onto(c, () => { poly(c, HL, [[10, 22], [18, 18], [22, 18], [14, 26]]); poly(c, HL, [[6, 14], [10, 10], [11, 12], [7, 16]]); blob(c, HD, [[18, 28], [34, 26], [34, 30], [16, 31]]); });
  rect(c, '#120c14', 4, 13, 1, 1);
  // the rider and his poncho
  poly(c, '#e8e0d4', [[20, 18], [24, 18], [24, 24], [20, 24]]);
  poly(c, '#b8312a', [[16, 20], [22, 8], [28, 8], [32, 20], [24, 23]]);
  onto(c, () => { for (const y of [12, 16]) rect(c, '#f4e0b0', 14, y, 20, 1); rect(c, '#e85a44', 16, 8, 4, 16); rect(c, '#7a1a1c', 28, 8, 5, 16); });
  rect(c, '#1e1820', 18, 22, 4, 6);   // boot
  oval(c, '#c88a5e', 25, 5, 3, 3); rect(c, '#2a1a16', 23, 7, 5, 1);
  rect(c, '#1e1820', 19, 1, 12, 2); rect(c, '#1e1820', 22, -2, 6, 3);
  // the lance and pennant
  rect(c, '#6a4a30', 33, -6, 1, 30); rect(c, '#c8c8d0', 33, -9, 1, 3);
  poly(c, '#e8b030', [[34, -6], [42, -4], [34, -2]]);
}

// A paper constitution as it flutters down.
export function paintPaper(c) {
  poly(c, '#f6eedc', [[1, 2], [13, 0], [14, 15], [2, 16]]);
  poly(c, '#d8c8a8', [[10, 12], [14, 15], [9, 16]]);
  for (let k = 0; k < 5; k++) rect(c, '#8a7a64', 3, 3 + k * 2, 8 - (k % 2) * 2, 1);
  oval(c, '#b8312a', 9, 13, 2, 2); rect(c, '#e8604a', 8, 12, 1, 1);
}

// His bullets: a silver peso and a coffee bean.
export function paintPeso(c) {
  oval(c, '#7a7c8a', 5, 5.5, 4.5, 4.5); oval(c, '#c9ccd6', 5, 5, 4.5, 4.5); oval(c, '#9a9ca8', 5, 5, 3, 3); oval(c, '#e4e6ee', 4.5, 4.5, 2, 2); rect(c, '#ffffff', 3, 2, 2, 1);
}
export function paintBean(c) {
  oval(c, '#4a2818', 4, 5.5, 3.5, 4.5); oval(c, '#7a4a2a', 3.5, 5, 3, 4); stroke(c, '#2a160c', [[4, 1.5], [3.5, 5], [4.5, 9]], 1); rect(c, '#b07a4a', 2, 3, 1, 2);
}

// The fork plates: a stone slab in the floor with the road's sign on it.
//  centralist: one big star      federalist: three small stars
//  export: a rail wheel          local: a workshop roof
const ROAD = { central: '#e8b030', federal: '#d8503a', export: '#5a8ac8', local: '#c8743e' };
export const paintPlate = kind => c => {
  const col = ROAD[kind];
  oval(c, '#4a2a30', 24, 14, 23, 9.5); oval(c, mix(col, '#3a2030', 0.45), 24, 13, 22, 9); oval(c, col, 24, 12, 21, 8.5);
  oval(c, '#e8c494', 24, 12, 17, 6.5); oval(c, '#f6dcae', 23, 11, 14, 5); rect(c, '#fff0cc', 12, 8, 12, 1);
  const star = (x, y, sz, cl) => poly(c, cl, [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map(i => { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? sz * 0.45 : sz; return [x + Math.cos(a) * rr, y + Math.sin(a) * rr * 0.8]; }));
  if (kind === 'central') { star(24, 13, 7.5, '#7a3a1c'); star(24, 12, 7.5, SASH.base); star(23, 11, 3, SASH.light); }
  else if (kind === 'federal') for (const x of [14, 24, 34]) { star(x, 13, 4.4, '#6a1a1a'); star(x, 12, 4.4, '#e85a44'); }
  else if (kind === 'export') {
    oval(c, '#2a2a3a', 24, 12, 6.5, 5.2); oval(c, '#a8b0c8', 24, 12, 5, 4); oval(c, '#2a2a3a', 24, 12, 1.6, 1.3);
    for (let k = 0; k < 4; k++) { const a = k * Math.PI / 4; stroke(c, '#2a2a3a', [[24 - Math.cos(a) * 5, 12 - Math.sin(a) * 4], [24 + Math.cos(a) * 5, 12 + Math.sin(a) * 4]], 1); }
    rect(c, '#4a3a40', 10, 17, 28, 1); rect(c, '#4a3a40', 10, 15, 28, 1);
  } else { poly(c, '#9a4a34', [[14, 11], [24, 5], [34, 11]]); rect(c, '#fff0d0', 16, 11, 16, 6); rect(c, '#5a3428', 22, 12, 4, 5); rect(c, '#e88a56', 14, 10, 20, 1); rect(c, '#2f5fa8', 28, 12, 3, 3); }
};

// A rail handcar for the export road: a dash along the line that hits hard.
export function paintCart(c) {
  // iron wheels, a red flatbed, and the pump frame with its see-saw handle
  for (const x of [8, 26]) { oval(c, '#1a1018', x, 18, 4.5, 4.5); oval(c, '#8a8090', x, 18, 3, 3); oval(c, '#1a1018', x, 18, 1, 1); }
  rect(c, '#8a2a24', 1, 12, 32, 4); rect(c, '#d8503a', 1, 12, 32, 1); rect(c, SASH.base, 1, 15, 32, 1);
  poly(c, '#3a2a30', [[13, 12], [16, 5], [18, 5], [21, 12]]);
  rect(c, '#3a2a30', 4, 3, 26, 2); rect(c, '#9a9aa8', 4, 3, 26, 1);
  rect(c, '#d8b080', 3, 1, 3, 4); rect(c, '#d8b080', 28, 1, 3, 4);
  oval(c, SASH.base, 17, 4, 1.5, 1.5);
  // a crate of coffee riding on the back
  rect(c, '#7a4a32', 23, 7, 9, 5); rect(c, '#b07a4a', 23, 7, 9, 1); rect(c, '#4a2a1e', 27, 7, 1, 5);
}

// A small workshop for the local-trade road: cover that blocks pesos.
export function paintWorkshop(c) {
  rect(c, '#c49470', 4, 12, 36, 24); wash(c, ['#ecc89c', '#d0a47c', '#b48468'], 12, 36, 4, 40);
  poly(c, '#9a4a34', [[0, 14], [22, 4], [44, 14], [40, 16], [4, 16]]);
  for (let k = 0; k < 3; k++) { stroke(c, '#c8643e', [[2 + k * 2, 13 - k], [22, 5 + k * 3]], 1); stroke(c, '#7a3426', [[42 - k * 2, 13 - k], [22, 5 + k * 3]], 1); }
  stroke(c, '#e88a56', [[0, 14], [22, 4]], 1);
  rect(c, '#3a2230', 9, 20, 12, 16); rect(c, '#6a4032', 10, 21, 10, 15);
  // pots and cloth for sale on a little stand
  for (const [x, col] of [[27, '#b8643e'], [33, '#9a5a36']]) { oval(c, col, x, 26, 3, 3.5); rect(c, '#e8a070', x - 2, 23, 2, 1); }
  rect(c, '#2f5fa8', 25, 30, 5, 5); rect(c, '#e8b030', 31, 30, 5, 5); rect(c, '#7a4a32', 23, 35, 16, 2);
  poly(c, '#e8d8a8', [[22, 18], [40, 18], [42, 22], [20, 22]]); for (let x = 22; x < 42; x += 4) rect(c, '#b8312a', x, 18, 2, 4);
}

// The price board at the port for the export road. Its number ticks down.
export function paintBoard(c) {
  rect(c, '#4a2c22', 12, 18, 3, 18); rect(c, '#a8703e', 12, 18, 1, 18);
  rect(c, '#5a3428', 0, 0, 27, 20); rect(c, '#2a3a2e', 2, 2, 23, 16); rect(c, '#c48a5a', 0, 0, 27, 1);
  oval(c, '#7a4a2a', 6, 6, 2.5, 3); rect(c, '#f4f1e8', 10, 5, 12, 1); rect(c, '#f4f1e8', 10, 8, 8, 1);
  poly(c, '#ff6a4a', [[12, 11], [20, 11], [16, 16]]);
}

// The Caudillo on foot, for the last run to the palace door: a stocky iron
// man in the green coat, the gold sash across his chest, a sheaf of papers
// under his arm, the cocked hat and plume. Facing left, mid-stride.
export const FOOT_W = 40, FOOT_H = 60;
export function paintFootman(c) {
  const I = IRON;
  // the back leg and boot, then the front one
  stroke(c, '#c8bcb0', [[23, 36], [28, 46]], 6, 5); stroke(c, '#1e1820', [[28, 46], [31, 56]], 5, 4); rect(c, '#1e1820', 28, 55, 8, 3);
  stroke(c, '#ece4d8', [[17, 36], [12, 46]], 6, 5); stroke(c, '#1e1820', [[12, 46], [8, 56]], 5, 4); rect(c, '#1e1820', 3, 55, 9, 3);
  rect(c, '#5a5060', 10, 47, 1, 8); rect(c, SASH.base, 3, 57, 9, 1);
  // the far arm swinging back
  stroke(c, COAT.dark, [[28, 18], [33, 26], [35, 32]], 5, 4); oval(c, '#b8a8a0', 35, 33, 2.5, 2.5);
  // coat tails and the barrel chest
  poly(c, COAT.dark, [[22, 32], [32, 34], [30, 42], [22, 40]]);
  blob(c, COAT.base, [[12, 16], [20, 12], [28, 15], [31, 26], [29, 38], [20, 40], [11, 38], [9, 26]]);
  onto(c, () => {
    blob(c, COAT.light, [[10, 18], [16, 13], [16, 26], [14, 38], [9, 30]]);
    blob(c, COAT.dark, [[26, 14], [32, 26], [29, 40], [24, 40], [27, 26]]);
    stroke(c, COAT.rim, [[9, 32], [9, 22], [12, 15]], 1);
    for (let k = 0; k < 4; k++) rect(c, SASH.base, 15, 20 + k * 5, 2, 2);
  });
  // the gold sash of medals, shoulder to hip: his weak point
  poly(c, SASH.dark, [[11, 16], [16, 13], [31, 33], [27, 37]]);
  poly(c, SASH.base, [[11, 15], [15, 13], [30, 32], [27, 35]]);
  stroke(c, SASH.light, [[12, 15], [28, 33]], 1);
  for (const [x, y, col] of [[16, 19, '#b8312a'], [20, 23, '#f4f1e8'], [24, 27, '#2f5fa8'], [27, 31, '#b8312a']]) { oval(c, col, x, y, 1.8, 1.8); rect(c, SASH.hi, x - 1, y - 1, 1, 1); }
  // gold epaulettes
  oval(c, SASH.base, 12, 15, 4, 2.5); oval(c, SASH.base, 28, 15, 4, 2.5); for (let k = 0; k < 4; k++) rect(c, SASH.dark, 9 + k * 2, 16, 1, 3);
  // the near arm, a stack of paper constitutions clamped under it
  poly(c, '#f6eedc', [[2, 22], [14, 20], [15, 30], [3, 32]]); poly(c, '#e0d4b8', [[2, 26], [14, 24], [15, 30], [3, 32]]);
  for (let k = 0; k < 3; k++) rect(c, '#8a7a64', 4, 23 + k * 2, 8, 1);
  oval(c, '#b8312a', 11, 29, 1.5, 1.5);
  stroke(c, COAT.base, [[12, 18], [8, 27], [12, 31]], 5, 4); oval(c, '#b8a8a0', 13, 31, 2.5, 2.5);
  // the iron head: glowing eyes and a great black moustache
  oval(c, I.base, 20, 7, 7, 7);
  onto(c, () => { oval(c, I.light, 17, 5, 3, 4); oval(c, I.dark, 24, 9, 3, 5); stroke(c, I.rim, [[13, 9], [14, 3], [17, 0]], 1); });
  poly(c, '#120c14', [[11, 11], [18, 8], [20, 11], [16, 13], [11, 14]]);
  poly(c, '#120c14', [[20, 11], [22, 8], [28, 11], [27, 14], [22, 13]]);
  rect(c, '#ff8a30', 15, 5, 3, 2); rect(c, '#ff8a30', 21, 5, 3, 2); rect(c, '#ffe08a', 16, 5, 1, 1); rect(c, '#ffe08a', 22, 5, 1, 1);
  // the cocked hat, side to side, and its plume
  poly(c, '#1a1620', [[8, 1], [14, -6], [20, -8], [27, -6], [33, 1], [26, 0], [20, 1], [14, 0]].map(([x, y]) => [x, y + 2]));
  stroke(c, SASH.base, [[9, 3], [14, 2], [20, 3], [26, 2], [32, 3]], 1);
  oval(c, '#b8312a', 20, -2, 2, 2);
  blob(c, '#f4eee4', [[19, -3], [16, -9], [18, -13], [21, -10], [22, -4]]);
  blob(c, '#c8383a', [[21, -3], [23, -10], [27, -13], [27, -7], [24, -3]]);
}
// the picture is drawn with the head near the top: shift it down so nothing is cut off
export const paintFoot = c => { c.save(); c.translate(0, 13); paintFootman(c); c.restore(); };
const FOOT_SASH = { x: 0, y: -35 };   // the sash's middle, from his feet

// People of the plaza rising up at the end (the centralist road): a worker in a
// straw hat with a fist raised, and a woman in a shawl.
export const CROWD_W = 16, CROWD_H = 28;
export const paintCrowd = k => c => {
  const shirt = ['#e8e0d0', '#c8643e', '#2f5fa8', '#e8b030'][k % 4], skin = ['#c88a5e', '#a86a44', '#d8a070', '#8a5a3a'][k % 4];
  stroke(c, '#4a3a30', [[6, 19], [5, 27]], 3); stroke(c, '#5a4a38', [[10, 19], [11, 27]], 3);
  if (k % 2) poly(c, '#8a2a3a', [[2, 12], [14, 12], [15, 22], [1, 22]]);   // a skirt
  blob(c, shirt, [[3, 9], [8, 7], [13, 9], [13, 19], [3, 19]]);
  onto(c, () => { rect(c, '#ffffff', 3, 9, 2, 9); rect(c, mix(shirt, '#2a1a24', 0.35), 11, 9, 2, 10); });
  stroke(c, shirt, [[12, 10], [14, 4], [14, 1]], 3, 2); oval(c, skin, 14, 1, 2, 2);   // the raised fist
  stroke(c, shirt, [[4, 10], [2, 16]], 3, 2);
  oval(c, skin, 8, 5, 3, 3);
  if (k % 2) { poly(c, '#5a2a40', [[4, 4], [8, 1], [12, 4], [12, 9], [4, 9]]); oval(c, skin, 8, 5, 2, 2.4); }
  else { oval(c, '#e8c878', 8, 3, 6, 1.6); oval(c, '#d8b060', 8, 2, 3, 2); rect(c, '#8a5a30', 5, 3, 6, 1); }
};

// A strong halo for the open sash, so it reads on a phone (drawn additive).
export function paintSashHalo(c) {
  for (let i = 10; i >= 1; i--) { c.globalAlpha = 0.09; oval(c, i > 5 ? '#ffb03a' : '#ffe48a', 24, 24, 3 + i * 2, 3 + i * 2); }
  c.globalAlpha = 0.6; oval(c, '#fff8d0', 24, 24, 4, 4); c.globalAlpha = 1;
}

// The export road's line across the plaza floor: oak sleepers and two iron
// rails. Lit, the rails shine with a cool glow (the foreign-built line is live).
export const RAIL_W = 424;
export const paintRailStrip = lit => c => {
  for (let x = 3; x < RAIL_W - 3; x += 8) { rect(c, '#4a2e24', x, 3, 4, 11); rect(c, '#9a6a4a', x, 3, 4, 1); rect(c, '#2a1a18', x, 13, 4, 1); }
  for (const y of [5, 10]) {
    if (lit) { c.globalAlpha = 0.3; rect(c, '#a8d0ff', 0, y - 3, RAIL_W, 8); c.globalAlpha = 0.5; rect(c, '#c8e4ff', 0, y - 1, RAIL_W, 4); c.globalAlpha = 1; }
    rect(c, '#2a2430', 0, y, RAIL_W, 2); rect(c, lit ? '#f0f8ff' : '#8a8090', 0, y, RAIL_W, 1);
  }
  for (const x of [0, RAIL_W - 4]) { rect(c, '#7a2a24', x, 1, 4, 13); rect(c, '#c85a3a', x, 1, 1, 13); }
};

// Under each hero: a soft warm shadow thrown away from the low sun.
const paintDust = c => { c.globalAlpha = 0.3; oval(c, SHADE, 20, 8, 13, 3.5); c.globalAlpha = 0.35; oval(c, '#4a2a3a', 18, 8, 8, 2.4); c.globalAlpha = 1; };

// A regional rider's dart: a short lance tip with a red pennant.
export function paintDart(c) {
  rect(c, '#6a4a30', 2, 3, 8, 1); poly(c, '#d8d8e0', [[0, 3.5], [3, 2], [3, 5]]); poly(c, '#e8402a', [[7, 3], [12, 1], [11, 4]]);
}

// ---------------------------------------------------------------- the fight
//
// The Caudillo's moves, one state at a time (ST.m):
//  rest   he holds a spot and fires: peso sprays aimed at you, coffee-bean
//         fans, and torn constitutions falling where red rings show first
//  line   he wheels his horse into a lane: a red band shows the whole lane
//  warn   the band flashes, the horse rears
//  run    the charge, down the band at full gallop
//  open   the horse skids and the gold sash is open: hit it
//  back   (export road) he trots back to the rail line
//  vote   phases 2 and 3 start with a fork: two plates on the floor
// Every hero's computer runs its own Caudillo. What the team shares: the
// boss's health, each fork's result ("f1", "f2", and "r1"/"r2" for late
// joiners), and hits on the regional caudillos ("rh"), which add up.

const AREA = { top: FLOOR.top + 6, bottom: FLOOR.bottom - 2 };
const FOOT = 146 / BOSS_H;                       // where the hooves are, as a share of the picture
const SASH_DX = SASH_AT.x - BOSS_W / 2, SASH_DY = SASH_AT.y - 146;
const SIDE = { L: 88, R: 392 };
const LANE = { min: 172, max: 238 };
const RAIL = { y: 200, x0: 30, x1: 450 };       // the export road's line across the plaza
const PLATES = [{ x: 150, y: 226 }, { x: 330, y: 226 }];
const FORK = { 1: ['central', 'federal'], 2: ['export', 'local'] };
const NAME = { central: 'CENTRALIST', federal: 'FEDERALIST', export: 'EXPORT BOOM', local: 'LOCAL TRADE' };
const ROAD_COL = { central: '#ffd75e', federal: '#ff8a6a', export: '#9cc4ff', local: '#ffb070' };
const VOTE = 5000, LOCK = 2000, SETTLE = 700;
const LINE = 550, RUN_V = 420, OPEN = 3000, REEL = 3200;
const WARN = { p1: 1100, central: 900, federal: 1000, export: 1000, local: 1000 };
const RESTMS = { p1: 2600, central: 1800, federal: 2800, export: 2600, local: 2400 };
const DMG = { p1: 5, central: 7, federal: 5, export: 5, local: 4 };
const CLOSED = { p1: 0.4, central: 0, federal: 0.6, export: 0.4, local: 1.2 };
const SPRAY = { p1: 5, central: 7, federal: 4, export: 5, local: 6 };
const FAN = { p1: 7, central: 9, federal: 5, export: 7, local: 9 };
const RIDE = 12, RIDE_V = 330, RIDE_COOL = 1800, BOARD0 = 15, CRASH = 8000;
const SHOP_HEAL = 5000, SHOP_DOWN = 7000;
const RIVALS = [{ x: 34, y: 176 }, { x: 446, y: 176 }, { x: 446, y: 240 }];
const RUN_AT = 35, RUN_DMG = 2.5, RUN_V2 = 55, ALLY_HIT = 7, CRASH_HIT = 10;

let ST = null;

const road = () => ST.phase === 1 ? 'p1' : ST.phase === 2 ? (ST.road1 || 'p1') : (ST.road2 || 'p1');
const uidOf = G => (G.team ? G.team.uid : 'me');
// a fixed share of the bar, the same for any team size (every computer adds it)
const chunk = (G, n) => G.damage(n * G.hpScale() / G.teamSize());
const footY = () => ST.b.y;
function sashAt() {
  if (ST.run) return { x: ST.run.x + FOOT_SASH.x, y: ST.run.y + FOOT_SASH.y };
  return { x: ST.b.x + SASH_DX * (ST.b.face < 0 ? 1 : -1), y: ST.b.y + SASH_DY };
}
const onPlate = (h, p) => ((h.x - p.x) / 24) ** 2 + ((h.y - p.y) / 11) ** 2 < 1;
const rivalHits = (G, id) => (ST.myRh[id] || 0) + G.theirs('rh').reduce((a, o) => a + (+(o && o[id]) || 0), 0);
const rivalHp = G => 5 + 3 * (G.teamSize() - 1);

// ---------- the boss on the plaza ----------

function placeBoss(G) {
  const b = ST.b, bob = ST.m === 'run' || b.mode === 'run' ? Math.abs(Math.sin(G.clock / 70)) * -3 : b.mode === 'warn' ? Math.sin(G.clock / 40) * 1.5 : 0;
  ST.body.setPosition(Math.round(b.x), Math.round(b.y + bob)).setFlipX(b.face > 0).setDepth(b.y);
  ST.shade.setPosition(b.x, b.y - 2).setDepth(3);
  const s = sashAt();
  const open = ST.m === 'open' && !ST.run;
  const pulse = Math.abs(Math.sin(G.clock / 160));
  ST.glow.setPosition(s.x, s.y).setVisible(open || !!ST.run).setAlpha(0.6 + 0.4 * pulse).setDepth(b.y + 1);
  // a ring round the sash while it is open: the target
  const g = ST.mark.clear();
  if (open) {
    const r = 11 + pulse * 3, col = road() === 'central' && !ST.cracked ? 0xc9ccd6 : 0xffe27a;
    g.lineStyle(2, 0x2a1420, 0.8).strokeEllipse(s.x, s.y, r * 2 + 2, r * 2 + 2);
    g.lineStyle(1.5, col, 1).strokeEllipse(s.x, s.y, r * 2, r * 2);
  }
  ST.body.setTint && (ST.flash > 0 ? ST.body.setTint(0xffffff) : ST.body.clearTint());
}

function setMode(m, t = 0) { ST.m = m; ST.mt = t; }

// He wheels into a lane and charges across it.
function startCharge(G, lane) {
  const b = ST.b;
  const h = G.down ? { x: 240, y: 200 } : G.hero;
  const y = Phaser.Math.Clamp(lane != null ? lane : h.y, LANE.min, LANE.max);
  // charge away from the side he stands on (from the middle: away from you)
  const fromLeft = b.x < 240 ? true : b.x > 240 ? false : h.x > 240;
  ST.ch = { y, x0: fromLeft ? SIDE.L : SIDE.R, x1: fromLeft ? SIDE.R : SIDE.L, sx: b.x, sy: b.y, hit: false };
  b.face = fromLeft ? 1 : -1;
  setMode('line');
}

function stepCharge(G, dt, live) {
  const b = ST.b, c = ST.ch, band = ST.band.clear();
  if (ST.m === 'line') {
    const k = Math.min(1, ST.mt / LINE);
    b.x = c.sx + (c.x0 - c.sx) * k; b.y = c.sy + (c.y - c.sy) * k;
    band.fillStyle(0xe8402a, 0.1 + 0.1 * k).fillRect(0, c.y - 12, W, 24);
    if (ST.mt >= LINE) { setMode('warn'); sfx.play('alert'); }
  } else if (ST.m === 'warn') {
    const on = Math.floor(ST.mt / 110) % 2;
    band.fillStyle(0xe8402a, on ? 0.4 : 0.24).fillRect(0, c.y - 12, W, 24);
    band.lineStyle(1, 0xff6a50, on ? 1 : 0.6).strokeRect(0, c.y - 12, W, 24);
    for (let x = 20 + (ST.mt / 8) % 40; x < W; x += 40) band.fillStyle(0xffb090, 0.5).fillTriangle(c.x1 > c.x0 ? x : W - x, c.y - 5, c.x1 > c.x0 ? x + 8 : W - x - 8, c.y, c.x1 > c.x0 ? x : W - x, c.y + 5);
    if (ST.mt >= WARN[road()]) { setMode('run'); sfx.play('whoosh'); G.cameras.main.shake(200, 0.004); }
  } else if (ST.m === 'run') {
    const dir = Math.sign(c.x1 - c.x0);
    b.x += dir * RUN_V * dt / 1000;
    band.fillStyle(0xe8402a, 0.14).fillRect(0, c.y - 12, W, 24);
    if (Math.random() < 0.7) burst(G, b.x - dir * 40, b.y, 0xe8c89a, 2, 14);
    const h = G.hero;
    if (live && !c.hit && !G.down && Math.abs(h.y - c.y) < 13 && Math.abs(h.x - b.x) < 44) { c.hit = true; G.hurt(); }
    // the charge flattens any workshop in its lane (local road)
    ST.shops.forEach(s => { if (!s.down && Math.abs(s.y - c.y) < 20 && Math.abs(s.x - b.x) < 30) breakShop(G, s); });
    if (dir * (b.x - c.x1) >= 0) {
      b.x = c.x1;
      band.clear();
      if (ST.chargesLeft > 0) {   // the centralist charges there and straight back
        ST.chargesLeft--;
        startCharge(G);
      } else {
        setMode('open');
        ST.openFor = ST.reelQueued ? REEL : OPEN; ST.reelQueued = false;
        ST.crack = 0; ST.cracked = false;
        for (let i = 0; i < 4; i++) burst(G, b.x + dir * (10 + i * 8), b.y, 0xe8c89a, 5, 20);
        sfx.play('crack');
        floatText(G, b.x, b.y - 100, road() === 'central' ? 'Sash open: two hits crack his armor!' : 'He skids! The sash is open!', '#ffe27a', { quick: true });
      }
    }
  }
}

// ---------- his fire ----------

function shot(G, x, y, ang, speed, kind) {
  const key = { peso: 'anim_cd_peso', bean: 'anim_cd_bean', dart: 'anim_cd_dart' }[kind];
  ST.shots.push({ x, y, vx: Math.cos(ang) * speed, vy: Math.sin(ang) * speed, life: 5000, kind, img: G.add.image(x, y, key).setDepth(400).setRotation(kind === 'dart' ? ang : 0) });
}
function hand() { const b = ST.b; return { x: b.x + (b.face < 0 ? -30 : 30), y: b.y - 92 }; }
function chest() { const b = ST.b; return { x: b.x + (b.face < 0 ? -14 : 14), y: b.y - 64 }; }

function spray(G, n) {
  const m = ST.run ? { x: ST.run.x, y: ST.run.y - 30 } : hand(), h = G.hero;
  const a0 = Math.atan2(h.y - 10 - m.y, h.x - m.x);
  for (let i = 0; i < n; i++) shot(G, m.x, m.y, a0 + (i - (n - 1) / 2) * 0.17, 118, 'peso');
  sfx.play('select');
}
function fan(G, n) {
  const m = chest();
  for (let i = 0; i < n; i++) shot(G, m.x, m.y, Math.PI / 2 + (i - (n - 1) / 2) * 0.26, 88, 'bean');
}
// torn constitutions: one ring where you stand, the rest across the plaza
function rain(G, n, spots, aimed = true) {
  const h = G.hero;
  for (let i = 0; i < n; i++) {
    const p = spots ? spots[i] : aimed && i === 0 && !G.down ? { x: h.x, y: h.y } : { x: 30 + Math.random() * 420, y: AREA.top + 6 + Math.random() * (AREA.bottom - AREA.top - 6) };
    ST.rain.push({ tx: p.x, ty: p.y, warn: 1100 + i * 140, g: G.add.graphics().setDepth(3), img: G.add.image(p.x, p.y - 80, 'anim_cd_paper').setDepth(400).setVisible(false) });
  }
}
// the big volley when export prices crash: rings of pesos
function volley(G, n) {
  const m = chest();
  for (let i = 0; i < n; i++) shot(G, m.x, m.y, i / n * Math.PI * 2 + ST.t / 900, 96, 'peso');
  sfx.play('boom');
}

function attacks(G, dt) {
  const r = road();
  ST.sprayIn -= dt; ST.fanIn -= dt; ST.rainIn -= dt;
  if (ST.m === 'vote') {
    if (ST.rainIn <= 0) { ST.rainIn = 2300; rain(G, 2, null, false); }
    if (ST.fanIn <= 0) { ST.fanIn = 2700; fan(G, 5); }
    return;
  }
  if (ST.run) {
    if (ST.sprayIn <= 0) { ST.sprayIn = 1900; spray(G, 3); }
    if (ST.rainIn <= 0) { ST.rainIn = 2600; rain(G, 2); }
    return;
  }
  if (ST.m !== 'rest') return;
  if (ST.sprayIn <= 0) { ST.sprayIn = 2200; spray(G, SPRAY[r]); }
  if (ST.fanIn <= 0) { ST.fanIn = 2600; fan(G, FAN[r]); }
  if (ST.rainIn <= 0) { ST.rainIn = 3200; rain(G, r === 'federal' ? 1 : 2); }
}

function stepShots(G, dt, live) {
  const h = G.hero, hx = h.x, hy = h.y - 10;
  ST.shots = ST.shots.filter(s => {
    s.x += s.vx * dt / 1000; s.y += s.vy * dt / 1000; s.life -= dt;
    s.img.setPosition(s.x, s.y);
    if (s.kind !== 'dart') s.img.setRotation(s.img.rotation + dt / 120);
    // the local road's workshops are cover
    const shop = ST.shops.find(o => !o.down && Math.abs(s.x - o.x) < 20 && s.y > o.y - 32 && s.y < o.y + 2);
    if (shop) { burst(G, s.x, s.y, 0xe8c494, 4, 10); s.img.destroy(); return false; }
    if (live && Math.hypot(s.x - hx, s.y - hy) < 8) { burst(G, s.x, s.y, 0xffd75e, 6, 12); G.hurt(); s.img.destroy(); return false; }
    if (s.life <= 0 || s.y > H + 10 || s.y < 10 || s.x < -10 || s.x > W + 10) { s.img.destroy(); return false; }
    return true;
  });
  ST.rain = ST.rain.filter(p => {
    p.warn -= dt;
    const f = Math.floor(p.warn / 90) % 2;
    p.g.clear().fillStyle(0x6a4a58, 0.22).fillEllipse(p.tx, p.ty, 30, 12).lineStyle(1.5, 0xe8402a, f ? 0.55 : 0.95).strokeEllipse(p.tx, p.ty, 30, 12);
    if (p.warn < 650) {
      const k = Math.max(0, p.warn) / 650;
      p.img.setVisible(true).setPosition(p.tx + Math.sin(p.warn / 70) * 6, p.ty - 8 - 80 * k).setAngle(Math.sin(p.warn / 90) * 35);
    }
    if (p.warn > 0) return true;
    burst(G, p.tx, p.ty - 4, 0xf6eedc, 8, 16);
    if (live && ((h.x - p.tx) / 16) ** 2 + ((h.y - p.ty) / 8) ** 2 < 1) G.hurt();
    p.g.destroy(); p.img.destroy();
    return false;
  });
}

// ---------- the forks ----------

function startVote(G, n) {
  const [a, b] = FORK[n];
  ST.vote = { n, roads: [a, b], t: 0, hold: 0, first: null, settle: -1, pick: null };
  ST.plates = [a, b].map((k, i) => {
    const p = PLATES[i];
    const img = G.add.image(p.x, p.y, 'anim_cd_plate_' + k).setDepth(4);
    const name = txt(G, p.x, p.y + 22, NAME[k], { size: 12, ox: 0.5, oy: 0.5, color: ROAD_COL[k] }).setDepth(420).setStroke('#120a18', 3);
    return { k, ...p, img, name };
  });
  ST.vg = G.add.graphics().setDepth(5);
  ST.vtext = txt(G, 240, 226, '', { size: 12, ox: 0.5, oy: 0.5, color: '#ffe27a' }).setDepth(420).setStroke('#120a18', 3);
  setMode('vote');
  ST.b.face = -1;
  ST.rainIn = 1200; ST.fanIn = 1800;
}

function endVote(G) {
  if (!ST.plates) return;
  ST.plates.forEach(p => { p.img.destroy(); p.name.destroy(); });
  ST.plates = null;
  if (ST.vg) { ST.vg.destroy(); ST.vg = null; }
  if (ST.vtext) { ST.vtext.destroy(); ST.vtext = null; }
}

// The team's pick, the same on every computer: the first pick anyone shares
// wins, and if two came at once, the one from the lowest seat.
function sharedPick(G, n, withMine) {
  const all = G.theirs('f' + n).filter(o => o && o.r).slice();
  if (withMine && G.shared['f' + n]) all.push(G.shared['f' + n]);
  if (!all.length) return null;
  all.sort((p, q) => (String(p.u) < String(q.u) ? -1 : 1));
  return all[0].r;
}

function stepVote(G, dt) {
  const v = ST.vote;
  if (!v || v.done) return;
  v.t += dt;
  const hs = G.heroes();
  const on = ST.plates.map(p => hs.filter(h => onPlate(h, p)).length);
  // someone else decided already: go with it
  const theirs = sharedPick(G, v.n, false);
  if (theirs && v.settle < 0) return commit(G, v.n, theirs);
  if (v.settle >= 0) {
    v.settle += dt;
    if (v.settle >= SETTLE) return commit(G, v.n, sharedPick(G, v.n, true) || v.pick);
    drawVote(G, on);
    return;
  }
  if (v.first == null) { if (on[0]) v.first = 0; else if (on[1]) v.first = 1; }
  const all = !hs.length ? -1 : on[0] === hs.length ? 0 : on[1] === hs.length ? 1 : -1;
  if (all >= 0) { if (v.holdOn !== all) { v.holdOn = all; v.hold = 0; } v.hold += dt; } else { v.hold = 0; v.holdOn = -1; }
  let pick = null;
  if (v.hold >= LOCK) pick = v.holdOn;
  else if (v.t >= VOTE) pick = on[0] > on[1] ? 0 : on[1] > on[0] ? 1 : v.first != null ? v.first : 0;
  if (pick != null) {
    v.pick = v.roads[pick];
    G.mine('f' + v.n, { r: v.pick, u: uidOf(G) });
    v.settle = 0;
    if (!on[0] && !on[1] && v.first == null) floatText(G, 240, 120, 'Nobody chose. The Caudillo picks for you!', '#ff8a7a');
  }
  drawVote(G, on);
}

function drawVote(G, on) {
  const v = ST.vote, g = ST.vg.clear();
  ST.plates.forEach((p, i) => {
    const lit = on[i] > 0;
    g.lineStyle(2, lit ? 0xffe27a : 0x6a4a58, lit ? 0.95 : 0.5).strokeEllipse(p.x, p.y + 1, 54, 24);
    for (let k = 0; k < on[i]; k++) g.fillStyle(0xffe27a, 1).fillCircle(p.x - (on[i] - 1) * 5 + k * 10, p.y + 13, 2.5);
    if (v.holdOn === i && v.hold > 0) { g.fillStyle(0x2a1420, 0.8).fillRect(p.x - 25, p.y + 31, 50, 5); g.fillStyle(0xffe27a, 1).fillRect(p.x - 24, p.y + 32, 48 * Math.min(1, v.hold / LOCK), 3); }
  });
  const left = Math.max(0, Math.ceil((VOTE - v.t) / 1000));
  ST.vtext.setText(v.settle >= 0 ? 'The plaza decides...' : 'Choose a road: ' + left);
}

function commit(G, n, pick) {
  const v = ST.vote;
  if (v) v.done = true;
  if (n === 1) ST.road1 = pick; else ST.road2 = pick;
  G.cfg.cdRoads = { r1: ST.road1, r2: ST.road2 };
  G.mine('f' + n, { r: pick, u: uidOf(G) });
  G.mine('r' + n, pick);
  endVote(G);
  ST.vote = null;
  sfx.play('arrive');
  G.cameras.main.flash(260, 255, 230, 190);
  floatText(G, 240, 96, NAME[pick] + '!', ROAD_COL[pick]);
  floatText(G, 240, 116, {
    central: 'He pulls all power to himself. Heavy armor, no helpers.',
    federal: 'Regional caudillos hold the corners. Knock them down to open his sash.',
    export: 'Rails to the port! Ride a cart through him before prices crash.',
    local: 'Workshops for cover. They block pesos and slowly heal you.'
  }[pick], '#ffffff');
  setupRoad(G, pick);
  setMode('rest', 0);
  if (pick === 'export') { setMode('back'); ST.backFrom = ST.b.y; }
  ST.sprayIn = 1600; ST.fanIn = 2400; ST.rainIn = 2800;
}

function setupRoad(G, pick) {
  if (pick === 'federal') {
    ST.rivals = RIVALS.map((p, i) => {
      const shade = G.add.ellipse(p.x, p.y, 30, 7, 0x4a2a3a, 0.4).setDepth(3);
      const img = G.add.image(p.x, p.y + 2, 'anim_cd_rival').setOrigin(0.5, 1).setDepth(p.y).setFlipX(p.x < 240);
      return { id: i, ...p, img, shade, fireIn: 1800 + i * 900, warn: 0, flash: 0, down: false };
    });
  } else if (pick === 'export') {
    ST.railG = G.add.image(RAIL.x0 - 2, RAIL.y - 8, 'anim_cd_rail0').setOrigin(0).setDepth(2);
    ST.railLit = G.add.image(RAIL.x0 - 2, RAIL.y - 8, 'anim_cd_rail1').setOrigin(0).setDepth(2);
    ST.cart = { x: RAIL.x0 + 10, end: 0, cool: 0, ride: 0, hit: false, img: G.add.image(RAIL.x0 + 10, RAIL.y + 3, 'anim_cd_cart').setOrigin(0.5, 20 / 22).setDepth(RAIL.y) };
    ST.board = { v: BOARD0, tickIn: 1000, dead: 0, img: G.add.image(40, 152, 'anim_cd_board').setOrigin(0.5, 1).setDepth(6), text: txt(G, 41, 128, String(BOARD0), { size: 16, ox: 0.5, oy: 0.5, color: '#8ade6a' }).setDepth(7).setStroke('#120a18', 3) };
    ST.backTo = RAIL.y;
  } else if (pick === 'local') {
    ST.shops = [{ x: 118, y: 200 }, { x: 362, y: 200 }, { x: 240, y: 244 }].map(p => ({ ...p, down: 0, img: G.add.image(p.x, p.y + 2, 'anim_cd_shop').setOrigin(0.5, 1).setDepth(p.y), shade: G.add.ellipse(p.x + 4, p.y, 46, 8, 0x4a2a3a, 0.35).setDepth(3) }));
    ST.healFor = 0;
  }
}

// ---------- the federalist road: regional caudillos in the corners ----------

function stepRivals(G, dt, live) {
  const hp = rivalHp(G);
  ST.rivals.forEach(o => {
    if (o.down) return;
    if (rivalHits(G, o.id) >= hp) return knockRival(G, o);
    o.flash -= dt;
    if (o.warn > 0) {
      o.warn -= dt;
      if (o.warn <= 0 && live && !G.down) { const a = Math.atan2(G.hero.y - 10 - (o.y - 26), G.hero.x - o.x); shot(G, o.x, o.y - 26, a, 108, 'dart'); sfx.play('crack'); }
    } else if (live) {
      o.fireIn -= dt;
      if (o.fireIn <= 0) { o.fireIn = 2800; o.warn = 450; }
    }
    if (o.flash > 0) o.img.setTint(0xffffff); else if (o.warn > 0) o.img.setTint(0xff9a8a); else o.img.clearTint();
  });
}

function knockRival(G, o) {
  o.down = true;
  ST.knocked++;
  o.img.setTint(0x8a6a6a).setAlpha(0.55).setAngle(o.x < 240 ? -70 : 70);
  burst(G, o.x, o.y - 18, 0xe8c89a, 14, 24);
  sfx.play('ok');
  floatText(G, o.x, o.y - 50, 'Caudillo down!', '#ffe27a', { quick: true });
  // his rivals falling leaves the Caudillo exposed
  if (ST.m === 'rest' || ST.m === 'open' || ST.m === 'back') { setMode('open'); ST.openFor = REEL; }
  else ST.reelQueued = true;
  floatText(G, ST.b.x, ST.b.y - 100, 'He reels! Sash open!', '#ffe27a', { quick: true });
}

// ---------- the export road: rails, the cart and the price board ----------

function stepExport(G, dt, live) {
  const bd = ST.board, c = ST.cart, h = G.hero;
  const dead = bd.dead > 0 && !ST.run;
  // the board ticks down; at zero prices crash, the rails go dead and he fires a big volley
  if (bd.dead > 0) {
    bd.dead -= dt;
    if (bd.dead <= 0) { bd.v = BOARD0; bd.tickIn = 1000; floatText(G, 60, 100, 'Prices recover. Rails live!', '#8ade6a', { quick: true }); }
  } else if (!ST.run) {
    bd.tickIn -= dt;
    if (bd.tickIn <= 0) {
      bd.tickIn = 1000; bd.v--;
      if (bd.v <= 0) {
        bd.v = 0; bd.dead = CRASH;
        floatText(G, 90, 100, 'PRICES CRASH! The rails go dead', '#ff8a7a');
        G.cameras.main.shake(300, 0.006);
        if (live) { volley(G, 12); G.time.delayedCall(900, () => ST.board && !ST.run && volley(G, 12)); G.time.delayedCall(1800, () => ST.board && !ST.run && volley(G, 14)); }
      }
    }
  }
  bd.text.setText(String(bd.v)).setColor(bd.v === 0 ? '#ff5a4a' : bd.v <= 5 ? '#ffb03a' : '#8ade6a');
  // the line itself: lit up while prices hold, dull and grey when they crash
  ST.railLit.setVisible(!dead).setAlpha(0.65 + 0.35 * Math.sin(G.clock / 180));
  // the cart: walk onto it to ride the line, right through him
  c.cool -= dt;
  if (c.ride) {
    const dir = c.end === 0 ? 1 : -1;
    c.x += dir * RIDE_V * dt / 1000;
    h.x = c.x; h.y = RAIL.y; G.target = null; G.dashFor = Math.max(G.dashFor, 40);
    const b = ST.b, tx = ST.run ? ST.run.x : b.x, ty = ST.run ? ST.run.y : b.y;
    if (!c.hit && Math.abs(c.x - tx) < 20 && Math.abs(ty - RAIL.y) < 28) {
      c.hit = true;
      burst(G, c.x, RAIL.y - 30, 0xffd75e, 16, 30);
      sfx.play('boom'); G.cameras.main.shake(260, 0.008);
      floatText(G, c.x, RAIL.y - 70, '-' + RIDE + ' rail charge!', '#9cc4ff', { quick: true });
      ST.flash = 120;
      G.damage(RIDE);
    }
    if (Math.random() < 0.6) burst(G, c.x - dir * 14, RAIL.y + 2, 0xffe08a, 2, 10);
    if (dir * (c.x - (dir > 0 ? RAIL.x1 - 10 : RAIL.x0 + 10)) >= 0) { c.x = dir > 0 ? RAIL.x1 - 10 : RAIL.x0 + 10; c.ride = 0; c.end = 1 - c.end; c.cool = RIDE_COOL; G.dashFor = 0; }
  } else if (live && !dead && c.cool <= 0 && !G.down && Math.abs(h.x - c.x) < 18 && Math.abs(h.y - RAIL.y) < 14) {
    c.ride = 1; c.hit = false; sfx.play('whoosh');
  }
  c.img.setPosition(c.x, RAIL.y + 3).setFlipX(c.end === 1).setAlpha(dead || c.cool > 0 ? 0.6 : 1);
}

// ---------- the local road: workshops ----------

function breakShop(G, s) {
  s.down = SHOP_DOWN;
  s.img.setAlpha(0.3);
  burst(G, s.x, s.y - 16, 0xc8743e, 14, 26);
  sfx.play('crack');
}

function stepShops(G, dt, live) {
  const h = G.hero;
  let near = false;
  ST.shops.forEach(s => {
    if (s.down > 0) { s.down -= dt; if (s.down <= 0) { s.down = 0; s.img.setAlpha(1); burst(G, s.x, s.y - 16, 0xffe08a, 8, 16); } return; }
    if (Math.abs(h.x - s.x) < 34 && Math.abs(h.y - s.y) < 22) near = true;
  });
  if (!live || G.down) return;
  ST.healFor = near ? ST.healFor + dt : 0;
  if (ST.healFor >= SHOP_HEAL) {
    ST.healFor = 0;
    if (G.hearts < 5) { G.hearts++; G.drawHearts(); floatText(G, h.x, h.y - 40, '+1 heart: local goods', '#8ade6a', { quick: true }); sfx.play('ok'); }
  }
}

// ---------- the last run for the palace door ----------

function startRun(G) {
  const b = ST.b;
  ST.ch = null; ST.band.clear();
  ST.run = { x: b.x, y: AREA.top + 10, dir: b.x < 240 ? 1 : -1, t: 0, allyIn: 1500, allies: 0 };
  burst(G, b.x, b.y - 40, 0xe8c89a, 24, 40);
  G.cameras.main.shake(400, 0.008);
  sfx.play('boom');
  ST.body.setVisible(false); ST.shade.setVisible(false);
  ST.foot = G.add.image(ST.run.x, ST.run.y, 'anim_cd_foot').setOrigin(0.5, 1).setDepth(ST.run.y);
  ST.footShade = G.add.ellipse(ST.run.x, ST.run.y, 26, 6, 0x4a2a3a, 0.4).setDepth(3);
  setMode('runaway');
  floatText(G, 240, 96, 'He leaps down and races for the palace door!', '#ffe27a');
  const r1 = ST.road1 || 'central', r2 = ST.road2 || 'local';
  if (r1 === 'central') {
    floatText(G, 240, 116, 'The plaza crowd rises against him! His armor cracks wide open', ROAD_COL.central);
    ST.crowd = [30, 90, 150, 330, 390, 450].map((x, i) => {
      const img = G.add.image(x, 300, 'anim_cd_crowd' + (i % 4)).setOrigin(0.5, 1).setDepth(260).setFlipX(x > 240);
      G.tweens.add({ targets: img, y: 268, duration: 700, delay: i * 120, ease: 'Back.easeOut' });
      return img;
    });
  } else floatText(G, 240, 116, 'The caudillos you knocked down turn on him!', ROAD_COL.federal);
  if (r2 === 'export' && ST.board) {
    ST.board.v = 0; ST.board.dead = 0;
    floatText(G, 90, 136, 'The last crash hits him too!', '#9cc4ff');
    burst(G, b.x, b.y - 40, 0xc9ccd6, 20, 50);
    chunk(G, CRASH_HIT);
  }
  ST.sprayIn = 1500; ST.rainIn = 2200;
}

function stepRun(G, dt) {
  const r = ST.run;
  r.t += dt;
  r.x += r.dir * RUN_V2 * dt / 1000;
  if (r.x > 400) r.dir = -1; else if (r.x < 80) r.dir = 1;
  const bob = Math.floor(r.t / 140) % 2;
  ST.foot.setPosition(Math.round(r.x), Math.round(r.y - bob)).setFlipX(r.dir > 0).setDepth(r.y);
  ST.footShade.setPosition(r.x, r.y);
  const s = sashAt();
  ST.glow.setPosition(s.x, s.y).setVisible(true).setScale(0.5).setDepth(r.y + 1);
  const rr = 8 + Math.abs(Math.sin(G.clock / 160)) * 2;
  ST.mark.clear().lineStyle(2, 0x2a1420, 0.8).strokeEllipse(s.x, s.y, rr * 2 + 2, rr * 2 + 2).lineStyle(1.5, 0xffe27a, 1).strokeEllipse(s.x, s.y, rr * 2, rr * 2);
  ST.foot.setTint && (ST.flash > 0 ? ST.foot.setTint(0xffffff) : ST.foot.clearTint());
  // the federalist road: the knocked-down caudillos charge him, one after another
  if ((ST.road1 || 'central') === 'federal' && r.allies < Math.max(1, ST.knocked)) {
    r.allyIn -= dt;
    if (r.allyIn <= 0) {
      r.allyIn = 2400; r.allies++;
      const from = RIVALS[(r.allies - 1) % 3];
      ST.allies.push({ x: from.x < 240 ? -20 : W + 20, y: r.y + 6, hit: false, img: G.add.image(-20, r.y, 'anim_cd_rival').setOrigin(0.5, 1).setDepth(r.y + 2).setFlipX(from.x < 240) });
      sfx.play('whoosh');
    }
  }
  ST.allies = ST.allies.filter(a => {
    const dir = a.img.flipX ? 1 : -1;
    if (!a.hit) { const want = r.x - a.x; a.x += Math.sign(want) * 260 * dt / 1000; if (Math.abs(want) < 10) { a.hit = true; ST.flash = 140; burst(G, r.x, r.y - 30, 0xff8a6a, 18, 30); sfx.play('boom'); G.cameras.main.shake(240, 0.006); floatText(G, r.x, r.y - 60, 'A rival caudillo strikes!', '#ff8a6a', { quick: true }); chunk(G, ALLY_HIT); } }
    else a.x += dir * 260 * dt / 1000;
    a.y = r.y + 6;
    a.img.setPosition(a.x, a.y).setDepth(a.y);
    if (a.hit && (a.x < -40 || a.x > W + 40)) { a.img.destroy(); return false; }
    return true;
  });
}

// ---------- phase setup ----------

function clearPhase(G) {
  ST.shots.forEach(s => s.img.destroy()); ST.shots = [];
  ST.rain.forEach(p => { p.g.destroy(); p.img.destroy(); }); ST.rain = [];
  ST.rivals.forEach(o => { o.img.destroy(); o.shade.destroy(); }); ST.rivals = [];
  ST.shops.forEach(s => { s.img.destroy(); s.shade.destroy(); }); ST.shops = [];
  ST.allies.forEach(a => a.img.destroy()); ST.allies = [];
  (ST.crowd || []).forEach(c => c.destroy()); ST.crowd = null;
  if (ST.railG) { ST.railG.destroy(); ST.railLit.destroy(); ST.railG = null; }
  if (ST.cart) { ST.cart.img.destroy(); ST.cart = null; }
  if (ST.board) { ST.board.img.destroy(); ST.board.text.destroy(); ST.board = null; }
  if (ST.foot) { ST.foot.destroy(); ST.footShade.destroy(); ST.foot = null; }
  ST.run = null;
  ST.body.setVisible(true); ST.shade.setVisible(true); ST.glow.setScale(1);
  endVote(G); ST.vote = null;
  ST.band.clear(); ST.mark.clear(); ST.ch = null;
}

function startPhase(G, n) {
  ST.phase = n; ST.t = 0; ST.flash = 0;
  ST.myRh = {}; G.mine('rh', ST.myRh);
  ST.knocked = ST.knocked || 0;
  ST.chargesLeft = 0; ST.reelQueued = false; ST.crack = 0; ST.cracked = false; ST.lastHit = -1e9; ST.clang = 0;
  ST.sprayIn = 1400; ST.fanIn = 2200; ST.rainIn = 2600;
  const saved = G.cfg.cdRoads || {};
  if (n >= 3 && !ST.road1) ST.road1 = saved.r1 || G.theirs('r1')[0] || 'central';
  if (n >= 3 && ST.road1) G.mine('r1', ST.road1);
  if (n >= 3 && ST.road1 === 'federal' && !ST.knocked) ST.knocked = 3;
  ST.backTo = null;
  if (n === 1) { ST.b = { x: SIDE.R, y: 200, face: -1 }; setMode('rest'); }
  else { ST.b = { x: 240, y: 178, face: -1 }; ST.road2 = null; if (n === 2) ST.road1 = null; }
  placeBoss(G);
}

// One step of everything. live false: nothing hurts the hero and he starts nothing (the demos).
function step(G, dt, live) {
  ST.t += dt; ST.mt += dt; ST.flash -= dt;
  if (ST.vote) stepVote(G, dt);
  if (ST.run) stepRun(G, dt);
  else if (ST.m === 'line' || ST.m === 'warn' || ST.m === 'run') stepCharge(G, dt, live);
  else if (ST.m === 'open') {
    if (Math.random() < 0.2) burst(G, ST.b.x, ST.b.y, 0xe8c89a, 1, 12);
    if (ST.mt >= ST.openFor) {
      if (ST.backTo && Math.abs(ST.b.y - ST.backTo) > 2) { setMode('back'); ST.backFrom = ST.b.y; }
      else setMode('rest');
    }
  } else if (ST.m === 'back') {
    const k = Math.min(1, ST.mt / 600);
    ST.b.y = ST.backFrom + (ST.backTo - ST.backFrom) * k;
    if (k >= 1) setMode('rest');
  } else if (ST.m === 'rest' && live && ST.mt >= RESTMS[road()]) {
    if (road() === 'central') ST.chargesLeft = 1;
    startCharge(G);
  }
  if (live) attacks(G, dt);
  stepShots(G, dt, live);
  if (ST.rivals.length) stepRivals(G, dt, live);
  if (ST.cart) stepExport(G, dt, live);
  if (ST.shops.length) stepShops(G, dt, live);
  if (!ST.run) placeBoss(G);
  // the centralist's armor: two sash hits in a row, or it seals again
  if (ST.crack && !ST.cracked && G.clock - ST.lastHit > 1600) ST.crack = 0;
  if (G.hearts < ST.hearts) ST.crack = ST.cracked ? 2 : 0;
  ST.hearts = G.hearts;
  if (live && ST.phase === 3 && !ST.run && !ST.vote && ST.road2 && G.hp <= RUN_AT) startRun(G);
}

// ---------- the recap: the two roads the team took ----------

function recapFor(r1, r2) {
  const base = 'After independence, caudillos, army commanders with personally loyal followers, often seized power, and the army made and unmade governments. Constitutions were overturned with each new government. ';
  const one = {
    central: 'Your team took the centralist road, a strong national government with broad powers. In Mexico, Porfirio Diaz imposed strong central rule through repression, but the seeds of revolution were planted, and in 1910 an uprising began the Mexican Revolution. ',
    federal: 'Your team took the federalist road, with regional governments setting policy. In Argentina, local caudillos backed by gauchos ruled each region, until caudillos jealous of Buenos Aires joined liberal exiles and drove the federalist Rosas from power in 1852. '
  }[r1 || 'central'];
  const two = {
    export: 'Then the export boom: railroads, often built with foreign money, linked export regions to the ports. But world prices were set outside Latin America, so the boom was risky.',
    local: 'Then local trade: open ports and cheaper foreign goods helped the port cities and big landowners but damaged local industries, and many local workers lost their livelihoods.'
  }[r2 || 'local'];
  return base + one + two;
}

// ---------- the exported fight ----------

export const caudillo = {
  name: 'The Iron Caudillo',
  phases: 3,
  home: { x: 240, y: 226 },
  area: AREA,
  bossAt: { x: 284, y: 120 },
  teamHp: 0.6,
  boss: null,
  winTitle: 'THE PALACE DOOR CLOSES',
  recap: recapFor('central', 'local'),
  lost: 'The Caudillo holds the palace. Get out of the red lane when he charges, then hit the sash while his horse skids.',
  wonLine: time => `Roads taken: ${NAME[(ST && ST.road1) || 'central']} and ${NAME[(ST && ST.road2) || 'local']}. Time: ${time}`,

  paint(G) {
    const A = G.A;
    A.image(A.bake('cd_plaza', W, H, paintPlaza));
    A.bake('cd_boss', BOSS_W, BOSS_H, paintCaudillo, { outline: true });
    A.bake('cd_rival', 44, 42, paintRival, { outline: true });
    A.bake('cd_paper', 16, 18, paintPaper, { outline: true });
    A.bake('cd_peso', 10, 11, paintPeso, { outline: true });
    A.bake('cd_bean', 8, 11, paintBean, { outline: true });
    A.bake('cd_dart', 13, 7, paintDart, { outline: true });
    A.bake('cd_glow', 48, 48, paintSashHalo);
    for (const k of ['central', 'federal', 'export', 'local']) A.bake('cd_plate_' + k, 48, 24, paintPlate(k), { outline: true });
    A.bake('cd_cart', 34, 22, paintCart, { outline: true });
    A.bake('cd_rail0', RAIL_W, 16, paintRailStrip(false));
    A.bake('cd_rail1', RAIL_W, 16, paintRailStrip(true));
    A.bake('cd_shop', 44, 38, paintWorkshop, { outline: true });
    A.bake('cd_board', 27, 36, paintBoard, { outline: true });
    A.bake('cd_foot', FOOT_W, FOOT_H + 13, paintFoot, { outline: true });
    A.bake('cd_dust', 34, 14, paintDust);
    for (const k of [0, 1, 2, 3]) A.bake('cd_crowd' + k, CROWD_W, CROWD_H, paintCrowd(k), { outline: true });
    const shade = G.add.ellipse(SIDE.R, 200, 120, 14, 0x4a2a3a, 0.42).setDepth(3);
    const body = G.add.image(SIDE.R, 200, 'anim_cd_boss').setOrigin(0.5, FOOT);
    const glow = G.add.image(0, 0, 'anim_cd_glow').setBlendMode(1).setVisible(false);
    const band = G.add.graphics().setDepth(3);
    const mark = G.add.graphics().setDepth(415);
    this.boss = body;
    this.view = { body, shade, glow, band, mark };
    ST = { ...this.view, phase: 1, t: 0, mt: 0, m: 'rest', b: { x: SIDE.R, y: 200, face: -1 }, shots: [], rain: [], rivals: [], shops: [], allies: [], road1: null, road2: null, knocked: 0, hearts: 5, myRh: {}, flash: 0 };
    placeBoss(G);
  },

  start(G) {
    ST = { ...ST, ...this.view, road1: null, road2: null, knocked: 0 };
    // the heroes stand on the dust of the plaza, each with a long evening shadow
    // (the others' heroes copy this picture too)
    const hull = G.hero.list[G.hero.list.length - 1];
    hull.setTexture('anim_cd_dust').setScale(1);
    startPhase(G, G.phase);
  },

  nextPhase(G) {
    clearPhase(G);
    startPhase(G, G.phase);
  },

  // Each phase shows its trick before you have to use it.
  demo(G, done) {
    const n = G.phase;
    let t = 0;
    const at = (ms, fn) => { if (t >= ms && t - 30 < ms) fn(); };
    const say = (ms, line, col = '#ffffff', y = 96) => at(ms, () => floatText(G, 240, y, line, col));
    const length = n === 1 ? 7600 : 4200;
    if (n === 1) { ST.b.x = W + 80; ST.b.y = 200; ST.b.face = -1; }
    else startVote(G, n - 1);
    const ticking = G.time.addEvent({ delay: 30, loop: true, callback: () => {
      t += 30;
      if (n === 1) {
        // he rides in, tears up a constitution, charges down a lane and skids
        if (t < 900) { ST.b.x = W + 80 - (W + 80 - SIDE.R) * (t / 900); ST.b.mode = 'run'; }
        at(900, () => { ST.b.mode = null; sfx.play('crack'); rain(G, 3, [{ x: 140, y: 190 }, { x: 250, y: 236 }, { x: 330, y: 176 }]); burst(G, SIDE.R - 30, 108, 0xf6eedc, 16, 30); });
        say(1000, '"A new constitution every time I take the palace!"', '#ffe27a');
        at(2600, () => { ST.b.x = SIDE.R; startCharge(G, 210); });
        say(2700, 'A red lane means a cavalry charge. Get out of it!', '#ff8a7a', 116);
        say(5200, 'After a charge his horse skids. Hit the gold sash!', '#ffe27a', 116);
        step(G, 30, false);
      } else {
        if (n === 2) {
          say(100, 'FORK IN THE REPUBLIC: stand on a plate to choose', '#ffe27a');
          say(1500, 'CENTRALIST: one strongman, heavy armor. FEDERALIST: rivals in the corners', '#ffffff', 116);
        } else {
          say(100, 'SECOND FORK: how will the country make its money?', '#ffe27a');
          say(1500, 'EXPORT BOOM: fast rail carts, but prices crash. LOCAL TRADE: slow, safe cover', '#ffffff', 116);
        }
        say(2900, 'Solo: stand on one for 2 seconds. Team: most heroes wins', '#9cc4ff', 136);
        drawVote(G, [0, 0]);
        placeBoss(G);
      }
      if (t >= length) {
        ticking.remove();
        if (n === 1) {
          ST.band.clear();
          ST.shots.forEach(s => s.img.destroy()); ST.shots = [];
          setMode('rest'); ST.ch = null; ST.b.x = SIDE.L; ST.b.y = 210; ST.b.face = 1;
          ST.sprayIn = 1400; ST.fanIn = 2200; ST.rainIn = 2600;
          placeBoss(G);
        } else ST.vote.t = 0;
        done();
      }
    } });
  },

  targets(G) {
    if (ST.gone || ST.vote) return [];
    const s = sashAt();
    const open = !!ST.run || ST.m === 'open' || road() === 'local';
    const list = [{ ...s, sash: true, open }];
    ST.rivals.forEach(o => { if (!o.down) list.push({ x: o.x, y: o.y - 22, rival: o, open: true }); });
    return list;
  },

  hit(G, t) {
    if (ST.gone) return;
    if (t.rival) {
      const o = t.rival;
      if (o.down) return;
      ST.myRh[o.id] = (ST.myRh[o.id] || 0) + 1;
      o.flash = 90;
      burst(G, t.x, t.y, 0xffd75e, 6, 14);
      sfx.play('crack');
      if (rivalHits(G, o.id) >= rivalHp(G)) knockRival(G, o);
      return;
    }
    if (!t.sash) return;
    const r = road();
    let dmg;
    if (ST.run) dmg = RUN_DMG * ((ST.road1 || 'central') === 'central' ? 1.5 : 1);
    else if (ST.m !== 'open') {
      dmg = CLOSED[r];
      if (G.clock - ST.clang > 1000) { ST.clang = G.clock; floatText(G, t.x, t.y + 26, r === 'local' ? 'steady trade: -' + dmg : 'CLANG: wait for the skid', r === 'local' ? '#ffb070' : '#c9c4d8', { quick: true }); }
    } else if (r === 'central' && !ST.cracked) {
      ST.crack = G.clock - ST.lastHit < 1600 ? ST.crack + 1 : 1;
      ST.lastHit = G.clock;
      if (ST.crack >= 2) { ST.cracked = true; burst(G, t.x, t.y, 0xc9ccd6, 16, 30); sfx.play('boom'); floatText(G, t.x, t.y + 26, 'ARMOR CRACKED!', '#ffe27a', { quick: true }); }
      else floatText(G, t.x, t.y + 26, 'crack 1 of 2', '#c9c4d8', { quick: true });
      dmg = ST.cracked ? DMG.central * 0.5 : 0;
    } else dmg = DMG[r];
    if (!dmg) { burst(G, t.x, t.y, 0xc9ccd6, 4, 10); sfx.play('crack'); return; }
    ST.flash = 70;
    burst(G, t.x, t.y, 0xffd75e, 10, 24);
    sfx.play('crack');
    if (dmg >= 3) floatText(G, t.x, t.y + 22, '-' + Math.round(dmg), '#ffd75e');
    G.damage(dmg);
  },

  update(G, dt) {
    step(G, dt, true);
  },

  // He drops the sash and runs in through the palace door, and it shuts on him.
  finale(G, done) {
    const r1 = ST.road1 || 'central', r2 = ST.road2 || 'local';
    this.recap = recapFor(r1, r2);
    ST.shots.forEach(s => s.img.destroy()); ST.shots = [];
    ST.rain.forEach(p => { p.g.destroy(); p.img.destroy(); }); ST.rain = [];
    ST.band.clear(); ST.mark.clear();
    ST.gone = true;
    if (!ST.run) startRun(G);
    ST.glow.setVisible(false);
    const f = ST.foot, door = { x: PAL.door, y: PAL.base + 6 };
    const sash = G.add.image(f.x, f.y - 31, 'anim_cd_glow').setScale(0.6).setDepth(250);
    G.tweens.add({ targets: sash, y: f.y + 2, duration: 500, ease: 'Bounce.easeOut' });
    floatText(G, 240, 96, 'He drops the sash and runs for the door...', '#ffe27a');
    sfx.play('whoosh');
    G.tweens.add({ targets: [f, ST.footShade], x: door.x, duration: 1300, delay: 300, ease: 'Sine.easeIn' });
    G.tweens.add({ targets: f, y: door.y, duration: 1300, delay: 300 });
    G.tweens.add({ targets: [f, ST.footShade], alpha: 0, duration: 400, delay: 1500 });
    G.time.delayedCall(1900, () => { sfx.play('boom'); G.cameras.main.shake(300, 0.006); floatText(G, 240, 116, 'The palace door closes on him.', '#ffffff'); });
    G.time.delayedCall(3200, done);
  }
};

// For the watch page's bots.
export const CD = {
  AREA, RAIL, PLATES, FORK, SIDE, RIDE, DMG, CLOSED, RUN_DMG,
  road: () => road(), sash: () => sashAt(), rivalHits: (G, id) => rivalHits(G, id), rivalHp: G => rivalHp(G)
};

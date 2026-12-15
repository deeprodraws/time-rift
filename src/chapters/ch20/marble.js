// Chapter 20's boss, the Marble Warship. A made-up palace boat with no captain,
// only a cold proud voice. It stands for the old order that blocks change.
//  Every phase: each hit on the marble plating adds a glowing crack. When the
//    cracks fill the prow, the boat throws its plates outward in one big ring
//    across the lake (the Backlash). After the blast the wooden hull stands bare
//    for 5 seconds, and only then does it really get hurt. So the skill is when
//    you land the last crack and where you are standing when you do. Dash
//    through the ring and it cannot touch you.
//  1 Crack and strike: slow cannon lines, fans of marble chips, one guard boat.
//  2 It comes back for more (half health): fewer cracks needed, and every
//    Backlash sends a second, slower ring. Guard boats herd heroes toward the hull.
//  3 Running out of marble: the plating no longer grows back whole, so it is
//    always close to breaking. Chip it to one short, back off, provoke it, dash
//    the rings and burst the bare hull.
// Two stone tablets on the shore each show one line (Selim III, Mahmud II).
// History (Stearns ch20): elites who blocked change made reform dangerous
// (chapter20-text.txt 355-357). Selim III's open reforms got him toppled by the
// Janissaries in 1807 (359-365). Mahmud II built a new army in secret, then
// provoked the revolt in 1826 (380-386). Abdul Hamid nullified the constitution
// (478-479). Cixi crushed the 1898 reform, and warship money was reported to go
// into a huge marble boat in the imperial gardens' lake (2121-2136).
// Design: docs/boss-designs/ch20.md.
// 1 to 4 players (src/fight/team.js): the crack count is shared (each hero's
// plating hits, added up), so any hero can provoke the Backlash. The cracks
// needed grow with the team so a big team still has to work for it.

import { W, H } from '../../config.js';
import { rect, poly, oval, blob, curve, stroke, rnd, wash, cloud, onto, mix } from '../../core/anime.js';
import { burst, floatText, txt } from '../../core/ui.js';
import { sfx } from '../../core/sfx.js';

const AREA = { top: 168, bottom: 248 };
const WATER = 146;                       // the boat's waterline
const CORE = { x: 240, y: 122 };         // where the rings start and the bare hull is hit
const RING_Y = 0.5;                      // rings are flat on the water
const PLATES = [{ x: 166, y: 116, prow: true }, { x: 240, y: 112 }, { x: 314, y: 116 }];
const PORTS = [170, 194, 218, 242, 266, 290, 314];
const MOUTH = { x: 118, y: 74 };         // the dragon's mouth on the prow spits chips
const TABLETS = [
  { x: 36, y: 180, who: 'Selim III', line: 'Selim III tried bold reforms, like a new army and navy. The Janissaries saw a threat and toppled him in 1807.' },
  { x: 444, y: 180, who: 'Mahmud II', line: 'Mahmud II built a new army in secret first. Then in 1826 he provoked the Janissaries and crushed them.' }
];
const CHARGE_MS = 1000, BARE_MS = 5000, REGROW_MS = 900;
// what each phase does differently
const P = {
  1: { need: 6, per: 4, rings: 1, carry: 0, gun: 2800, guns: 2, chip: 5200, boats: 1, boatIn: 9000, herd: false, hull: 3.5 },
  2: { need: 5, per: 3, rings: 2, carry: 0, gun: 2400, guns: 3, chip: 4400, boats: 2, boatIn: 7000, herd: true, hull: 3.5 },
  3: { need: 5, per: 3, rings: 2, carry: 0.5, gun: 2200, guns: 3, chip: 4200, boats: 2, boatIn: 7500, herd: true, hull: 4 }
};
export const MB = { PLATE_DMG: 0.6, P, CORE, PLATES, TABLETS, AREA };

const MARBLE = { hi: '#fffffa', base: '#eeeee6', mid: '#d8dcd6', shade: '#b0bcbc', deep: '#849898', vein: '#b8c0bc' };
const GOLD = { base: '#e0a848', hi: '#ffe08a', deep: '#9a6424' };
const WOOD = { base: '#6a4430', light: '#8e6040', dark: '#432a1e', deep: '#24140e' };

// ---------------------------------------------------------------- painting

// A curved palace roof: dark tiles, upturned eaves, a gold ridge.
function roof(c, x, y, w, h, tile = '#2c2c4a', edge = GOLD.base) {
  poly(c, tile, [[x - w / 2 - 6, y + h - 3], [x - w / 2 + 4, y + 2], [x + w / 2 - 4, y + 2], [x + w / 2 + 6, y + h - 3], [x + w / 2 + 2, y + h], [x - w / 2 - 2, y + h]]);
  poly(c, tile, [[x - w / 2 - 9, y + h - 6], [x - w / 2 - 6, y + h - 3], [x - w / 2 - 3, y + h - 1]]);
  poly(c, tile, [[x + w / 2 + 9, y + h - 6], [x + w / 2 + 6, y + h - 3], [x + w / 2 + 3, y + h - 1]]);
  onto(c, () => { for (let k = x - w / 2; k < x + w / 2 + 6; k += 3) rect(c, mix(tile, '#000000', 0.3), k, y + 3, 1, h); });
  rect(c, edge, x - w / 2 - 2, y + h - 1, w + 4, 1);
  rect(c, edge, x - w / 2 + 3, y, w - 6, 2);
}

// A red paper lantern with a gold cap and tassel, and the warm light it throws.
function lantern(c, x, y, s = 1) {
  for (let i = 6; i >= 1; i--) { c.globalAlpha = 0.06; oval(c, '#ffb050', x, y, 4 * s + i * 3, 4 * s + i * 3); }
  c.globalAlpha = 1;
  rect(c, '#2a1010', x, y - 4 * s - 3, 1, 3);
  oval(c, '#9a1a20', x, y, 2.8 * s, 3.4 * s); oval(c, '#e0402c', x - 0.4, y, 2 * s, 2.8 * s); oval(c, '#ffb050', x - 0.6, y - 0.4, 1 * s, 1.6 * s);
  rect(c, GOLD.base, x - 1.5 * s, y - 3.4 * s - 1, 3 * s, 1); rect(c, GOLD.base, x - 1.5 * s, y + 3.4 * s, 3 * s, 1);
  rect(c, GOLD.deep, x, y + 3.4 * s + 1, 1, 2 * s);
}

// a soft round light: rings of a colour at a low alpha
function glow(c, x, y, rx, ry, col, a = 0.06, n = 6) {
  for (let i = n; i >= 1; i--) { c.globalAlpha = a; oval(c, col, x, y, rx * i / n, ry * i / n); }
  c.globalAlpha = 1;
}

// a lantern's light on the water: a warm pool and a broken streak below it
function lightPool(c, r, x, y, len = 22, w = 10) {
  glow(c, x, y + len * 0.4, w * 1.6, len * 0.5, '#ff9a40', 0.05, 5);
  for (let yy = y; yy < y + len; yy += 2) {
    const k = (yy - y) / len;
    if (r() < 0.85 - k * 0.4) rect(c, k < 0.4 ? '#ffd07a' : '#e07a3a', x - 1 - r() * w * (0.3 + k) * 0.5, yy, 2 + r() * w * (0.4 + k * 0.6), 1);
  }
}

// a weeping willow: a dark crown and long hanging strands, moonlit on one side
function willow(c, r, x, y, s = 1, cols = ['#08180f', '#0e2a1c', '#1c4a32']) {
  stroke(c, '#0a0c0c', [[x, y], [x + 1 * s, y - 10 * s], [x - 1 * s, y - 18 * s]], 3 * s, 2 * s);
  blob(c, cols[0], [[x - 14 * s, y - 16 * s], [x - 6 * s, y - 26 * s], [x + 8 * s, y - 26 * s], [x + 15 * s, y - 16 * s], [x, y - 12 * s]]);
  for (let k = -14; k <= 14; k += 1.5) {
    const top = y - 22 * s + Math.abs(k) * 0.5 * s, bot = y - 2 * s + r() * 4 * s - Math.abs(k) * 0.3 * s;
    stroke(c, k > 6 ? cols[2] : (k % 3 ? cols[1] : cols[0]), [[x + k * 0.6 * s, top], [x + k * s, (top + bot) / 2], [x + k * 1.08 * s, bot]], 1);
  }
}

// The imperial garden lake at night: Longevity Hill and its tall tower across the
// water, a long lantern-lit gallery on the shore, hump-back stone bridges, willows,
// lotus leaves, and a full moon laying a pale path down the dark jade water.
function paintLake(c) {
  const r = rnd(7), q = rnd(11);
  // night sky: blue-black, a touch of cold teal low down
  wash(c, ['#02040a', '#040914', '#07101e', '#0b1828', '#102232', '#15303a'], 0, 74);
  for (let i = 0; i < 90; i++) {
    const x = q() * W, y = 18 + q() * 46, b = q();
    rect(c, b < 0.15 ? '#ffffff' : b < 0.5 ? '#c8d8f0' : '#5a6a8a', x, y, 1, 1);
    if (b < 0.05) { rect(c, '#8a9ac0', x - 1, y, 3, 1); rect(c, '#8a9ac0', x, y - 1, 1, 3); rect(c, '#ffffff', x, y, 1, 1); }
  }
  // the full moon and its halo
  const MX = 400, MY = 38;
  glow(c, MX, MY, 44, 40, '#5a8aa8', 0.045, 8);
  glow(c, MX, MY, 20, 20, '#c8e4f0', 0.08, 4);
  oval(c, '#f6f2dc', MX, MY, 10, 10);
  onto(c, () => { oval(c, '#dcd8c0', MX + 3, MY - 2, 3, 2.4); oval(c, '#dcd8c0', MX - 4, MY + 3, 2.4, 2); oval(c, '#e6e2ca', MX + 1, MY + 5, 2, 1.4); oval(c, '#fffef4', MX - 3, MY - 4, 3, 2); });
  // thin clouds, silver where the moon catches them
  cloud(c, 438, 54, 0.55, ['#0a1424', '#162436', '#3a5468'], 4);
  cloud(c, 62, 34, 0.7, ['#060c18', '#0c1626', '#1a2a3e'], 9);
  // far western hills with a small pagoda, pale with distance
  blob(c, '#0f2030', [[300, 74], [340, 58], [380, 54], [420, 60], [460, 50], [500, 60], [500, 74]]);
  rect(c, '#13283a', 461, 38, 4, 14); roof(c, 463, 34, 8, 4, '#13283a', '#2a4456'); roof(c, 463, 41, 10, 4, '#13283a', '#2a4456'); roof(c, 463, 48, 12, 4, '#13283a', '#2a4456');
  blob(c, '#0d1c2a', [[-20, 74], [10, 60], [40, 56], [70, 64], [-20, 70]]);
  // Longevity Hill: a dark hill with the tall tower on top and halls down its face
  blob(c, '#07121c', [[20, 76], [50, 58], [80, 40], [100, 34], [124, 40], [160, 58], [220, 70], [260, 76]]);
  const T = '#050c14', TE = '#3a5a5a';
  rect(c, T, 92, 22, 16, 36);
  roof(c, 100, 14, 16, 8, T, TE); roof(c, 100, 26, 24, 7, T, TE); roof(c, 100, 38, 30, 7, T, TE); roof(c, 100, 50, 36, 7, T, TE);
  rect(c, GOLD.hi, 99, 9, 2, 5);
  for (const [x, y] of [[97, 33], [101, 33], [96, 45], [102, 45]]) { rect(c, '#ffb050', x, y, 2, 3); glow(c, x + 1, y + 1, 5, 5, '#ff9a40', 0.05, 3); }
  for (const [x, w, y] of [[64, 22, 56], [136, 24, 58], [178, 30, 62]]) {
    rect(c, '#061018', x - w / 2, y + 5, w, 72 - y); roof(c, x, y, w, 6, T, '#2a4a4a');
    for (let k = x - w / 2 + 4; k < x + w / 2 - 4; k += 7) if (r() < 0.6) rect(c, '#e09040', k, y + 8, 2, 2);
  }
  // halls along the far shore, mostly dark, a few windows lit
  for (const [x, w, y] of [[24, 36, 60], [230, 30, 62], [300, 44, 60], [350, 30, 63], [430, 40, 61], [476, 24, 62]]) {
    rect(c, '#081420', x - w / 2, y + 6, w, 72 - y); roof(c, x, y, w, 7, '#050c14', '#2e4c50');
    for (let k = x - w / 2 + 4; k < x + w / 2 - 4; k += 8) if (r() < 0.5) rect(c, '#ffb860', k, y + 9, 3, 2);
  }
  // the long gallery on the shore: red posts, a roof, a lantern every few bays
  rect(c, '#0a1218', 0, 62, W, 2); for (let x = 0; x < W; x += 3) rect(c, '#16242a', x, 61, 2, 1);
  for (let x = 2; x < W; x += 8) rect(c, '#4a1418', x, 64, 1, 6);
  for (let x = 10; x < W; x += 24) { rect(c, '#ffb050', x, 66, 2, 2); glow(c, x + 1, 67, 7, 5, '#ff9a40', 0.06, 3); }
  // stone embankment and balustrade, silvered by the moon
  rect(c, '#14222a', 0, 70, W, 4); rect(c, '#3a5258', 0, 70, W, 1);
  for (let x = 0; x < W; x += 5) rect(c, '#2a3e44', x, 68, 2, 2);
  // willows along the shore
  for (const [x, s] of [[14, 0.7], [150, 0.6], [262, 0.65], [336, 0.7], [470, 0.75]]) willow(c, r, x, 74, s);
  // the lake: dark jade, a little lighter near the far shore where the sky shows
  wash(c, ['#17383a', '#123230', '#0e2a28', '#0b2422', '#081e1c', '#061816'], 74, H);
  rect(c, '#2e5a58', 0, 74, W, 1);
  for (let y = 76; y < H; y += 2) {
    const k = (y - 74) / (H - 74);
    for (let x = (y * 5) % 13 - 13; x < W; x += 16 + r() * (30 + k * 70)) {
      const col = k < 0.2 ? (r() < 0.5 ? '#1e4644' : '#24504c') : (r() < 0.6 ? '#0e2e2a' : '#14382f');
      rect(c, col, x, y, 3 + r() * (8 + k * 26), 1);
    }
  }
  // the far gallery's lanterns, stretched down in the still water
  for (let x = 10; x < W; x += 24) for (let y = 76; y < 90; y += 2) if (r() < 0.6) rect(c, y < 82 ? '#e09040' : '#a0602c', x - 1 + r() * 2, y, 2 + r() * 2, 1);
  // a pale glow on the water around the white ship, so it stands out from the dark
  glow(c, 240, 118, 150, 46, '#5a9a90', 0.035, 7);
  glow(c, 240, 150, 120, 16, '#a8d8cc', 0.05, 4);
  // the moon's path on the water, widening toward the heroes
  for (let y = 76; y < H; y += 2) {
    const k = (y - 76) / (H - 76), half = 5 + k * 22;
    for (let n = 0; n < 2 + k * 3; n++) if (r() < 0.75 - k * 0.35) {
      const x = MX - half + r() * half * 2;
      rect(c, k < 0.35 && r() < 0.35 ? '#e8f4e8' : k < 0.3 ? '#8ab8ac' : k < 0.6 ? '#3e7a6e' : '#245248', x, y, 2 + r() * (4 + k * 8), 1);
    }
  }
  // hump-back stone bridges on each side, each with its arch and its reflection
  for (const side of [-1, 1]) {
    const mid = side < 0 ? 59 : W - 59, half = 60, base = 98, peak = 72;
    const deck = x => base - (base - peak) * Math.max(0, Math.cos((x - mid) / half * Math.PI / 2)) ** 1.2;
    // the reflection first: a dark eye under the arch, and the bridge's pale echo
    oval(c, '#0a1c1c', mid, base + 1, 32, 14);
    for (let y = base; y < base + 14; y += 2) for (let x = mid - half; x < mid + half; x += 3 + r() * 5) if (r() < 0.5 && Math.abs(x - mid) > 30) rect(c, '#2a4a4a', x, y, 2 + r() * 3, 1);
    for (let x = mid - half; x <= mid + half; x++) {
      const t = deck(x);
      rect(c, '#56706e', x, t, 1, base - t + 1);
      rect(c, '#c8dcd8', x, t, 1, 1); rect(c, '#8aa4a0', x, t + 1, 1, 1); rect(c, '#3a5050', x, t + 3, 1, 1);
      if (x % 7 === 0) rect(c, '#46605e', x, t + 4, 1, base - t - 4);
    }
    // the arch opening: the far water seen through it, a little moonlight on its rim
    oval(c, '#30484a', mid, base, 33, 18); oval(c, '#071616', mid, base, 30, 16); rect(c, '#123030', mid - 30, base, 60, 1);
    for (let y = base - 12; y < base; y += 2) for (let x = mid - 24; x < mid + 24; x += 5 + r() * 6) if (r() < 0.4) rect(c, Math.abs(x - MX) < 8 ? '#8ab8ac' : '#173634', x, y, 2 + r() * 4, 1);
    for (let k = -1; k <= 1; k += 0.05) { const a = k * Math.PI / 2; rect(c, '#9ab8b4', mid + Math.sin(a) * 33, base - Math.cos(a) * 18, 1, 1); }
    // stone voussoirs around the arch
    for (let k = -0.9; k <= 0.9; k += 0.15) { const a = k * Math.PI / 2; rect(c, '#24383a', mid + Math.sin(a) * 32, base - Math.cos(a) * 17, 1, 1); }
    // the white railing along the hump, then lanterns on its posts
    for (let x = mid - half + 3; x <= mid + half - 3; x += 6) { const t = deck(x); rect(c, '#a8bcbc', x, t - 4, 1, 4); rect(c, '#dce8e4', x, t - 5, 1, 1); }
    for (let x = mid - half; x <= mid + half; x++) rect(c, '#9ab0b0', x, deck(x) - 3, 1, 1);
    for (const dx of [-36, 0, 36]) {
      const x = mid + dx, t = deck(x);
      lantern(c, x, t - 10, 0.9);
      lightPool(c, r, x, base + 2, 16, 6);
    }
  }
  // the boat's mooring: a stone quay behind it
  rect(c, '#1e3234', 150, 140, 180, 6); rect(c, '#4a6664', 150, 140, 180, 1);
  // two shore pavilions with stone landings, where the tablets stand
  for (const side of [-1, 1]) {
    const cx = side < 0 ? 36 : W - 36;
    // lantern light pooled on the water below the landing
    for (const dx of [-18, 18]) lightPool(c, r, cx + dx, 196, 30, 12);
    // landing: steps down into the water, warm where the lanterns light it
    poly(c, '#3e4c4a', [[cx - 40, 160], [cx + 40, 160], [cx + 44, 192], [cx - 44, 192]]);
    poly(c, '#7a8a84', [[cx - 40, 160], [cx + 40, 160], [cx + 41, 164], [cx - 41, 164]]);
    for (let k = 0; k < 3; k++) { rect(c, '#56645e', cx - 42 - k, 170 + k * 8, 84 + k * 2, 2); rect(c, '#263232', cx - 42 - k, 176 + k * 8, 84 + k * 2, 2); }
    onto(c, () => {
      poly(c, '#28343a', side < 0 ? [[cx + 10, 160], [cx + 44, 160], [cx + 44, 192], [cx + 14, 192]] : [[cx - 44, 160], [cx - 10, 160], [cx - 14, 192], [cx - 44, 192]]);
      for (const dx of [-18, 18]) glow(c, cx + dx, 168, 22, 14, '#ffa050', 0.07, 4);
    });
    rect(c, '#142022', cx - 46, 192, 92, 3);
    // the pavilion: red posts, a white balustrade, a double roof of dark green tiles
    for (const dx of [-24, -8, 8, 24]) { rect(c, '#7a1c24', cx + dx - 2, 128, 4, 34); rect(c, '#c8403a', cx + dx - 2, 128, 1, 34); }
    rect(c, '#3a1418', cx - 28, 128, 56, 4);
    for (let x = cx - 26; x < cx + 26; x += 4) rect(c, '#9aaca8', x, 152, 2, 8);
    rect(c, '#d0dcd8', cx - 28, 151, 56, 2);
    roof(c, cx, 116, 58, 13, '#12302a', GOLD.base);
    roof(c, cx, 104, 36, 10, '#12302a', GOLD.base);
    onto(c, () => { rect(c, '#2a5a4c', cx - 28, 104, 56, 1); rect(c, '#2a5a4c', cx - 16, 92, 32, 1); });
    rect(c, GOLD.hi, cx - 1, 98, 2, 6);
    // warm light on the underside of the roof from the lanterns
    onto(c, () => glow(c, cx, 130, 30, 6, '#ff9a40', 0.08, 3));
    lantern(c, cx - 18, 137, 1.3); lantern(c, cx + 18, 137, 1.3);
  }
  // lotus leaves, a few closed buds and one open flower, kept to the edges
  const lotus = (x, y, s) => {
    oval(c, '#071612', x + 1, y + 1, 8 * s, 3 * s);
    oval(c, '#1a4a30', x, y, 8 * s, 3 * s); oval(c, '#2a6440', x - 1, y - 0.5, 6 * s, 2 * s);
    poly(c, '#0b2422', [[x, y], [x + 7 * s, y - 1], [x + 7 * s, y + 1]]);
    rect(c, '#123a26', x - 3 * s, y, 5 * s, 1);
  };
  for (const [x, y, s] of [[92, 214, 1], [112, 220, 0.6], [124, 246, 0.8], [74, 258, 0.9], [20, 236, 0.8], [366, 222, 1], [350, 230, 0.6], [400, 252, 0.9], [452, 240, 0.8], [210, 262, 0.7], [290, 186, 0.6], [180, 194, 0.6], [432, 214, 0.6]]) lotus(x, y, s);
  for (const [x, y] of [[96, 210], [370, 218], [404, 248]]) { stroke(c, '#1a4a30', [[x, y + 4], [x, y - 2]], 1); oval(c, '#e88aa0', x, y - 4, 2, 3); rect(c, '#ffd0dc', x - 1, y - 6, 1, 2); }
  oval(c, '#f0a0b4', 26, 232, 4, 2); oval(c, '#ffd8e0', 26, 231, 2, 1.4); rect(c, '#ffe08a', 26, 231, 1, 1);
  // near willow branches hanging into the top corners, closest of all
  for (const side of [-1, 1]) for (let k = 0; k < 16; k++) {
    const x0 = side < 0 ? -6 + k * 3 : W + 6 - k * 3, len = 46 - k * 2.4 + r() * 10, sway = side * (4 + r() * 4);
    stroke(c, k % 4 === 3 ? '#1c4a32' : k % 2 ? '#0c2618' : '#071a10', [[x0, 18], [x0 + sway * 0.4, 18 + len * 0.5], [x0 + sway, 18 + len]], 1);
    for (let y = 22; y < 18 + len; y += 4) if (r() < 0.6) rect(c, k % 3 ? '#123822' : '#24583a', x0 + sway * (y - 18) / len - 1, y, 2, 1);
  }
}

// The Marble Warship. mode 0: full marble. 1: plates off, the hollow wooden
// hull. 2: marble grown back with holes in it (phase 3).
const HULL = [[128, 90], [150, 100], [330, 100], [352, 92], [348, 112], [336, 134], [312, 146], [168, 146], [146, 134], [134, 114]];
const PANELS = [];
for (const [y0, y1] of [[103, 121], [124, 139]]) for (let x = 146; x < 340; x += 22) PANELS.push([x, y0, 22, y1 - y0]);

function dragonHead(c, M, eye = true) {
  // the neck rises from the prow, the head looks out over the lake
  stroke(c, M.shade, [[146, 100], [134, 90], [128, 80], [126, 70]], 9, 6);
  stroke(c, M.base, [[146, 98], [134, 88], [128, 78], [126, 70]], 6, 4);
  for (let k = 0; k < 4; k++) rect(c, GOLD.base, 128 + k * 4, 78 + k * 5, 3, 1);
  blob(c, M.mid, [[106, 70], [114, 62], [126, 60], [134, 64], [134, 74], [124, 78], [112, 78]]);
  onto(c, () => { blob(c, M.hi, [[110, 66], [118, 62], [128, 62], [124, 67], [112, 70]]); rect(c, M.deep, 106, 74, 30, 6); });
  poly(c, '#3a1c2a', [[104, 72], [116, 72], [114, 78], [106, 76]]);   // open jaw
  rect(c, M.hi, 106, 72, 2, 2); rect(c, M.hi, 112, 72, 2, 2);
  stroke(c, GOLD.base, [[128, 62], [136, 52], [140, 50]], 2, 1); stroke(c, GOLD.base, [[124, 61], [128, 50], [132, 46]], 2, 1);   // horns
  stroke(c, GOLD.hi, [[112, 78], [108, 84], [102, 86]], 1);           // whiskers
  stroke(c, GOLD.hi, [[116, 78], [114, 86], [110, 90]], 1);
  for (let k = 0; k < 4; k++) poly(c, M.shade, [[130 + k * 3, 64], [136 + k * 3, 62], [134 + k * 3, 68]]);   // mane
  if (eye) { oval(c, '#ffffff', 119, 66, 2.6, 2); oval(c, '#6ae0d8', 119, 66, 1.6, 1.4); rect(c, '#0a2a2a', 119, 66, 1, 1); }
}

function dragonTail(c, M) {
  stroke(c, M.shade, [[330, 100], [346, 90], [354, 76], [350, 66], [342, 64]], 7, 3);
  stroke(c, M.base, [[330, 98], [346, 88], [352, 76], [349, 68]], 4, 2);
  poly(c, GOLD.base, [[340, 62], [346, 58], [344, 66]]);
}

// The deck rail: little marble dragons' backs and gold-capped posts.
function dragonRail(c, M) {
  rect(c, M.shade, 146, 92, 186, 2); rect(c, M.hi, 146, 91, 186, 1);
  for (let x = 148; x < 330; x += 8) { rect(c, M.mid, x, 92, 2, 8); rect(c, GOLD.base, x, 90, 2, 2); }
  for (let x = 150; x < 328; x += 16) { stroke(c, M.base, [[x, 96], [x + 4, 94], [x + 8, 96]], 1); }
}

function deckhouse(c, M, glow = true) {
  // the lower hall with arched windows and the cold light inside
  rect(c, M.mid, 174, 70, 132, 22);
  onto(c, () => { rect(c, M.hi, 174, 70, 6, 22); rect(c, M.shade, 290, 70, 16, 22); rect(c, M.shade, 174, 88, 132, 4); });
  for (let x = 182; x < 300; x += 14) {
    rect(c, M.shade, x - 1, 74, 10, 14); oval(c, M.shade, x + 4, 74, 5, 4);
    rect(c, glow ? '#24525a' : '#0c1a1c', x, 76, 8, 12); oval(c, glow ? '#24525a' : '#0c1a1c', x + 4, 76, 4, 3);
    if (glow) { rect(c, '#8ad8d0', x + 1, 80, 2, 7); rect(c, '#d4fff4', x + 1, 80, 1, 3); }
  }
  for (let x = 178; x < 306; x += 14) { rect(c, M.hi, x, 70, 2, 20); rect(c, M.shade, x + 2, 70, 1, 20); }
  rect(c, GOLD.base, 172, 69, 136, 2);
  roof(c, 240, 56, 142, 14, '#d8d4ce', GOLD.base);
  onto(c, () => { for (let x = 160; x < 320; x += 3) rect(c, '#b8b4b8', x, 58, 1, 12); rect(c, '#ffffff', 170, 58, 140, 2); });
  // the upper pavilion
  rect(c, M.mid, 208, 40, 64, 16);
  onto(c, () => { rect(c, M.hi, 208, 40, 4, 16); rect(c, M.shade, 262, 40, 10, 16); });
  for (let x = 214; x < 266; x += 10) { rect(c, glow ? '#1e4a52' : '#0c1a1c', x, 44, 6, 10); if (glow) rect(c, '#8ad8d0', x + 1, 46, 1, 6); }
  roof(c, 240, 28, 76, 12, '#d8d4ce', GOLD.base);
  onto(c, () => { for (let x = 196; x < 286; x += 3) rect(c, '#b8b4b8', x, 30, 1, 10); rect(c, '#ffffff', 206, 30, 68, 2); });
  rect(c, GOLD.base, 238, 21, 4, 7); oval(c, GOLD.hi, 240, 21, 3, 3);
}

// planks and ribs: what was always under the marble
function woodHull(c) {
  poly(c, WOOD.base, HULL);
  onto(c, () => {
    for (let y = 100; y < 148; y += 5) { rect(c, WOOD.dark, 120, y, 240, 1); rect(c, WOOD.light, 120, y + 1, 240, 1); }
    for (let x = 130; x < 360; x += 19) for (let y = 101; y < 146; y += 10) rect(c, WOOD.deep, x + ((y / 10) % 2) * 9, y, 1, 4);
    poly(c, WOOD.dark, [[240, 100], [352, 92], [348, 112], [336, 134], [312, 146], [260, 146]]);
    rect(c, WOOD.deep, 120, 138, 240, 8);
  });
}

function hollow(c, x, y, w, h) {
  // a dark gap in the planks with the ribs showing through
  blob(c, '#120a0c', [[x, y + h * 0.2], [x + w * 0.3, y], [x + w * 0.8, y + 2], [x + w, y + h * 0.5], [x + w * 0.7, y + h], [x + w * 0.2, y + h * 0.9]]);
  for (let k = x + 4; k < x + w - 2; k += 7) { rect(c, WOOD.light, k, y + 1, 2, h - 2); rect(c, WOOD.dark, k + 2, y + 1, 1, h - 2); }
  rect(c, '#2a1810', x + 2, y + h / 2, w - 4, 1);
}

const paintShip = mode => c => {
  const M = MARBLE;
  if (mode === 1) {
    // plates off: a plain wooden boat, hollow inside, frame posts where the halls were
    for (const x of [176, 208, 240, 272, 304]) { rect(c, WOOD.dark, x - 2, 44, 4, 56); rect(c, WOOD.light, x - 2, 44, 1, 56); }
    for (const y of [46, 70]) { rect(c, WOOD.dark, 172, y, 136, 3); rect(c, WOOD.light, 172, y, 136, 1); }
    stroke(c, WOOD.dark, [[176, 70], [208, 46]], 2); stroke(c, WOOD.dark, [[304, 70], [272, 46]], 2);
    rect(c, WOOD.base, 226, 74, 14, 18); rect(c, WOOD.light, 226, 74, 14, 2);   // a hanging board
    stroke(c, WOOD.dark, [[148, 100], [136, 90], [132, 80]], 4, 3);           // the stump of the dragon
    rect(c, WOOD.dark, 146, 94, 186, 2);
    for (let x = 150; x < 330; x += 12) rect(c, WOOD.light, x, 94, 2, 6);
    woodHull(c);
    hollow(c, 160, 106, 40, 20); hollow(c, 218, 110, 46, 24); hollow(c, 282, 104, 38, 22); hollow(c, 190, 128, 30, 12);
    // a few marble shards still cling to the edges
    for (const [x, y] of [[150, 101], [206, 101], [264, 101], [318, 101], [142, 128], [334, 126], [300, 138]]) {
      poly(c, MARBLE.base, [[x, y], [x + 7, y], [x + 5, y + 4], [x + 1, y + 5]]); rect(c, MARBLE.hi, x, y, 6, 1);
    }
    onto(c, () => { for (let y = 98; y < 148; y++) { c.globalAlpha = 0.35 * (y - 98) / 50; rect(c, '#06161a', 0, y, W, 1); } c.globalAlpha = 1; });
    return;
  }
  deckhouse(c, M, true);
  dragonTail(c, M);
  dragonRail(c, M);
  poly(c, M.base, HULL);
  onto(c, () => {
    // carved marble plates, each one bevelled: lit top and left, shade below
    for (const [x, y, w, h] of PANELS) {
      rect(c, M.base, x, y, w, h);
      rect(c, M.hi, x, y, w, 1); rect(c, M.hi, x, y, 1, h);
      rect(c, M.shade, x, y + h - 1, w, 1); rect(c, M.shade, x + w - 1, y, 1, h);
      stroke(c, M.vein, [[x + 3, y + 4], [x + 9, y + 7], [x + 14, y + 5]], 1);
    }
    poly(c, M.shade, [[250, 100], [352, 92], [348, 112], [336, 134], [312, 146], [270, 146]]);
    for (const [x, y, w, h] of PANELS) if (x > 260) { rect(c, M.deep, x + w - 1, y, 1, h); rect(c, M.mid, x, y, w, 1); }
    poly(c, M.hi, [[128, 90], [150, 100], [158, 100], [146, 132], [134, 114]]);
    rect(c, '#5a7270', 120, 141, 240, 6);   // wet stone at the waterline
  });
  // gold trim: the deck edge, a band below the guns, the waterline
  rect(c, GOLD.base, 146, 100, 190, 3); rect(c, GOLD.hi, 146, 100, 190, 1);
  stroke(c, GOLD.base, [[138, 121], [342, 121]], 2); stroke(c, GOLD.deep, [[144, 123], [340, 123]], 1);
  stroke(c, GOLD.base, [[150, 139], [334, 139]], 1);
  for (let x = 152; x < 336; x += 12) rect(c, GOLD.hi, x, 121, 2, 1);
  // gun ports with gold frames and dark muzzles
  for (const x of PORTS) {
    rect(c, GOLD.deep, x - 6, 106, 12, 11); rect(c, GOLD.base, x - 5, 106, 10, 1);
    rect(c, '#1a1020', x - 4, 108, 8, 8);
    oval(c, '#3a3a4c', x, 112, 3, 3); oval(c, '#0a0610', x, 112, 1.6, 1.6);
  }
  dragonHead(c, M);
  // moonlight: cold silver from above, deep jade shade down to the water,
  // and a dark band under each roof's eaves
  onto(c, () => {
    for (let y = 10; y < 70; y++) { c.globalAlpha = 0.14 * (1 - y / 70); rect(c, '#e8fbff', 0, y, W, 1); }
    for (let y = 98; y < 148; y++) { c.globalAlpha = 0.42 * (y - 98) / 50; rect(c, '#1e4a50', 0, y, W, 1); }
    c.globalAlpha = 0.35;
    rect(c, '#2e4e54', 174, 70, 132, 4); rect(c, '#2e4e54', 208, 40, 64, 3);
    for (let y = 74; y < 92; y++) { c.globalAlpha = 0.25 * (y - 74) / 18; rect(c, '#3a6066', 172, y, 136, 1); }
    c.globalAlpha = 1;
  });
  if (mode === 2) {
    // phase 3: the marble came back thin, with wood showing where plates are missing
    for (const i of [1, 4, 6, 9, 12, 15]) {
      const [x, y, w, h] = PANELS[i];
      if (!x) continue;
      rect(c, WOOD.base, x + 1, y + 1, w - 2, h - 2);
      for (let yy = y + 2; yy < y + h - 1; yy += 4) rect(c, WOOD.dark, x + 1, yy, w - 2, 1);
      rect(c, '#24140e', x + 5, y + 4, w - 10, 3);
    }
  }
};

// its reflection in the still water (no outline, drawn faint)
const paintReflection = mode => c => {
  const r = rnd(3);
  const cols = mode === 1 ? ['#5a3a2a', '#3a2418'] : ['#eef8f2', '#a8c8c0'];
  for (let y = 0; y < 26; y++) {
    const half = 98 - y * 2.6;
    for (let x = 120 - half; x < 120 + half; x += 4 + r() * 8) if (r() < 0.75 - y * 0.02) rect(c, y % 3 ? cols[1] : cols[0], x, y, 2 + r() * 8, 1);
  }
};

// The guard boats: low black-and-red lacquer boats with a canopy and a lantern.
// Long, dark and warm, so they read against the blue water and the white ship.
const paintGuard = c => {   // faces right
  rect(c, '#e8f0ff', 6, 21, 30, 1); rect(c, '#7aa0c0', 9, 22, 24, 1);
  stroke(c, '#1a0c10', [[30, 16], [30, 2]], 1);
  oval(c, '#ffd060', 30, 3, 2.5, 3); oval(c, '#ff8a2a', 30, 3, 1.4, 2);
  // a small black canopy over the oarsman
  poly(c, '#141018', [[10, 8], [24, 8], [26, 11], [8, 11]]); rect(c, GOLD.base, 8, 11, 18, 1);
  rect(c, '#2a2230', 11, 11, 1, 5); rect(c, '#2a2230', 23, 11, 1, 5);
  rect(c, '#2a3a78', 15, 11, 5, 5); oval(c, '#d8a478', 17.5, 10, 2, 2);
  stroke(c, '#c89060', [[20, 15], [27, 21]], 1);
  // the long hull, raised at both ends, red lacquer over black
  poly(c, '#1a0c10', [[1, 12], [5, 15], [36, 15], [41, 11], [38, 19], [33, 21], [8, 21], [3, 18]]);
  onto(c, () => { rect(c, '#c4202a', 0, 15, 42, 3); rect(c, '#ff5a4a', 0, 15, 42, 1); for (let x = 6; x < 36; x += 5) rect(c, GOLD.hi, x, 18, 1, 1); });
  poly(c, '#c4202a', [[40, 9], [43, 8], [41, 13]]);
};

// what each hero stands on: a little floating stone platform with a gold rim
const paintFloat = c => {
  oval(c, '#e8f8ff', 17, 11, 15, 2);
  oval(c, '#6a3a1a', 17, 8, 15, 5);
  oval(c, '#e0c494', 17, 6, 14, 4);
  onto(c, () => { oval(c, '#f8e8c0', 13, 5, 8, 2); rect(c, '#d89a38', 0, 9, 34, 2); rect(c, '#ffe08a', 0, 9, 34, 1); });
  for (let x = 6; x < 30; x += 6) rect(c, '#b89a6c', x, 6, 1, 1);
};

const paintChip = c => {
  poly(c, MARBLE.base, [[1, 3], [4, 0], [7, 2], [6, 6], [2, 6]]);
  rect(c, MARBLE.hi, 2, 2, 2, 1); rect(c, MARBLE.shade, 3, 5, 3, 1);
};

const paintTablet = lit => c => {
  poly(c, '#3a3a4a', [[2, 26], [22, 26], [20, 22], [4, 22]]);           // base
  rect(c, '#5a6070', 5, 4, 14, 19); oval(c, '#5a6070', 12, 5, 7, 4);
  onto(c, () => { rect(c, '#8a90a0', 5, 2, 3, 21); rect(c, '#3e4252', 16, 2, 3, 21); });
  for (let y = 8; y < 21; y += 3) rect(c, lit ? '#ffd75e' : '#9a8a5a', 8, y, 8, 1);
  rect(c, lit ? '#ffe9a0' : '#a89870', 10, 5, 4, 1);
};

// ---------------------------------------------------------------- the fight

let ST;
const ringD = (x, y) => Math.hypot(x - CORE.x, (y - CORE.y) / RING_Y);

const need = G => P[ST.phase].need + P[ST.phase].per * (G.teamSize() - 1);
// every plating hit by the whole team in this phase
const totalCracks = G => ST.cr + G.theirs('cr').reduce((a, n) => a + (+n || 0), 0);
const cracks = G => Math.max(0, totalCracks(G) - ST.base);

function setShip(mode) {
  ST.ship.setTexture('anim_mb_ship' + mode);
  ST.refl.setTexture(mode === 1 ? 'anim_mb_refl1' : 'anim_mb_refl0');
  ST.mode = mode;
}

// ---------- cracks ----------

// A dozen fixed crack paths, most of them on the prow, so you can see it filling.
const CRACKS = (() => {
  const r = rnd(20), list = [];
  for (let i = 0; i < 14; i++) {
    const prow = i < 9;
    let x = prow ? 140 + r() * 60 : 200 + r() * 130, y = 104 + r() * 34;
    const pts = [[x, y]];
    for (let k = 0; k < 4; k++) { x += (r() - 0.3) * 14; y += (r() - 0.5) * 10; pts.push([Math.round(x), Math.round(Math.max(102, Math.min(142, y)))]); }
    list.push(pts);
  }
  return list;
})();

function drawCracks(G) {
  const g = ST.crackG;
  g.clear();
  if (ST.state === 'bare' || ST.state === 'sunk') return;
  const k = ST.state === 'charge' ? 1 : Math.min(1, cracks(G) / need(G));
  const n = Math.round(CRACKS.length * k);
  const hot = ST.state === 'charge' ? (Math.floor(G.clock / 70) % 2 ? 0xffffff : 0xff6a4a) : 0xffb060;
  for (let i = 0; i < n; i++) {
    const pts = CRACKS[i];
    g.lineStyle(3, 0xff8a3a, 0.35);
    g.beginPath(); g.moveTo(pts[0][0], pts[0][1]); pts.slice(1).forEach(p => g.lineTo(p[0], p[1])); g.strokePath();
    g.lineStyle(1, hot, 1);
    g.beginPath(); g.moveTo(pts[0][0], pts[0][1]); pts.slice(1).forEach(p => g.lineTo(p[0], p[1])); g.strokePath();
  }
  // the prow glows hotter as it fills
  ST.glow.setAlpha(ST.state === 'charge' ? 0.5 + 0.3 * Math.sin(G.clock / 40) : k * 0.35).setScale(1 + k * 0.4);
}

// ---------- the Backlash ----------

function charge(G) {
  ST.state = 'charge';
  ST.left = CHARGE_MS;
  sfx.play('alert');
  floatText(G, 170, 84, 'BACKLASH!', '#ff8a6a');
  G.cameras.main.shake(CHARGE_MS, 0.003);
}

function blast(G) {
  ST.state = 'bare';
  ST.left = BARE_MS;
  ST.blasts++;
  setShip(1);
  sfx.play('boom');
  G.cameras.main.shake(300, 0.012);
  G.cameras.main.flash(200, 255, 250, 240);
  burst(G, CORE.x, CORE.y, 0xf4f0ff, 26, 70);
  const rings = P[ST.phase].rings;
  ST.rings.push({ r: 30, v: 120, hit: false, col: 0xf4f0ff });
  if (rings > 1) ST.rings.push({ r: 30, v: 78, wait: 650, hit: false, col: 0xffb4a0 });
  floatText(G, CORE.x, CORE.y - 50, 'The hull is bare!', '#ffd75e');
}

function regrow(G) {
  ST.state = 'regrow';
  ST.left = REGROW_MS;
  sfx.play('bad');
}

function plated(G) {
  ST.state = 'plated';
  const thin = ST.phase === 3;
  setShip(thin ? 2 : 0);
  // in phase 3 the plating keeps part of its cracks: it never grows back whole
  ST.base = totalCracks(G) - (thin ? Math.ceil(need(G) * P[3].carry) : 0);
  if (thin && !ST.thinSaid) { ST.thinSaid = true; floatText(G, CORE.x, 84, 'The marble grows back thin', '#c9c4d8'); }
}

function stepCycle(G, dt) {
  if (ST.state === 'plated') {
    if (cracks(G) >= need(G)) charge(G);
    return;
  }
  ST.left -= dt;
  if (ST.state === 'charge' && ST.left <= 0) blast(G);
  else if (ST.state === 'bare' && ST.left <= 0) regrow(G);
  else if (ST.state === 'regrow' && ST.left <= 0) plated(G);
}

function stepRings(G, dt) {
  const g = ST.ringG;
  g.clear();
  const me = G.hero, d = ringD(me.x, me.y);
  ST.rings = ST.rings.filter(ring => {
    if (ring.wait > 0) { ring.wait -= dt; if (ring.wait <= 0) sfx.play('whoosh'); return true; }
    ring.r += ring.v * dt / 1000;
    if (ring.r > 380) return false;
    const a = Math.max(0, 1 - ring.r / 400);
    g.lineStyle(7, ring.col, 0.18 * a + 0.08).strokeEllipse(CORE.x, CORE.y, ring.r * 2, ring.r * 2 * RING_Y);
    g.lineStyle(2, ring.col, 0.95).strokeEllipse(CORE.x, CORE.y, ring.r * 2, ring.r * 2 * RING_Y);
    // flying marble plates along the ring
    for (let k = 0; k < 22; k++) {
      const t = k / 22 * Math.PI * 2 + ring.r / 90;
      const x = CORE.x + Math.cos(t) * ring.r, y = CORE.y + Math.sin(t) * ring.r * RING_Y;
      if (y < 24) continue;
      g.fillStyle(0x24122a, 1).fillRect(x - 3, y - 2, 6, 5);
      g.fillStyle(k % 3 ? 0xece8e0 : 0xffffff, 1).fillRect(x - 2, y - 1, 4, 3);
    }
    // a hero the ring passes over is caught, unless they dash through it
    if (!ring.hit && Math.abs(ring.r - d) < 8 && !G.down && !ST.demoing) {
      if (G.dashFor > 0) { ring.hit = true; if (!ST.dodgeSaid) { ST.dodgeSaid = true; floatText(G, me.x, me.y - 30, 'through!', '#8ade6a'); } }
      else if (G.safeFor <= 0) {
        ring.hit = true;
        const before = G.hearts;
        G.hurt();
        if (G.hearts < before || G.down) { ST.caught = true; G.mine('cg', 1); }
      }
    }
    return true;
  });
}

// ---------- the boat's guns ----------

function volley(G) {
  const h = G.hero, n = P[ST.phase].guns;
  const near = PORTS.slice().sort((a, b) => Math.abs(a - h.x) - Math.abs(b - h.x)).slice(0, n);
  near.forEach((px, i) => {
    const x = Phaser.Math.Clamp(h.x + (i - (n - 1) / 2) * 30, 16, W - 16), y = Phaser.Math.Clamp(h.y + (i % 2 ? -10 : 6), AREA.top, AREA.bottom);
    G.shell(px, 112, x, y, 1000);
  });
}

function chips(G) {
  const h = G.hero, a0 = Math.atan2(h.y - MOUTH.y, h.x - MOUTH.x);
  ST.mouthFlash = 500;
  G.time.delayedCall(500, () => {
    if (!ST || ST.state !== 'plated' || G.over) return;
    sfx.play('crack');
    for (let k = -2; k <= 2; k++) {
      const a = a0 + k * 0.2;
      ST.chips.push({ x: MOUTH.x, y: MOUTH.y, vx: Math.cos(a) * 92, vy: Math.sin(a) * 92, img: G.add.image(MOUTH.x, MOUTH.y, 'anim_mb_chip').setDepth(300) });
    }
  });
}

function stepChips(G, dt) {
  const h = G.hero;
  ST.chips = ST.chips.filter(c => {
    c.x += c.vx * dt / 1000; c.y += c.vy * dt / 1000;
    c.img.setPosition(c.x, c.y).setAngle(G.clock / 3);
    if (Math.hypot(c.x - h.x, c.y - (h.y - 8)) < 9 && !ST.demoing) { G.hurt(); c.img.destroy(); return false; }
    if (c.x < -10 || c.x > W + 10 || c.y > H + 10) { c.img.destroy(); return false; }
    return true;
  });
}

// ---------- guard boats ----------

function addBoat(G) {
  const left = Math.random() < 0.5;
  const img = G.add.image(left ? -20 : W + 20, 230 + Math.random() * 16, 'anim_mb_guard').setFlipX(!left);
  ST.boats.push({ img, hp: 2, cool: 0 });
}

function stepBoats(G, dt) {
  const heroes = G.heroes(), me = G.hero, herd = P[ST.phase].herd;
  ST.boats.forEach(b => {
    const prey = heroes.sort((p, q) => Math.hypot(p.x - b.img.x, p.y - b.img.y) - Math.hypot(q.x - b.img.x, q.y - b.img.y))[0];
    b.cool -= dt;
    if (!prey) return;
    // herders come at you from below, to push you up toward the hull
    const to = herd ? { x: prey.x, y: Math.min(AREA.bottom + 6, prey.y + 20) } : prey;
    const dx = to.x - b.img.x, dy = to.y - b.img.y, d = Math.hypot(dx, dy) || 1;
    const v = (herd ? 40 : 30) * dt / 1000;
    if (d > 3) { b.img.x += dx / d * Math.min(v, d); b.img.y += dy / d * Math.min(v, d); }
    b.img.setFlipX(dx < 0).setDepth(b.img.y);
    const mx = me.x - b.img.x, my = me.y - b.img.y, md = Math.hypot(mx, my);
    if (prey.me && herd && md < 30 && me.y > b.img.y - 30 && !G.down) {
      me.y = Phaser.Math.Clamp(me.y - 34 * dt / 1000, AREA.top, AREA.bottom);
      if (!ST.herdSaid) { ST.herdSaid = true; floatText(G, me.x, me.y - 30, 'herded to the hull!', '#ff8a7a'); }
    }
    if (md < 13 && b.cool <= 0 && !G.down) { b.cool = 1400; G.hurt(); b.img.y += 24; }
  });
}

// ---------- the tablets ----------

function stepTablets(G) {
  const h = G.hero;
  ST.tablets.forEach(t => {
    const on = Math.abs(h.x - t.x) < 20 && Math.abs(h.y - (t.y + 6)) < 16;
    if (on && !t.on) {
      t.read = true;
      t.img.setTexture('anim_mb_tablet1');
      sfx.play('ok');
      say(G, t.line);
    }
    t.on = on;
  });
}

// one line at the top of the lake, then it fades
function say(G, line) {
  if (ST.note) { ST.note.destroy(); ST.noteBack.destroy(); }
  ST.note = txt(G, W / 2, 42, line, { size: 12, ox: 0.5, wrap: 420, align: 'center', color: '#ffe9a0' }).setDepth(425);
  ST.noteBack = G.add.rectangle(W / 2, 42 + (ST.note.height || 12) / 2, 436, (ST.note.height || 12) + 8, 0x140f26, 0.9).setStrokeStyle(1, 0xffd75e).setDepth(424);
  const n = ST.note, b = ST.noteBack;
  G.time.delayedCall(6000, () => { if (ST && ST.note === n) { n.destroy(); b.destroy(); ST.note = null; } });
}

// ---------- phase setup ----------

function clearPhase(G) {
  ST.boats.forEach(b => b.img.destroy()); ST.boats = [];
  ST.chips.forEach(c => c.img.destroy()); ST.chips = [];
  ST.rings = [];
  ST.ringG.clear();
}

function startPhase(G, n) {
  ST.phase = n;
  ST.cr = 0; ST.blasts = 0; ST.base = 0; ST.thinSaid = false;
  ST.gunIn = 1800; ST.chipIn = 3500; ST.boatIn = n === 1 ? 7000 : 2500;
  ST.state = 'plated';
  setShip(0);
  if (ST.caught) G.mine('cg', 1);
}

function hud(G) {
  if (ST.state === 'plated') ST.counter.setText(`Cracks ${Math.min(cracks(G), need(G))}/${need(G)}`).setColor('#ffe27a');
  else if (ST.state === 'charge') ST.counter.setText('Backlash!').setColor('#ff8a6a');
  else if (ST.state === 'bare') ST.counter.setText(`Hull bare ${Math.ceil(ST.left / 1000)}s`).setColor('#8ade6a');
  else ST.counter.setText('The marble grows back').setColor('#c9c4d8');
}

// ---------- the exported fight ----------

export const marble = {
  name: 'The Marble Warship',
  phases: 3,
  home: { x: 240, y: 232 },
  area: AREA,
  bossAt: { x: 240, y: 96 },
  teamHp: 0.8,   // each extra hero adds 80% health: more hands on the hull, but a longer fight
  boss: null,
  winTitle: 'THE MARBLE BOAT SINKS',
  recap: 'Reform threatened elites who wanted no change, so every big push brought a backlash. The Janissaries toppled Selim III in 1807. Abdul Hamid cancelled the Ottoman constitution. In China, Cixi crushed the 1898 reform, and warship money was said to go into a marble boat. Mahmud II showed the way: he got ready first, then provoked the revolt on purpose.',
  lost: 'The Marble Warship still blocks the lake. Back off before the last crack, dash through the ring, then hit the bare hull.',
  wonLine: time => {
    const clean = ST && !ST.caught && !ST.teamCaught;
    return `The marble boat sank: ${time}` + (clean ? '. Badge: On Our Terms (no one caught by a Backlash)' : '');
  },

  paint(G) {
    const A = G.A;
    A.image(A.bake('mb_lake', W, H, paintLake));
    for (const m of [0, 1, 2]) A.bake('mb_ship' + m, W, 160, paintShip(m), { outline: true });
    A.bake('mb_refl0', 240, 26, paintReflection(0));
    A.bake('mb_refl1', 240, 26, paintReflection(1));
    A.bake('mb_guard', 44, 24, paintGuard, { outline: true });
    A.bake('mb_float', 34, 14, paintFloat, { outline: true });
    A.bake('mb_chip', 8, 7, paintChip, { outline: true });
    A.bake('mb_tablet0', 24, 28, paintTablet(false), { outline: true });
    A.bake('mb_tablet1', 24, 28, paintTablet(true), { outline: true });
    A.live((c, f) => {
      const r = rnd(5);
      // slow shimmer on the still water, the moon's path glinting, and lantern light that flickers
      for (let i = 0; i < 26; i++) {
        const x = (r() * 520 + f * (0.15 + r() * 0.2)) % 520 - 20, y = 150 + r() * 118;
        if ((f + i * 5) % 30 < 18) rect(c, i % 3 ? '#1e4a40' : '#4a8a78', x, y, 4 + (i % 5), 1);
      }
      for (let i = 0; i < 8; i++) {
        const y = 80 + r() * 150, half = 5 + (y - 76) / 194 * 22, x = 400 - half + r() * half * 2;
        if ((f + i * 4) % 24 < 8) rect(c, y < 150 ? '#e8f4e8' : '#6aa898', x, y, 2 + (i % 3), 1);
      }
      for (const [x, y] of [[18, 137], [54, 137], [426, 137], [462, 137], [23, 74], [59, 62], [95, 74], [385, 74], [421, 62], [457, 74]]) {
        c.globalAlpha = 0.12 + 0.08 * Math.sin(f / 2 + x); oval(c, '#ffb050', x, y, 9, 9); c.globalAlpha = 1;
      }
      // fireflies over the lake
      for (let i = 0; i < 10; i++) {
        const x = (r() * W + Math.sin(f / 9 + i) * 12) % W, y = 120 + r() * 120 + Math.cos(f / 7 + i) * 6;
        if ((f + i * 7) % 20 < 12) rect(c, '#fff0a0', x, y, 1, 1);
      }
    });
    const refl = G.add.image(240, WATER + 1, 'anim_mb_refl0').setOrigin(0.5, 0).setAlpha(0.5).setDepth(9);
    const ship = G.add.image(0, 0, 'anim_mb_ship0').setOrigin(0);
    const glow = G.add.ellipse(160, 120, 70, 34, 0xff8a3a, 1).setAlpha(0);
    const crackG = G.add.graphics();
    const mark = G.add.graphics();
    this.boss = G.add.container(0, 0, [ship, glow, crackG, mark]).setDepth(10);
    const ringG = G.add.graphics().setDepth(150);
    const tablets = TABLETS.map(t => ({ ...t, img: G.add.image(t.x, t.y, 'anim_mb_tablet0').setOrigin(0.5, 1).setDepth(t.y), read: false, on: false }));
    const counter = txt(G, 8, 24, '', { size: 12, color: '#ffe27a' }).setDepth(421);
    this.view = { ship, refl, glow, crackG, mark, ringG, tablets, counter };
    ST = { ...this.view, phase: 1, state: 'plated', mode: 0, rings: [], chips: [], boats: [], cr: 0, base: 0, blasts: 0, caught: false, teamCaught: false };
  },

  start(G) {
    ST = { ...ST, ...this.view, phase: G.phase, rings: [], chips: [], boats: [], caught: false, teamCaught: false, demoing: false, left: 0, mouthFlash: 0, note: null };
    const hull = G.hero.list[G.hero.list.length - 1];
    hull.setTexture('anim_mb_float').setScale(1);
    startPhase(G, G.phase);
  },

  nextPhase(G) {
    clearPhase(G);
    startPhase(G, G.phase);
  },

  // Each phase shows its trick with no words but a few floating ones.
  demo(G, done) {
    const n = G.phase;
    let t = 0, boat = null;
    const at = (ms, fn) => { if (t >= ms && t - 30 < ms) fn(); };
    const length = { 1: 7600, 2: 6600, 3: 6800 }[n];
    ST.demoing = true;
    const fake = { c: 0 };
    const realNeed = need(G);
    // in the demo the cracks come from pretend hits, faster than real ones
    ST.base = totalCracks(G);
    const add = k => { ST.cr += k; fake.c += k; };
    if (n === 2) boat = { img: G.add.image(Phaser.Math.Clamp(G.hero.x + 60, 40, W - 40), AREA.bottom + 20, 'anim_mb_guard').setDepth(AREA.bottom), hp: 2, cool: 0 };
    const ticking = G.time.addEvent({ delay: 30, loop: true, callback: () => {
      t += 30;
      if (n === 1) {
        at(200, () => floatText(G, 170, 150, 'every hit cracks the marble', '#ffe27a'));
        for (let k = 1; k <= realNeed; k++) at(400 + k * 300, () => { add(1); sfx.play('crack'); burst(G, PLATES[0].x, PLATES[0].y, 0xd8d4c8, 4, 12); });
      } else if (n === 2) {
        at(200, () => floatText(G, 240, 150, 'now it strikes back twice', '#ff8a7a'));
        for (let k = 1; k <= realNeed; k++) at(300 + k * 220, () => add(1));
        at(900, () => floatText(G, 240, 236, 'guard boats herd you to the hull', '#ff8a7a'));
        if (boat && t > 800 && t < 3800) boat.img.y -= 0.9;
      } else {
        at(200, () => floatText(G, 240, 150, 'its marble is running out', '#c9c4d8'));
        for (let k = 1; k <= realNeed; k++) at(300 + k * 200, () => add(1));
      }
      stepCycle(G, 30);
      stepRings(G, 30);
      drawCracks(G);
      markHull(G);
      hud(G);
      // the demo's bare time is short
      if (ST.state === 'bare' && ST.left > 1600) ST.left = 1600;
      if (t >= length) {
        ticking.remove();
        if (boat) boat.img.destroy();
        ST.demoing = false;
        ST.cr -= fake.c;
        clearPhase(G);
        startPhase(G, n);
        if (n === 3) { ST.base = totalCracks(G) - Math.ceil(need(G) * P[3].carry); setShip(2); }
        done();
      }
    } });
  },

  targets(G) {
    const list = [];
    if (ST.state === 'plated') PLATES.forEach(p => list.push({ x: p.x, y: p.y, plate: true, open: true }));
    if (ST.state === 'bare') list.push({ x: CORE.x, y: CORE.y, hull: true, open: true });
    ST.boats.forEach(b => list.push({ x: b.img.x, y: b.img.y - 6, boat: b, open: true }));
    return list;
  },

  hit(G, t) {
    if (t.boat) {
      if (!ST.boats.includes(t.boat)) return;
      burst(G, t.x, t.y, 0xff8a6a, 8, 18);
      sfx.play('crack');
      if (--t.boat.hp > 0) return;
      sfx.play('boom');
      t.boat.img.destroy();
      ST.boats = ST.boats.filter(b => b !== t.boat);
      return;
    }
    if (t.plate) {
      if (ST.state !== 'plated') return;
      ST.cr++;
      G.mine('cr', ST.cr);
      burst(G, t.x, t.y, 0xd8d4c8, 5, 14);
      sfx.play('crack');
      G.damage(MB.PLATE_DMG);
      return;
    }
    if (t.hull) {
      if (ST.state !== 'bare') return;
      const n = P[ST.phase].hull;
      burst(G, t.x, t.y, 0xffd75e, 12, 28);
      sfx.play('boom');
      floatText(G, t.x + (Math.random() - 0.5) * 30, t.y + 10, '-' + Math.round(n), '#ffd75e');
      this.boss.x = 2; G.time.delayedCall(60, () => { if (this.boss.active) this.boss.x = 0; });
      G.damage(n);
    }
  },

  update(G, dt) {
    const ph = G.phase;
    if (G.theirs('cg').some(Boolean)) ST.teamCaught = true;
    stepCycle(G, dt);
    stepRings(G, dt);
    if (ST.state === 'plated') {
      const p = P[ST.phase];
      ST.gunIn -= dt;
      if (ST.gunIn <= 0) { ST.gunIn = p.gun; volley(G); }
      ST.chipIn -= dt;
      if (ST.chipIn <= 0) { ST.chipIn = p.chip; chips(G); }
    }
    ST.mouthFlash -= dt;
    ST.boatIn -= dt;
    if (ST.boatIn <= 0) {
      ST.boatIn = P[ST.phase].boatIn;
      if (ST.boats.length < P[ST.phase].boats) addBoat(G);
    }
    stepChips(G, dt);
    if (G.phase !== ph || G.over) return;
    stepBoats(G, dt);
    stepTablets(G);
    drawCracks(G);
    markHull(G);
    hud(G);
  },

  // The marble splits, and the hollow boat sinks quietly.
  finale(G, done) {
    clearPhase(G);
    ST.state = 'sunk';
    ST.counter.setText('');
    ST.crackG.clear(); ST.mark.clear();
    setShip(1);
    sfx.play('boom');
    G.cameras.main.shake(500, 0.008);
    floatText(G, CORE.x, 70, 'It was hollow inside.', '#c9c4d8');
    G.tweens.add({ targets: this.boss, y: 36, alpha: 0, duration: 4200, ease: 'Sine.easeIn' });
    G.tweens.add({ targets: ST.refl, alpha: 0, duration: 2400 });
    for (let i = 0; i < 24; i++) G.time.delayedCall(i * 170, () => {
      const b = G.add.circle(160 + Math.random() * 160, WATER - 4 + Math.random() * 8, 2, 0xc8d8f0, 0.8).setDepth(14);
      G.tweens.add({ targets: b, y: b.y - 10, scale: 2, alpha: 0, duration: 900, onComplete: () => b.destroy() });
    });
    G.time.delayedCall(4400, done);
  }
};

// a pulsing gold mark where the bare hull takes hits, and the dragon's mouth
// glowing before it spits chips
function markHull(G) {
  const g = ST.mark;
  g.clear();
  if (ST.state === 'bare') {
    const p = 1 + Math.sin(G.clock / 90) * 0.25;
    g.lineStyle(2, 0xffd75e, 1).strokeCircle(CORE.x, CORE.y, 9 * p);
    g.fillStyle(0xffb040, 0.45).fillCircle(CORE.x, CORE.y, 6 * p);
  }
  if (ST.state === 'plated' && ST.mouthFlash > 0) g.fillStyle(0x8ae8e0, 0.4 + 0.3 * Math.sin(G.clock / 40)).fillCircle(MOUTH.x, MOUTH.y, 6);
}

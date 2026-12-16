// Chapter 26's animated shots: the rubble of Europe in 1945 under two new giants,
// the Iron Curtain with the lit West on one side and the dark East on the other,
// and the Berlin airlift at night as the rift tears open over the rubble.
// Original art, painted in code. See src/core/anime.js for the kit.

import { rect, poly, oval, blob, curve, stroke, onto, rnd, wash, cloud } from '../core/anime.js';
import { W, H, ease, zoomTo, riftTear, heroParty } from './kit.js';

// ---------------------------------------------------------------- shared pieces

// A ruined block: a front wall with holes, a broken top edge, floors showing through.
function ruin(c, x, base, w, h, wall, dark, lit, r, o = {}) {
  const top = base - h, jag = [];
  for (let i = 0; i <= 6; i++) jag.push([x + w * i / 6, top + (i % 2 ? 0 : 6 + r() * 14) + (o.slope || 0) * i]);
  poly(c, wall, [[x, base], ...jag, [x + w, base]]);
  onto(c, () => {
    rect(c, '#00000030', x + w * 0.66, top, w * 0.34, h);
    for (let yy = top + 12; yy < base - 8; yy += 14) for (let xx = x + 5; xx < x + w - 8; xx += 10) {
      const k = r();
      rect(c, k < 0.2 ? lit : k < 0.7 ? dark : '#14101c', xx, yy, 5, 8);
      if (k < 0.7) rect(c, '#00000055', xx, yy, 5, 1);
    }
    for (let i = 0; i < 18; i++) rect(c, '#00000022', x + r() * w, top + r() * h, 3 + r() * 6, 1);   // soot
  });
  if (o.floors) for (let k = 0; k < 2; k++) { const y = top + 20 + k * 26; rect(c, '#1a1620', x + w * 0.1, y, w * 0.5, 2); stroke(c, '#1a1620', [[x + w * 0.1, y + 2], [x + w * 0.22, y + 10]], 1); }
}

// A heap of broken brick and beams.
function rubble(c, x, y, w, h, r, col = '#4a3c40', hi = '#7a6460') {
  poly(c, col, [[x - w / 2, y], [x - w * 0.3, y - h * 0.7], [x, y - h], [x + w * 0.3, y - h * 0.6], [x + w / 2, y]]);
  for (let i = 0; i < w / 3; i++) rect(c, r() > 0.6 ? hi : '#2c2228', x - w / 2 + r() * w, y - r() * h * 0.8, 2 + r() * 4, 1 + r() * 2);
  stroke(c, '#241c1c', [[x - w * 0.2, y - h * 0.5], [x + w * 0.35, y - h * 1.3]], 2);
}

// A person seen from behind or the side, in a long coat, carrying something.
function folk(c, x, y, s, coat, scarf, o = {}) {
  poly(c, coat, [[x - 3 * s, y], [x - 3.4 * s, y - 9 * s], [x - 1.6 * s, y - 13 * s], [x + 1.6 * s, y - 13 * s], [x + 3.4 * s, y - 9 * s], [x + 3 * s, y]]);
  rect(c, '#00000033', x + 1 * s, y - 12 * s, 2 * s, 12 * s);
  oval(c, '#c8a088', x, y - 15 * s, 1.9 * s, 2.2 * s);
  if (o.hat) { rect(c, o.hat, x - 2.6 * s, y - 17.4 * s, 5.2 * s, 1.6 * s); rect(c, o.hat, x - 1.8 * s, y - 18.6 * s, 3.6 * s, 1.4 * s); } else rect(c, scarf, x - 2 * s, y - 17.2 * s, 4 * s, 1.6 * s);
  rect(c, scarf, x - 2 * s, y - 12.6 * s, 4 * s, 1.2 * s);
  if (o.pot) { oval(c, '#3a3a44', x + 4 * s, y - 6 * s, 2.4 * s, 1.8 * s); rect(c, '#6a6a76', x + 2 * s, y - 7.4 * s, 4.4 * s, 1); }
  if (o.child) { poly(c, scarf, [[x - 7 * s, y], [x - 7 * s, y - 5 * s], [x - 5 * s, y - 6 * s], [x - 4.6 * s, y]]); oval(c, '#c8a088', x - 6 * s, y - 7.2 * s, 1.3 * s, 1.4 * s); }
}

const STARS = (c, seed, n, y1) => { const r = rnd(seed); for (let i = 0; i < n; i++) rect(c, r() > 0.85 ? '#fff0d0' : '#8c8cb0', r() * W, r() * y1, 1, 1); };

// Smoke from a chimney or a fire: a column of puffs that grow and fade as they rise.
function smoke(c, x, y, f, seed, col = '#5a5258', n = 12, height = 110, drift = 26) {
  for (let i = 0; i < n; i++) {
    const k = ((f * 0.9 + i * (60 / n) + seed * 7) % 60) / 60, s = 3 + k * 13;
    c.globalAlpha = 0.5 * (1 - k);
    oval(c, col, x + Math.sin(k * 5 + i + seed) * 6 + k * drift, y - k * height, s, s * 0.8);
  }
  c.globalAlpha = 1;
}

// ---------------------------------------------------------------- shot 1: Europe in ruins

function ruins(A) {
  A.image(A.bake('c26_ruin_sky', W, H, c => {
    wash(c, ['#241c34', '#4a3448', '#8a5a58', '#c88a68', '#e8b484'], 0, 190);
    STARS(c, 4, 40, 60);
    cloud(c, 90, 56, 1.5, ['#3c2c44', '#6a4a58', '#a8706a'], 3); cloud(c, 330, 40, 1.8, ['#3c2c44', '#6a4a58', '#a8706a'], 8); cloud(c, 440, 84, 1.2, ['#4c3448', '#7a5258', '#c0806c'], 2);
    oval(c, '#ffd8a0', 236, 150, 26, 26); oval(c, '#fff0cc', 236, 150, 16, 16);          // a low red sun in the haze
  }));
  // the two giants: a blue banner and a red banner standing huge on the far horizon, either side
  const giants = A.live((c, f) => {
    const wave = (x0, w, y0, h, cols, dir) => {
      rect(c, '#1a1420', x0 - 2, y0 - 6, 3, h + 70);
      for (let i = 0; i < w; i++) { const dy = Math.sin(i / 6 - f * 0.4) * 3 * (i / w); rect(c, cols[Math.min(cols.length - 1, Math.floor((i / w) * cols.length))], x0 + 1 + (dir > 0 ? i : -i - 1), y0 + dy, 1, h); }
    };
    // left: stripes and a field of stars
    c.globalAlpha = 0.9;
    rect(c, '#1a1420', 42, 58, 3, 110);
    for (let i = 0; i < 70; i++) {
      const dy = Math.sin(i / 6 - f * 0.4) * 3 * (i / 70);
      for (let j = 0; j < 7; j++) rect(c, i < 30 && j < 4 ? '#2a3a7a' : j % 2 ? '#e8e4dc' : '#b02a30', 45 + i, 64 + j * 6 + dy, 1, 6);
    }
    for (let i = 0; i < 12; i++) rect(c, '#f4f0e0', 49 + (i % 4) * 7, 68 + Math.floor(i / 4) * 6.5, 2, 2);
    // right: red with a gold star
    wave(438, 70, 64, 40, ['#b02224', '#c02a2a'], -1);
    poly(c, '#f0c040', [[398, 72], [401, 80], [409, 80], [403, 85], [405, 93], [398, 88], [391, 93], [393, 85], [387, 80], [395, 80]]);
    c.globalAlpha = 1;
  });
  A.image(A.bake('c26_ruin_far', W, H, c => {
    const r = rnd(26);
    // far skyline: church spires, broken towers
    for (let x = -10; x < W; x += 26) ruin(c, x, 192, 24, 28 + (x * 7) % 30, '#4a3a4e', '#3a2c40', '#e8a868', r, { slope: x % 2 ? -1 : 1 });
    poly(c, '#3e3246', [[170, 192], [170, 120], [178, 96], [186, 120], [186, 192]]); rect(c, '#3e3246', 177, 84, 2, 12);       // a spire with its top gone
    poly(c, '#3e3246', [[300, 192], [300, 130], [314, 104], [326, 124], [330, 192]]);
    rect(c, '#2e2434', 0, 190, W, 20);
  }, { outline: '#160e20' }));
  A.image(A.bake('c26_ruin_mid', W, H, c => {
    const r = rnd(41);
    ruin(c, -6, 216, 78, 118, '#5a4650', '#3e3044', '#ffb868', r, { floors: true, slope: 1 });
    ruin(c, 92, 216, 62, 82, '#54404c', '#382c40', '#ffb868', r, { slope: -1 });
    ruin(c, 336, 216, 70, 104, '#5a4650', '#3e3044', '#ffb868', r, { floors: true, slope: 1 });
    ruin(c, 412, 216, 74, 128, '#503c4a', '#382c40', '#ffb868', r, { floors: true, slope: -1 });
    // the street: cracked cobbles with puddles of sky
    wash(c, ['#3a2c36', '#241a2a'], 212, H);
    rect(c, '#4a3a44', 0, 210, W, 3);
    for (let i = 0; i < 90; i++) rect(c, '#00000040', r() * W, 214 + r() * 56, 6 + r() * 14, 1);
    for (const [x, y, w] of [[130, 236, 40], [300, 246, 56], [60, 256, 30]]) { oval(c, '#b8785c', x, y, w / 2, 3); oval(c, '#e8a878', x - 4, y - 1, w / 4, 1.4); }
    for (const [x, y, w, h] of [[110, 224, 54, 16], [250, 220, 60, 22], [394, 228, 46, 14]]) rubble(c, x, y, w, h, r);
    rubble(c, 20, 270, 90, 36, r, '#3a2e36', '#6a5458'); rubble(c, 450, 270, 110, 42, r, '#3a2e36', '#6a5458');
    // a wrecked tram on its side and a bent lamp post
    poly(c, '#4a5a4a', [[176, 228], [176, 212], [236, 208], [240, 228]]); rect(c, '#2a342c', 180, 214, 52, 6);
    for (let i = 0; i < 4; i++) rect(c, '#14101a', 184 + i * 13, 215, 8, 5);
    oval(c, '#1a1820', 190, 230, 5, 5); oval(c, '#1a1820', 226, 230, 5, 5);
    stroke(c, '#1c161e', [[286, 226], [288, 176], [302, 164]], 3, 2); rect(c, '#1c161e', 300, 164, 8, 3);
  }, { outline: '#160e20' }));
  // food queue: people in long coats with pots and tins, waiting beside a relief truck
  const queue = [];
  A.image(A.bake('c26_ruin_truck', 110, 52, c => {
    poly(c, '#4a5a44', [[2, 40], [2, 18], [28, 16], [36, 4], [60, 4], [64, 16], [104, 16], [106, 40]]);
    onto(c, () => { rect(c, '#2a3a2a', 0, 34, 110, 8); rect(c, '#6a7a60', 66, 18, 38, 3); rect(c, '#7a8a70', 40, 6, 18, 9); });
    rect(c, '#caa064', 70, 22, 30, 12); for (let i = 0; i < 4; i++) rect(c, '#a8804a', 72 + i * 7, 24, 5, 9);   // sacks
    oval(c, '#14101a', 20, 42, 8, 8); oval(c, '#14101a', 84, 42, 8, 8); oval(c, '#5a5a66', 20, 42, 3, 3); oval(c, '#5a5a66', 84, 42, 3, 3);
    rect(c, '#fff4c8', 1, 24, 3, 4);
  }, { outline: '#160e20' }), 330, 166);
  A.image(A.bake('c26_ruin_queue', W, 90, c => {
    const r = rnd(9);
    const coats = ['#3a3440', '#4a3c34', '#2e3a44', '#443a4a', '#503c3c'];
    for (let i = 0; i < 11; i++) folk(c, 252 + i * -15 - (i % 2) * 3, 78 - (i % 3), 1.5, coats[i % 5], ['#a84a3a', '#3a6a8a', '#c8a040', '#8a8a96'][i % 4], { pot: i % 2 === 0, child: i === 4 || i === 8 });
    // a soldier at the head of the line, a rifle slung
    folk(c, 262, 78, 1.7, '#5a5a44', '#3a3a2c', { hat: '#3a3a2c' }); stroke(c, '#1a1818', [[268, 70], [270, 48]], 2);
  }, { outline: '#160e20' }), 0, 134);
  // fires, smoke, ash
  A.live((c, f) => {
    smoke(c, 96, 190, f, 1, '#5a5058', 14, 120, 30);
    smoke(c, 360, 182, f, 4, '#4a4450', 12, 100, -34);
    smoke(c, 440, 200, f, 7, '#5a4a4c', 10, 90, -20);
    // windows glow and gutter fires
    for (const [x, y] of [[66, 182], [350, 190], [420, 204]]) { const h = 4 + (f % 3); poly(c, '#ff8a3a', [[x - 3, y], [x, y - h * 2], [x + 3, y]]); poly(c, '#ffd070', [[x - 1.5, y], [x, y - h], [x + 1.5, y]]); }
    for (let i = 0; i < 60; i++) { const x = (i * 53 + f * 1.4 + Math.sin(f / 9 + i) * 8) % W, y = (i * 31 + f * 2.2) % H; rect(c, i % 3 ? '#b8a8a8' : '#ffd8b0', x, y, 1, 1); }
    c.globalAlpha = 0.18; wash(c, ['#00000000', '#1a0c20'], 150, H); c.globalAlpha = 1;
  });
  return { tick(t) { giants.setAlpha(1); zoomTo(A, 1 + 0.1 * ease(t / 9000), 236, 150); } };
}

// ---------------------------------------------------------------- shot 2: the Iron Curtain

function curtain(A) {
  A.image(A.bake('c26_cur_bg', W, H, c => {
    wash(c, ['#10102a', '#1c2044', '#2c3058'], 0, 200);
    STARS(c, 12, 70, 110);
    const r = rnd(33);
    // WEST (left): a bright rebuilt city, warm windows, a cafe sign
    for (let x = -4; x < 236; x += 30) { const h = 56 + (x * 11) % 70; rect(c, '#2a2c4a', x, 196 - h, 28, h); onto(c, () => { rect(c, '#00000030', x + 18, 196 - h, 10, h); for (let yy = 196 - h + 6; yy < 190; yy += 9) for (let xx = x + 4; xx < x + 24; xx += 8) rect(c, r() < 0.7 ? '#ffd890' : '#3a3858', xx, yy, 4, 5); }); }
    wash(c, ['#3a3860', '#242240'], 196, H, 0, 236);
    // EAST (right): grey blocks, few lights, a tall chimney and a watching tower of flats
    for (let x = 244; x < W; x += 36) { const h = 44 + (x * 7) % 60; rect(c, '#222432', x, 196 - h, 34, h); onto(c, () => { rect(c, '#00000040', x + 22, 196 - h, 12, h); for (let yy = 196 - h + 6; yy < 190; yy += 10) for (let xx = x + 4; xx < x + 30; xx += 9) rect(c, r() < 0.14 ? '#d8c890' : '#161826', xx, yy, 5, 6); }); }
    rect(c, '#222432', 440, 40, 8, 156); rect(c, '#14161e', 438, 36, 12, 5);
    wash(c, ['#262838', '#14161e'], 196, H, 236, W);
    rect(c, '#00000030', 236, 196, 244, 74);
    // the neon street of the West
    rect(c, '#e8506a', 40, 146, 54, 12); rect(c, '#2a1020', 43, 149, 48, 6);
    for (let i = 0; i < 6; i++) rect(c, '#ff9ab0', 46 + i * 7, 151, 4, 2);
    rect(c, '#58d8e8', 150, 120, 36, 10); rect(c, '#102a30', 152, 122, 32, 6);
    for (let i = 0; i < 4; i++) rect(c, '#a8f4ff', 156 + i * 7, 124, 4, 2);
  }, { outline: '#080818' }));
  // warm light spilling on the western pavement, searchlights sweeping the eastern one
  A.live((c, f) => {
    c.globalAlpha = 0.25; for (const x of [40, 120, 200]) poly(c, '#ffc878', [[x - 4, 150], [x + 4, 150], [x + 36, H], [x - 36, H]]);
    c.globalAlpha = 1;
    for (const [x, sp, ph] of [[300, 0.045, 0], [412, 0.04, 2.2]]) {
      const a = -Math.PI / 2 + Math.sin(f * sp + ph) * 0.9 + 0.5;
      c.globalAlpha = 0.16; poly(c, '#e8f0ff', [[x - 3, 168], [x + 3, 168], [x + Math.cos(a + 0.08) * 330, 168 + Math.sin(a + 0.08) * 330], [x + Math.cos(a - 0.08) * 330, 168 + Math.sin(a - 0.08) * 330]]); c.globalAlpha = 1;
    }
  });
  // the fence down the middle: posts, coils of barbed wire, a watchtower
  A.image(A.bake('c26_cur_fence', W, H, c => {
    const X = 240;
    wash(c, ['#00000000', '#00000000'], 0, 1);
    rect(c, '#14141c', X - 30, 214, 60, 4);
    // the cleared death strip on the eastern side: raked sand, tank traps
    poly(c, '#6a6458', [[X + 4, 216], [X + 90, 216], [W, 270], [X + 4, 270]]);
    for (let i = 0; i < 16; i++) rect(c, '#8a8478', X + 10 + i * 14, 230 + (i % 4) * 9, 10, 1);
    for (const x of [300, 372, 440]) { stroke(c, '#2a2a30', [[x - 8, 228], [x + 8, 214]], 3); stroke(c, '#2a2a30', [[x + 8, 228], [x - 8, 214]], 3); stroke(c, '#2a2a30', [[x - 8, 221], [x + 8, 221]], 3); }
    // posts
    for (let i = 0; i < 9; i++) { const px = 28 + i * 52, y = 188 + (i % 2); rect(c, '#2a2830', px, y - 18, 3, 40); rect(c, '#1a1820', px + 2, y - 18, 1, 40); rect(c, '#3a3840', px - 3, y - 18, 3, 2); }
    // wire between posts, three strands, with little barbs
    for (let s = 0; s < 3; s++) {
      const y0 = 174 + s * 12;
      const pts = []; for (let x = 0; x <= W; x += 4) pts.push([x, y0 + Math.sin(x / 52 * Math.PI * 2) * 2 + 4]);
      stroke(c, '#a8a8b4', pts, 1);
      for (let x = 6; x < W; x += 11) { rect(c, '#d8d8e4', x, y0 + Math.sin(x / 52 * Math.PI * 2) * 2 + 2, 1, 5); rect(c, '#d8d8e4', x - 2, y0 + Math.sin(x / 52 * Math.PI * 2) * 2 + 4, 5, 1); }
    }
    // a coil of razor wire along the ground
    for (let x = 0; x < W; x += 9) { oval(c, '#7a7a88', x, 208, 6, 6); oval(c, '#14141c', x, 208, 4, 4); }
    // the tower on stilts, with a guard and a hooded lamp
    rect(c, '#2a2a32', X + 52, 120, 4, 92); rect(c, '#2a2a32', X + 90, 120, 4, 92);
    stroke(c, '#2a2a32', [[X + 54, 210], [X + 92, 150]], 2); stroke(c, '#2a2a32', [[X + 92, 210], [X + 54, 150]], 2);
    rect(c, '#3a3a44', X + 46, 98, 54, 24); rect(c, '#1c1c24', X + 46, 118, 54, 4); rect(c, '#14141c', X + 50, 102, 46, 12);
    poly(c, '#2a2a34', [[X + 42, 98], [X + 73, 84], [X + 104, 98]]);
    rect(c, '#e8d890', X + 56, 104, 10, 6);
    poly(c, '#2c2c34', [[X + 78, 114], [X + 78, 106], [X + 83, 104], [X + 87, 106], [X + 87, 114]]); oval(c, '#b89478', X + 82, 103, 2, 2.4); rect(c, '#1c1c24', X + 79, 100, 7, 2);   // the guard
  }, { outline: '#080818' }));
  // the tower lamp throws a bright disc and the wire glints, snow and fog drift between the sides
  A.live((c, f) => {
    const sweep = Math.sin(f * 0.05);
    c.globalAlpha = 0.2; poly(c, '#fff4c0', [[324, 112], [334, 112], [260 + sweep * 130, H], [380 + sweep * 130, H]]); c.globalAlpha = 1;
    for (let i = 0; i < 9; i++) { const x = ((i * 90 + f * 1.2) % (W + 120)) - 60; c.globalAlpha = 0.07; oval(c, '#c8d0e8', x, 205 + (i % 3) * 14, 60, 10); }
    c.globalAlpha = 1;
    for (let i = 0; i < 80; i++) { const x = (i * 47 + f * 1.3 + Math.sin(f / 10 + i) * 8) % W, y = (i * 23 + f * 2.4) % H; rect(c, '#e8f0ff', x, y, i % 4 ? 1 : 2, i % 4 ? 1 : 2); }
  });
  // people on both sides: a family waving from the west, a lone figure looking back from the east
  A.image(A.bake('c26_cur_people', W, H, c => {
    folk(c, 152, 218, 2.2, '#5a3a4a', '#e8b84a', { child: true }); folk(c, 178, 221, 2.4, '#3a4a6a', '#d8604a', {}); folk(c, 96, 219, 2.3, '#4a5a3a', '#e8e4d8', { hat: '#3a3030' });
    folk(c, 330, 222, 2.6, '#2e2e38', '#8a8a96', { hat: '#26262e' });
  }, { outline: '#080818' }));
  return { tick(t) { zoomTo(A, 1.08 - 0.08 * ease(t / 7000), 240 + 40 * ease(t / 7000), 170); } };
}

// ---------------------------------------------------------------- shot 3: the airlift

function plane(c, x, y, s, f) {
  // a four-engine transport seen from the side, wheels down, lights blinking
  poly(c, '#4a5058', [[x - 40 * s, y + 2 * s], [x - 36 * s, y - 6 * s], [x + 20 * s, y - 8 * s], [x + 44 * s, y - 2 * s], [x + 34 * s, y + 5 * s], [x - 38 * s, y + 6 * s]]);
  poly(c, '#6a7078', [[x - 36 * s, y - 6 * s], [x + 20 * s, y - 8 * s], [x + 40 * s, y - 3 * s], [x - 30 * s, y - 2 * s]]);
  poly(c, '#3a4048', [[x - 40 * s, y - 2 * s], [x - 46 * s, y - 20 * s], [x - 36 * s, y - 20 * s], [x - 30 * s, y - 4 * s]]);    // the tail fin
  poly(c, '#3a4048', [[x - 6 * s, y], [x + 8 * s, y - 2 * s], [x + 22 * s, y + 18 * s], [x + 12 * s, y + 18 * s]]);                // the near wing
  for (const ex of [4, 14]) { rect(c, '#2a2e34', x + (ex - 4) * s, y + (ex === 4 ? 9 : 14) * s, 8 * s, 3 * s); oval(c, '#c8ccd4', x + (ex + 5) * s, y + (ex === 4 ? 10.5 : 15.5) * s, 0.8 * s, 3.4 * s); }
  for (let i = 0; i < 5; i++) rect(c, '#ffd890', x + (6 + i * 6) * s, y - 4 * s, 2 * s, 1.5 * s);                                     // windows
  rect(c, f % 14 < 5 ? '#ff4a3a' : '#4a1a1a', x - 44 * s, y - 20 * s, 2 * s, 2 * s);
  rect(c, f % 14 < 5 ? '#ffffff' : '#555a5a', x + 42 * s, y - 2 * s, 2 * s, 2 * s);
  for (const wx of [-10, 14]) { rect(c, '#1a1c20', x + wx * s, y + 6 * s, 1.5 * s, 5 * s); oval(c, '#14161a', x + (wx + 0.7) * s, y + 12 * s, 2 * s, 2 * s); }
}

function airlift(A) {
  A.image(A.bake('c26_air_sky', W, H, c => {
    wash(c, ['#0a0c1c', '#161a34', '#2a2e50', '#4a4468'], 0, 200);
    STARS(c, 22, 60, 80);
    cloud(c, 120, 48, 1.8, ['#14162a', '#262a44', '#3e4060'], 6); cloud(c, 380, 30, 2.1, ['#14162a', '#262a44', '#3e4060'], 12);
  }));
  // searchlight beams crossing, rain falling
  A.live((c, f) => {
    for (const [x, sp, ph, w] of [[60, 0.035, 0, 0.07], [220, 0.03, 1.8, 0.06], [420, 0.04, 3.4, 0.07]]) {
      const a = -Math.PI / 2 + Math.sin(f * sp + ph) * 0.7;
      c.globalAlpha = 0.13; poly(c, '#d8e8ff', [[x - 4, 214], [x + 4, 214], [x + Math.cos(a + w) * 400, 214 + Math.sin(a + w) * 400], [x + Math.cos(a - w) * 400, 214 + Math.sin(a - w) * 400]]); c.globalAlpha = 1;
    }
  });
  // the transports: three planes, one after another, lower and larger as they come in to land
  const planes = A.live((c, f) => {
    const t = f / 12 * 1000;
    for (let i = 0; i < 3; i++) {
      const k = ((t * 0.00011 + i / 3) % 1), x = -60 + k * (W + 120), y = 54 + i * 6 + k * 40, s = 0.9 + k * 0.55 + (i === 1 ? 0.25 : 0);
      c.globalAlpha = 0.9; plane(c, x, y, s, f + i * 3); c.globalAlpha = 1;
      // a faint trail of exhaust
      for (let j = 1; j < 7; j++) { c.globalAlpha = 0.12 / j * 2; oval(c, '#8a90a8', x - 44 * s - j * 11, y + (3 + j) * s * 0.4, 5 + j, 2.4); }
      c.globalAlpha = 1;
    }
  });
  A.image(A.bake('c26_air_city', W, H, c => {
    const r = rnd(46);
    // the broken skyline of Berlin, black against the glow of the airfield
    for (let x = -10; x < W; x += 28) ruin(c, x, 196, 26, 30 + (x * 13) % 54, '#242030', '#1a1626', '#e8a868', r, { slope: x % 3 - 1 });
    poly(c, '#242030', [[364, 196], [364, 96], [388, 66], [412, 96], [412, 196]]);                            // a shell of a great dome
    for (let i = 0; i < 7; i++) stroke(c, '#18141f', [[388, 70], [364 + i * 8, 100]], 1);
    // airfield lights in two long rows
    for (let i = 0; i < 14; i++) { const x = 20 + i * 18; rect(c, '#ffe0a0', x, 200 - (i % 2), 3, 3); rect(c, '#ffe0a055', x - 1, 202, 5, 1); }
    wash(c, ['#1c1a2c', '#0e0c18'], 196, H);
    rect(c, '#3a3648', 0, 196, W, 2);
    for (const [x, y, w, h] of [[80, 206, 80, 22], [240, 210, 100, 24], [420, 208, 90, 20], [10, 222, 100, 26]]) rubble(c, x, y, w, h, r, '#2a2430', '#4a4252');
    // a crowd of children and grown-ups, looking up with their hands raised
    const coats = ['#3a3440', '#4a3c34', '#2e3a44'], sc = ['#a84a3a', '#3a6a8a', '#c8a040'];
    for (let i = 0; i < 12; i++) { const x = 70 + i * 17 + (i % 3) * 4, s = 1.9 + (i % 3) * 0.25, y = 215 + (i % 2) * 5; folk(c, x, y, s, coats[i % 3], sc[i % 3], { child: i === 3 || i === 8 }); }
  }, { outline: '#06050c' }));
  // rain, plus puddles that ripple
  A.live((c, f) => {
    for (let i = 0; i < 70; i++) { const x = (i * 61 + f * 1.8) % (W + 20) - 10, y = (i * 37 + f * 9) % H; rect(c, '#9ab0d8', x, y, 1, 4); }
    for (let i = 0; i < 4; i++) { const k = ((f + i * 11) % 24) / 24; c.globalAlpha = 0.5 * (1 - k); oval(c, '#a8c0e8', 110 + i * 90, 250 + (i % 2) * 8, 3 + k * 10, 1 + k * 3); c.globalAlpha = 1; }
  });
  // the tear: first a hairline over the dome, then it opens and the heroes drop in
  let now = 0;
  A.live((c, f) => {
    const open = ease((now - 3600) / 1800);
    c.globalAlpha = Math.min(0.4, open); wash(c, ['#2a1a50', '#00000000'], 0, 200); c.globalAlpha = 1;
    riftTear(c, f, 240, 100, open * 1.2);
  });
  const party = heroParty(A, { light: '#d8d0ff', land: 6200 });
  let flashed = false;
  return {
    tick(t) {
      now = t; party.tick(t);
      if (!flashed && t > 3800) { flashed = true; A.scene.cameras.main.flash(380, 200, 190, 255); A.scene.cameras.main.shake(500, 0.006); }
      zoomTo(A, 1 + 0.1 * ease(t / 4000) - 0.1 * ease((t - 5800) / 2000), 240, 120);
    }
  };
}

export default { ruins, curtain, airlift };

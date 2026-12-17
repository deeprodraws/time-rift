// Chapter 26's animated shots: the rubble of Europe in 1945 under two new giants,
// the Iron Curtain with the lit West on one side and the dark East on the other,
// and the Berlin airlift at night as the rift tears open over the rubble.
// Original art, painted in code. See src/core/anime.js for the kit.

import { rect, poly, oval, blob, curve, stroke, onto, rnd, wash, cloud } from '../core/anime.js';
import { W, H, ease, zoomTo, riftTear, heroParty } from './kit.js';
import { ruins } from './ch26ruins.js';
import { curtain } from './ch26curtain.js';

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

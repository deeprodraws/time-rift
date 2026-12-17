// Chapter 26, shot 3: Berlin, 1948. A wet evening at the city's airfield: transports
// come in low over the broken houses, sacks are carried off, children wave from a
// heap of rubble, and the sky tears open. Facts: Stearns 8th ed., chapter 26 (the
// Soviet blockade of the western sectors and the American airlift). The aircraft,
// the sacks and the children on the rubble are general knowledge. Original art.

import { rect, poly, oval, curve, stroke, rnd, onto } from '../core/anime.js';
import { W, H, ease, zoomTo, riftTear, heroParty } from './kit.js';
import { thread, mist } from './smoke.js';
import { tone, hash, sheet, glow, sky, frontWall, houseFront, jagged, rubble, water, searchlight, person } from './scenery.js';
import { bigHead, sheetOf, tones, strands } from './closeup.js';

const GAP = [70, 132], GROUND = 168;

// A four-engine transport seen from the side and a little below, nose to the left.
// Painted 240 x 96, the light comes from the low sun at the left.
function transport(g) {
  const fus = [[8, 52], [20, 40], [44, 33], [150, 33], [196, 38], [232, 44], [230, 50], [170, 60], [60, 64], [24, 62]];
  poly(g, '#4c5478', [[182, 36], [200, 6], [216, 6], [222, 40]]); stroke(g, '#ffd0a0', [[183, 36], [200, 7]], 2); rect(g, '#c8444c', 202, 12, 14, 8);   // tail fin
  poly(g, '#3c4468', [[96, 34], [128, 14], [142, 14], [134, 36]]);                                       // far wing
  poly(g, '#8c94b4', curve(fus, true));
  onto(g, () => {
    poly(g, '#565c84', [[0, 52], [70, 55], [170, 51], [240, 44], [240, 96], [0, 96]]);
    stroke(g, '#ffe4c0', curve([[10, 50], [24, 40], [46, 35], [150, 35], [228, 44]]), 2);
    for (let x = 50; x < 200; x += 24) rect(g, '#6c749c', x, 33, 1, 32);
    stroke(g, '#c8444c', [[30, 49], [200, 44]], 2);
  });
  for (let x = 62; x < 164; x += 11) { rect(g, '#1c2038', x, 42, 5, 5); rect(g, '#ffd890', x + 1, 43, 3, 3); }
  poly(g, '#1c2440', [[22, 44], [34, 37], [44, 37], [42, 45]]); stroke(g, '#a8d0ff', [[25, 43], [34, 38]], 1); rect(g, '#1c2440', 33, 37, 1, 8);
  poly(g, '#2c3454', [[168, 50], [222, 46], [228, 52], [180, 57]]);                                       // tail plane
  poly(g, '#6c749c', [[86, 52], [118, 50], [158, 82], [136, 84]]); stroke(g, '#ffd8b0', [[87, 52], [136, 83]], 2); poly(g, '#3c4468', [[104, 56], [118, 51], [158, 82], [150, 83]]);
  for (const [x, y] of [[94, 62], [120, 74]]) {                                                           // engines and spinning propellers
    poly(g, '#4c5478', curve([[x - 12, y - 6], [x + 14, y - 5], [x + 18, y], [x + 14, y + 6], [x - 12, y + 6]], true)); stroke(g, '#c8a8a0', [[x - 11, y - 5], [x + 12, y - 4]], 1); oval(g, '#1c2038', x - 12, y, 3, 6);
  }
  for (const [x, y] of [[70, 62], [128, 66]]) { stroke(g, '#2c2c44', [[x, y], [x, y + 16]], 2); oval(g, '#14121e', x, y + 19, 5, 5); oval(g, '#8c8ca0', x, y + 19, 2, 2); }
}

// A boy in a knitted cap, looking up. Painted facing right, then mirrored.
const PW = 170, PH = 220, BT = tones('#e0ac8c', '#a8706c', '#f8cca8');
function boy(A, mouth, blink) {
  return A.bake(`c26_boy_${mouth}_${blink}`, PW, PH, out => {
    const k = document.createElement('canvas'); k.width = PW; k.height = PH;
    const c = k.getContext('2d', { willReadFrequently: true }), sheet = sheetOf(c, PW, PH), r = rnd(52);
    sheet(g => {
      poly(g, '#5c6c5c', curve([[20, 220], [30, 170], [54, 134], [80, 120], [116, 122], [140, 140], [152, 176], [156, 220]], true));
      onto(g, () => { poly(g, '#3c4850', [[0, 108], [70, 108], [64, 160], [76, 220], [0, 220]]); for (let i = 0; i < 300; i++) rect(g, r() > 0.5 ? '#6c7c68' : '#4c5854', r() * PW, 122 + r() * 98, 2, 1); stroke(g, '#ffc898', curve([[134, 130], [148, 164], [152, 214]]), 3, 2); stroke(g, '#2c3440', [[102, 138], [108, 220]], 3); });
    });
    bigHead(c, sheet, { t: BT, blink, jaw: 'soft', nose: 0, look: [2, -1.6], iris: '#4c6c84', brow: '#8c6030', browW: 2.5, eye: 6.6, lip: '#b86050', blush: 0.28, wide: 1, talk: mouth });
    for (const [x, y] of [[84, 82], [88, 85], [94, 83], [112, 84], [116, 81]]) rect(c, '#b07460', x, y, 1, 1);   // freckles
    sheet(g => {                                        // fair hair under the cap
      poly(g, '#c89448', curve([[60, 54], [70, 40], [100, 38], [124, 46], [122, 56], [110, 51], [104, 58], [96, 50], [84, 62], [76, 58], [74, 76], [66, 84], [58, 70]], true));
      onto(g, () => strands(g, ['#f0c878', '#8c5c30'], [[[112, 46], [98, 46], [92, 58]], [[100, 42], [82, 48], [76, 60]], [[80, 44], [64, 56], [64, 78]]], 1, 1));
    });
    sheet(g => {
      poly(g, '#8c4448', curve([[54, 52], [56, 28], [76, 12], [102, 10], [122, 22], [128, 44], [100, 38], [72, 44]], true));
      onto(g, () => { for (let x = 52; x < 132; x += 7) stroke(g, '#6c3040', curve([[x, 52], [x + 6, 28], [92, 10]]), 1); stroke(g, '#ffb090', curve([[92, 12], [116, 20], [127, 42]]), 2, 1); });
    });
    sheet(g => { poly(g, '#a85458', curve([[54, 46], [72, 36], [100, 32], [128, 40], [130, 48], [100, 43], [72, 48], [56, 56]], true)); onto(g, () => { for (let x = 56; x < 130; x += 4) rect(g, '#7c3844', x, 30, 1, 30); }); });
    sheet(g => {                                        // scarf and a small toy aeroplane held in a mitten
      poly(g, '#d8a44c', curve([[72, 112], [92, 120], [116, 114], [126, 124], [114, 136], [90, 138], [70, 126]], true));
      onto(g, () => { for (let x = 68; x < 128; x += 8) rect(g, '#a86c34', x, 108, 3, 34); });
    });
    sheet(g => { poly(g, '#c8a070', [[104, 172], [166, 160], [168, 166], [106, 180]]); poly(g, '#e8c490', [[128, 164], [138, 150], [146, 150], [144, 166]]); poly(g, '#a87c54', [[132, 174], [140, 190], [147, 188], [145, 170]]); poly(g, '#e8c490', [[104, 172], [102, 160], [110, 159], [116, 171]]); });
    sheet(g => { poly(g, '#4c5c84', curve([[124, 178], [138, 168], [150, 174], [150, 188], [136, 194], [124, 190]], true)); onto(g, () => { for (let x = 122; x < 154; x += 4) rect(g, '#3c4870', x, 166, 1, 30); }); });
    sheet(g => { poly(g, '#56665c', [[96, 220], [122, 186], [142, 190], [134, 208], [122, 220]]); });
    out.save(); out.translate(PW, 0); out.scale(-1, 1); out.drawImage(k, 0, 0); out.restore();
  });
}

export function airlift(A) {
  const back = c => sky(c, { cols: ['#161a3c', '#2c3264', '#5c5488', '#b4748c', '#f4ac80'], y1: GROUND, stars: 26, seed: 22, sun: { at: GAP, r: 10, col: '#ffd898', reach: 9 },
    clouds: [[40, 40, 1.9, 6, ['#1c2048', '#383868', '#c88c94'], [0.4, 0.9]], [190, 26, 2.1, 16, ['#1c2048', '#343464', '#9c7490'], [-0.8, 0.7]], [360, 46, 2.0, 12, ['#1a1e44', '#2e3060', '#6c5c88'], [-0.9, 0.4]], [460, 30, 1.6, 4, ['#1a1e44', '#2c2e5c', '#5c5484'], [-0.9, 0.3]], [120, 94, 1.0, 31, ['#4c4474', '#8c6488', '#f8c090'], [-0.3, 0.9]]] });
  const city = c => {
    for (const [s, foot, fog, seed] of [[0.18, 160, 0.55, 43], [0.3, 170, 0.28, 57]]) {
      const r = rnd(seed); let x = -8;
      while (x < W) { const b = 2 + (r() * 3 | 0), w = Math.round(b * 46 * s), h = (90 + r() * 150) * s, k = seed * 31 + x; frontWall(c, { x, foot, w, h, s, haze: '#8c6488', fog, paint: houseFront({ col: '#6c4c5c', foot: 0, h: h / s, seed: k, doors: 0, win: (i, j) => { const q = hash(i, j, k); return q > 0.62 ? 'sky' : q > 0.52 ? 'lit' : 'dark'; }, lost: jagged(k, h / s * 0.55, 34), lamp: t => tone(t, '#20204c', 0.45) }) }); x += w + r() * 36 * s; }
    }
  };
  const field = c => {
    rect(c, '#2c2c50', 0, GROUND, W, H - GROUND);
    for (let y = GROUND + 2, d = 1.6; y < H; y += d, d *= 1.3) { c.globalAlpha = 0.4; rect(c, '#14142c', 0, y, W, 1); } c.globalAlpha = 1;
  };
  A.image(A.bake('c26_air_sky', W, H, back));
  const small = A.bake('c26_air_small', 240, 96, transport, { outline: '#14102a' });
  const far = [0, 1].map(() => A.image(small, -300, 0));
  far.forEach(p => p.setScale(0.22));
  A.image(A.bake('c26_air_city', W, H, c => { city(c); field(c); }));
  // wet concrete that mirrors the sky and the houses
  const mirror = sheet(c => { back(c); city(c); });
  A.live((c, f) => water(c, f, mirror, { y0: GROUND, y1: H, tint: '#242648', strength: 0.34, squash: 1.7, sway: 1.4, lines: '#c8b0d0', glints: [[GAP[0], 14, '#ffd8a0'], [436, 6, '#fff0d0'], [262, 4, '#ffd890']] }));
  // floodlight mast and runway lamps
  A.image(A.bake('c26_air_mast', W, H, c => {
    for (const dx of [-7, 7]) stroke(c, '#1c1c34', [[436 + dx, 176], [436 + dx * 0.4, 60]], 2);
    for (let y = 70; y < 172; y += 14) { stroke(c, '#1c1c34', [[431, y], [441, y + 14]], 1); stroke(c, '#1c1c34', [[441, y], [431, y + 14]], 1); }
    rect(c, '#1c1c34', 424, 50, 24, 12); for (const x of [427, 434, 441]) rect(c, '#fff4d0', x, 53, 4, 6);
  }));
  A.live((c, f) => {
    searchlight(c, 430, 56, -2.15, 250, 52, '#fff0d8', 0.3); glow(c, '#fff0c8', 436, 56, 26, 18, 0.8);
    for (let i = 0; i < 12; i++) { const k = i / 11, x = 214 - k * 190, y = 172 + k * k * 34, on = (f + i * 2) % 16 < 12; glow(c, '#ffc060', x, y, 5 + k * 4, 3, on ? 0.9 : 0.3); rect(c, on ? '#fff0c0' : '#8c6c48', x, y, 2, 2); }
  });
  // the big one, coming in just over the roofs
  const big = A.image(A.bake('c26_air_big', 240, 96, transport, { outline: '#0c0a20' }), -300, 0);
  const prop = A.live((c, f) => {
    const x = big.x - 120, y = big.y - 48;
    for (const [px, py] of [[82, 62], [108, 74]]) { c.globalAlpha = 0.3; oval(c, '#dce4ff', x + px, y + py, 2, 13); c.globalAlpha = 0.85; const a = f * 2.2 + px; stroke(c, '#c8ccec', [[x + px - Math.sin(a) * 2, y + py - Math.cos(a) * 13], [x + px + Math.sin(a) * 2, y + py + Math.cos(a) * 13]], 1); c.globalAlpha = 1; }
    if (f % 12 < 5) { glow(c, '#ff4040', x + 208, y + 7, 7, 7, 1); rect(c, '#ff6a5a', x + 207, y + 6, 2, 2); }
  });
  // the heap the children stand on, the truck and its sacks
  A.image(A.bake('c26_air_heap', W, H, c => {
    rubble(c, { x0: -10, x1: 180, y0: 184, y1: 206, n: 230, seed: 33, size: [2, 9], light: '#ffc8a0', side: -1, shape: q => 30 * Math.sin(Math.min(1, q * 1.15) * Math.PI) });
    c.globalAlpha = 0.45; oval(c, '#0c0c20', 300, 207, 74, 6); c.globalAlpha = 1;
    poly(c, '#4c5848', [[238, 200], [238, 182], [250, 178], [254, 162], [276, 162], [276, 200]]); rect(c, '#1c2440', 256, 166, 14, 11); rect(c, '#ffd8a0', 257, 167, 2, 8); rect(c, '#343c38', 238, 190, 38, 3); rect(c, '#fff0b8', 238, 184, 3, 4);
    poly(c, '#686450', curve([[282, 190], [282, 164], [290, 158], [304, 158], [306, 190]], true)); stroke(c, '#c8ac88', curve([[284, 166], [290, 160], [302, 160]]), 1);
    rect(c, '#54503c', 276, 190, 92, 8); rect(c, '#c8a880', 276, 190, 92, 1);
    for (let i = 0; i < 9; i++) { const x = 308 + (i % 3) * 19 + (i > 5 ? 8 : 0), y = 178 - Math.floor(i / 3) * 11; if (i === 8) break; poly(c, '#c8b090', curve([[x, y + 12], [x + 1, y + 3], [x + 8, y], [x + 17, y + 3], [x + 19, y + 12]], true)); stroke(c, '#8c705c', curve([[x + 3, y + 10], [x + 9, y + 8], [x + 16, y + 10]]), 1); stroke(c, '#f4dcb0', [[x + 2, y + 3], [x + 8, y + 1]], 1); }
    for (const x of [254, 296, 352]) { oval(c, '#12101e', x, 200, 9, 9); oval(c, '#4c4c60', x, 200, 4, 4); oval(c, '#c8a890', x - 1, 199, 1.5, 1.5); }
  }, { outline: '#0a0818' }));
  const sack = (g, x, y, s) => { poly(g, '#d0b894', curve([[x - 14 * s, y - 6 * s], [x - 4 * s, y - 20 * s], [x + 14 * s, y - 18 * s], [x + 18 * s, y - 2 * s], [x + 2 * s, y + 4 * s]], true)); stroke(g, '#8c705c', [[x - 6 * s, y - 8 * s], [x + 10 * s, y - 6 * s]], 1); };
  const people = [0, 1, 2, 3].map(v => A.bake('c26_air_people' + v, W, H, c => {
    const ph = v * Math.PI / 2, o = { glowCol: '#ffc8a0', darkCol: '#14123c' };
    const p = (x, y, h, q) => person(c, x, y, h, { ...o, ...q });
    // children waving at the planes, up on the broken brick
    p(52, 176, 30, { dir: 1, light: -1, view: 'back', coat: '#8c5458', gown: true, legs: '#54405c', hair: '#a87840', arm: 'cheer', ph });
    p(76, 168, 36, { dir: 1, light: -1, view: 'back', coat: '#4c6c84', legs: '#3c3458', hat: 'cap', hatCol: '#7c5c48', arm: v % 2 ? 'cheer' : 'up', ph: ph + 1.6 });
    p(102, 166, 40, { dir: -1, light: -1, coat: '#6c7c5c', legs: '#443c54', hair: '#5c3828', arm: 'up', ph: ph + 3 });
    p(128, 176, 32, { dir: 1, light: -1, view: 'back', coat: '#c89448', legs: '#4c4464', hair: '#e0b068', arm: 'cheer', ph: ph + 4 });
    // men and women carrying the sacks off
    for (const [x, dir, col, hat, off] of [[190, 1, '#54647c', 'cap', 0], [222, 1, '#6c5458', 'scarf', 2], [392, -1, '#4c5c4c', 'felt', 1]]) p(x + dir * v * 2, 204, 52, { dir, light: -dir, coat: col, legs: '#38344c', hat, hatCol: '#8c5448', arm: 'carry', bend: 0.3, ph: ph + off, hold: sack });
    p(414, 208, 56, { dir: -1, light: 1, coat: '#6c7048', legs: '#54543c', hat: 'tin', hatCol: '#5c6440', arm: v < 2 ? 'up' : 'down', ph });
  }));
  const folk = A.image(people[0], 0, 0);
  A.live((c, f) => {
    mist(c, f, { y: 214, h: 8, speed: 0.4, seed: 26, gap: 0.45, alpha: 0.35, cols: ['#2c2c50', '#54507c', '#c89cac'], light: [-0.8, -0.4] });
    thread(c, f, 204, 132, { h: 40, w: 4, wind: 14, sway: 4, light: [-1, 0], seed: 9, alpha: 0.65, cols: ['#34305c', '#5c4c78', '#b88ca0'] });
    for (let i = 0; i < 80; i++) { const x = (i * 61 + f * 2.4) % (W + 20) - 10, y = (i * 37 + f * 11) % H; c.globalAlpha = 0.55; stroke(c, '#c0c8f0', [[x, y], [x - 1, y + 5]], 1); } c.globalAlpha = 1;
    for (let i = 0; i < 9; i++) { const k = ((f + i * 7) % 18) / 18; c.globalAlpha = 0.6 * (1 - k); c.strokeStyle = '#c8d0f0'; c.lineWidth = 1; c.beginPath(); c.ellipse(30 + (i * 97) % 430, 208 + (i * 13) % 34, 1 + k * 8, 0.5 + k * 2.4, 0, 0, Math.PI * 2); c.stroke(); } c.globalAlpha = 1;
  });
  const child = A.image(boy(A, 0, 0), 336, 40);
  let now = 0;
  A.live((c, f) => {
    const open = ease((now - 3600) / 1800);
    c.globalAlpha = Math.min(0.4, open); rect(c, '#2a1a58', 0, 0, W, GROUND); c.globalAlpha = 1;
    riftTear(c, f, 240, 98, open * 1.2);
  });
  const party = heroParty(A, { light: '#d8d0ff', land: 6200 });
  let flashed = false;
  return {
    tick(t) {
      now = t; party.tick(t);
      // three transports, one after another, each lower and nearer than the last
      const k = ((t + 2600) % 7600) / 7600;
      big.setPosition(600 - k * 720, 46 + k * 52).setAngle(-3); prop.setAlpha(1);
      far.forEach((p, i) => { const q = ((t / 11000) + 0.3 + i * 0.45) % 1; p.setPosition(520 - q * 560, 40 + q * 60 + i * 8); });
      folk.setTexture(people[Math.floor(t / 300) % 4]);
      child.setTexture(boy(A, t % 2600 > 1900 ? 1 : 0, t % 3300 > 3170 ? 1 : 0)).setPosition(336, 40 + (Math.sin(t / 900) > 0 ? 1 : 0)).setAlpha(1 - ease((t - 4200) / 900));
      if (!flashed && t > 3800) { flashed = true; A.scene.cameras.main.flash(380, 200, 190, 255); A.scene.cameras.main.shake(500, 0.006); }
      zoomTo(A, 1 + 0.09 * ease(t / 4000) - 0.09 * ease((t - 5800) / 2000), 240, 120);
    }
  };
}

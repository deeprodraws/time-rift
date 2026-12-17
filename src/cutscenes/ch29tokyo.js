// Chapter 29, shot 3: a street in Tokyo going up again around 1950, at sunset,
// and the rift opening over it. Textbook (Stearns 8th ed. ch 29): Japan's cities
// lay in ruins in 1945 and the country rebuilt with surprising speed, under an
// American occupation that lasted until 1952. Original art, painted in code.

import { rect, poly, oval, curve, stroke, onto, rnd, wash } from '../core/anime.js';
import { W, H, ease, zoomTo, riftTear, heroParty } from './kit.js';
import { tone, hash, sheet, camera, glow, sky, sideWall, brickTone, water, person } from './scenery.js';
import { birds, tiles } from './ch29parts.js';

const VX = 240, HY = 140, SUN = [372, 146], SHADE = '#24123c', WARM = '#ffb060';
const cam = camera(VX, HY);

// ---------------------------------------------------------------- far

function skyAndCity(c) {
  sky(c, { cols: ['#282c64', '#5c4880', '#a8607c', '#e88868', '#ffbc74', '#ffe0a0'], y1: 164, seed: 5, stars: 12,
    sun: { at: SUN, r: 14, col: '#ffdc94', core: '#fff8e0', reach: 11 },
    clouds: [[70, 26, 1.3, 7, ['#4c3c6c', '#a4648c', '#ffa888'], [0.9, 0.5]], [420, 40, 1.2, 3, ['#4c3c6c', '#a4648c', '#ffa888'], [-0.4, 0.9]], [150, 90, 0.7, 19, ['#8c5478', '#e08474', '#ffcc90'], [1, 0.3]], [318, 16, 0.7, 11, ['#4c4070', '#94648c', '#f4a088'], [0.3, 1]]] });
  // Mount Fuji, far off
  poly(c, '#7c5890', curve([[40, 164], [104, 126], [134, 96], [144, 93], [156, 96], [188, 128], [260, 164]], true));
  poly(c, '#ffc8c0', [[122, 108], [134, 96], [144, 93], [156, 96], [169, 109], [158, 108], [152, 116], [143, 105], [134, 115], [130, 106]]);
  // the far city: new concrete blocks among old tiled roofs, cranes over them
  const r = rnd(5);
  for (let x = -6; x < W; x += 11 + r() * 15) {
    const h = 8 + r() * 24, w = 12 + r() * 18, col = tone('#6c4878', '#c07484', Math.max(0, 0.8 - Math.abs(x - SUN[0]) / 200));
    if (r() > 0.55) {
      rect(c, col, x, 164 - h, w, h + 6); rect(c, '#ffb488', x < SUN[0] ? x + w - 1 : x, 164 - h, 1, h); rect(c, tone(col, SHADE, 0.3), x, 164 - h, w, 2);
      for (let wy = 168 - h; wy < 164; wy += 5) for (let wx = x + 2; wx < x + w - 2; wx += 4) rect(c, r() > 0.8 ? '#ffe4a0' : tone(col, SHADE, 0.35), wx, wy, 2, 2);
    } else { poly(c, col, [[x - 4, 164 - h * 0.45], [x + w * 0.2, 164 - h * 0.8], [x + w * 0.8, 164 - h * 0.8], [x + w + 4, 164 - h * 0.45]]); rect(c, tone(col, SHADE, 0.2), x, 164 - h * 0.45, w, h * 0.45 + 6); rect(c, '#ffb488', x + w * 0.2, 164 - h * 0.8, w * 0.6, 1); }
  }
  for (const [x, top, arm] of [[88, 84, 1], [316, 96, -1]]) {
    for (let y = top; y < 164; y += 6) { stroke(c, '#4c3460', [[x, y], [x + 5, y + 6]], 1); stroke(c, '#4c3460', [[x + 5, y], [x, y + 6]], 1); } rect(c, '#4c3460', x, top, 1, 164 - top); rect(c, '#4c3460', x + 5, top, 1, 164 - top);
    rect(c, '#4c3460', arm > 0 ? x - 14 : x - 36, top, 56, 2); stroke(c, '#4c3460', [[x + 2, top - 10], [x + 2 + arm * 38, top]], 1); stroke(c, '#4c3460', [[x + 2 + arm * 32, top + 2], [x + 2 + arm * 32, top + 30]], 1); rect(c, '#4c3460', x - 2 + arm * 32, top + 30, 9, 5);
  }
}

// ---------------------------------------------------------------- the street

const lamp = (t, u, up, z) => tone(tone(t, SHADE, 0.34), WARM, Math.max(0, (z - 1.3) * 0.16));

// A row of new wooden shops along the left side, their roofs tiled.
function shops(c) {
  sideWall(c, cam, { k: -292, z0: 1.16, z1: 3.6, top: -84, foot: 86, deep: 300, haze: '#d8847c', far: 0.13, paint: (u, v, z) => {
    const i = Math.floor(u / 76), fu = u - i * 76, up = 86 - v;
    let col;
    if (up > 148) col = (fu % 9 < 3 ? '#3c3458' : up > 164 ? '#8c7c94' : '#5c5474');                       // roof tiles
    else if (up > 138) col = fu % 9 < 5 && up > 141 ? '#7c7090' : '#2c2040';                               // the eave's round ends
    else if (up > 84 && up < 126 && fu > 10 && fu < 66) col = fu % 8 < 1.4 || up % 14 < 1.6 ? '#6c4030' : hash(i, 2, 3) > 0.45 ? '#ffe0a0' : '#f4c884';  // paper screens, lit
    else if (up > 62 && up < 78) col = tone(['#3c4c80', '#8c3c48', '#3c6c64', '#6c4878'][((i % 4) + 4) % 4], '#ffffff', fu % 19 > 16 ? 0.5 : (up > 68 && up < 73 && fu % 19 > 5 && fu % 19 < 11) ? 0.75 : 0);  // a split curtain over the door
    else if (up < 62 && fu > 8 && fu < 68) col = up > 26 && up < 34 ? '#a87048' : up < 26 ? (fu % 13 < 1.5 ? '#3c2434' : '#7c4c38') : ((fu * 0.3 + up * 0.2 | 0) % 5 === 0 ? '#e8a060' : '#54303c');
    else if (fu < 4 || fu > 72) col = '#a86c48';
    else col = brickTone(u, v, z, '#b47c58', { bw: 40, bh: 7, seed: 2, dark: SHADE });
    return lamp(col, u, up, z);
  } });
}

// On the right, house frames still open to the sky.
function frames(c) {
  const post = (z, k, top, col) => { const x = cam.x(k, z), w = Math.max(1, 9 / z); rect(c, col, x - w / 2, cam.y(top, z), w, cam.y(86, z) - cam.y(top, z)); rect(c, '#ffc888', x - w / 2, cam.y(top, z), Math.max(1, w * 0.25), cam.y(86, z) - cam.y(top, z)); };
  const beam = (a, b, w) => { stroke(c, '#8c5438', [a, b], w); stroke(c, '#ffc888', [[a[0], a[1] - w / 2], [b[0], b[1] - w / 2]], 1); };
  const P = (z, k, v) => [cam.x(k, z), cam.y(v, z)];
  for (const [z0, z1] of [[2.5, 3.3], [1.75, 2.3], [1.16, 1.6]]) {
    const col = tone('#a86844', '#d8847c', (z0 - 1) * 0.3);
    for (const z of [z1, z0]) for (const k of [262, 372]) post(z, k, -66, col);
    for (const k of [262, 372]) { beam(P(z0, k, -64), P(z1, k, -64), 3); beam(P(z0, k, 4), P(z1, k, 4), 2); beam(P(z0, k, 84), P(z1, k, 4), 2); }
    for (const z of [z0, z1]) { beam(P(z, 262, -64), P(z, 372, -64), 4 / z + 1); beam(P(z, 262, 4), P(z, 372, 4), 3 / z); beam(P(z, 262, -64), P(z, 317, -118), 3 / z + 1); beam(P(z, 372, -64), P(z, 317, -118), 3 / z + 1); beam(P(z, 317, -118), P(z, 317, -64), 2 / z + 1); }
    beam(P(z0, 317, -118), P(z1, 317, -118), 3);
  }
  // half the nearest roof already tiled
  tiles(c, [P(1.16, 254, -60), P(1.16, 317, -120), P(1.6, 317, -120), P(1.6, 254, -60)], '#54486c', { lit: '#ffb080', step: 7, row: 5 });
}

function street(c) {
  wash(c, ['#d4907c', '#94606c', '#684864', '#44304c', '#281c38'], 160, H);
  const r = rnd(8);
  for (let i = 0; i < 1300; i++) { const k = Math.pow(r(), 0.7), y = 161 + k * 108; rect(c, r() > 0.5 ? '#e0a084' : '#3c2444', r() * W, y, 1 + k * 4, 1); }
  c.globalAlpha = 0.4; for (const d of [-1, 1]) stroke(c, '#3c2440', [[VX + d * 4, 162], [VX + d * 44, 210], [VX + d * 96, H]], 1, 4); c.globalAlpha = 1;
  shops(c); frames(c);
  // utility poles and their wires, running away up the street
  const pole = z => { const x = cam.x(-190, z), top = cam.y(-150, z), foot = cam.y(86, z); rect(c, '#2c1c34', x, top, Math.max(1, 6 / z), foot - top); rect(c, '#ffb478', x + Math.max(1, 6 / z) - 1, top, 1, foot - top); for (const d of [0, 9]) rect(c, '#2c1c34', x - 10 / z, top + d / z, 26 / z, Math.max(1, 2 / z)); return [x, top]; };
  const P = [1.3, 2, 2.9, 4].map(pole);
  for (let i = 1; i < P.length; i++) for (const d of [-8, 12]) stroke(c, '#2c1c34', curve([[P[i - 1][0] + d / 1.6, P[i - 1][1]], [(P[i - 1][0] + P[i][0]) / 2, (P[i - 1][1] + P[i][1]) / 2 + 7], [P[i][0] + d / 3, P[i][1]]]), 1);
  // stacks of new boards and sacks, and a puddle holding the sky
  for (const [x, y, n, w] of [[330, 214, 6, 44], [392, 232, 7, 58]]) for (let i = 0; i < n; i++) { rect(c, i % 2 ? '#a86c44' : '#c8885c', x + (i % 2) * 2, y - i * 4, w, 4); rect(c, '#ffd4a0', x + (i % 2) * 2, y - i * 4, w, 1); oval(c, '#e8b078', x + (i % 2) * 2 + 1, y - i * 4 + 2, 2, 2); }
  oval(c, '#4c3460', 196, 196, 46, 9); oval(c, '#e89478', 196, 195, 42, 7);
}

// Carpenters, a man with a cart, and neighbours, seen as the evening light leaves them.
function people(c, v) {
  const man = (x, y, h, o) => { const d = x < SUN[0] ? 1 : -1; c.globalAlpha = 0.4; poly(c, '#180c2c', [[x - 6, y], [x + 6, y], [x - d * h * 0.7, y + h * 0.16], [x - d * h * 0.9, y + h * 0.13]]); c.globalAlpha = 1; person(c, x, y, h, { dir: d, light: d, glowCol: '#ffb070', darkCol: '#241448', skin: '#d0946c', hair: '#1c101c', ...o }); };
  const hammer = up => (g, x, y, s) => { stroke(g, '#6c4030', [[x, y], [x + 12 * s, y - (up ? 22 : -4) * s]], 3 * s); rect(g, '#6c6478', x + 8 * s, y - (up ? 28 : -2) * s, 12 * s, 7 * s); };
  // up on the frames
  man(342, 136, 30, { coat: '#3c5078', legs: '#34405c', hat: 'cap', hatCol: '#e8dcc8', arm: v ? 'up' : 'carry', hold: hammer(v) });
  man(437, 84, 36, { coat: '#3c5078', legs: '#34405c', hat: 'scarf', hatCol: '#e8dcc8', arm: v ? 'carry' : 'up', hold: hammer(!v) });
  // carrying a long board between them
  const b = v ? 1 : 0;
  man(154, 188, 38, { coat: '#94605c', legs: '#4c3c50', hat: 'cap', hatCol: '#6c5c48', arm: 'carry', ph: b * 2 });
  man(196, 188, 38, { coat: '#5c6c58', legs: '#3c3c50', hat: 'straw', hatCol: '#d8b068', arm: 'carry', ph: b * 2 + 1 });
  rect(c, '#c8885c', 146, 171 + b, 60, 3); rect(c, '#ffd4a0', 146, 171 + b, 60, 1);
  man(112, 204, 52, { view: 'side', coat: '#7c4c74', gown: true, legs: '#54385c', sash: '#e8c070', arm: 'carry' });
  man(132, 207, 30, { coat: '#3c6c80', legs: '#e8d0b0', arm: v ? 'cheer' : 'down', ph: v });
}

export function tear(A) {
  A.image(A.bake('c29_t_sky', W, H, skyAndCity));
  A.live((c, f) => birds(c, f, '#3c2450', { n: 6, y: 50, speed: 1.2, span: 4 }));
  A.image(A.bake('c29_t_street', W, H, street, { outline: '#20102c' }));
  const mirror = sheet(c => { skyAndCity(c); street(c); });
  const gang = [0, 1].map(v => A.bake('c29_t_people' + v, W, H, c => people(c, v)));
  const folk = A.image(gang[0]);
  let now = 0;
  const CX = 240, CY = 80;
  A.live((c, f) => {
    c.save(); c.beginPath(); c.ellipse(196, 195, 42, 7, 0, 0, Math.PI * 2); c.clip();
    water(c, f, mirror, { y0: 188, y1: 203, tint: '#5c3c70', strength: 0.2, squash: 4, sway: 2, lines: '#ffd8a8', x0: 154, x1: 238 }); c.restore();
    // paper lanterns under the eaves
    for (const [z, i] of [[1.3, 0], [1.75, 1], [2.4, 2]]) { const x = cam.x(-276, z) + Math.sin(f / 5 + i) * 1.5, y = cam.y(-30, z), s = 1 / z; glow(c, '#ffb050', x, y, 22 * s, 20 * s, 0.6); oval(c, '#e84838', x, y, 8 * s, 10 * s); oval(c, '#ffd880', x, y, 4 * s, 7 * s); rect(c, '#2c1420', x - 5 * s, y - 11 * s, 10 * s, 3 * s); rect(c, '#2c1420', x - 5 * s, y + 9 * s, 10 * s, 3 * s); }
    // the light of the rift pouring down
    const k = ease(now / 1800);
    c.globalAlpha = 0.14 * k; poly(c, '#f4e0ff', [[CX - 10, CY], [CX + 10, CY], [CX + 96, 232], [CX - 96, 232]]); c.globalAlpha = 1;
    const open = ease((now - 1200) / 1400);
    if (open > 0) glow(c, '#9c60ff', CX, CY + 20, 190 * open, 120 * open, 0.55);
    riftTear(c, f, CX, CY, open);
  });
  const party = heroParty(A, { light: '#ffe0c0', ground: 228, land: 2600 });
  let flash = false;
  return {
    tick(t) {
      now = t;
      folk.setTexture(gang[(t / 380 | 0) % 2]);
      party.tick(t);
      if (!flash && t > 2500) { flash = true; A.scene.cameras.main.flash(360, 255, 220, 190); A.scene.cameras.main.shake(420, 0.007); }
      zoomTo(A, 1 + 0.1 * ease(t / 7000), 240, 150);
    }
  };
}

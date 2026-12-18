// Chapter 13, the two ending shots: a writer remembers while Palmares stands on
// its hill and lamps are set on the sea, then a night of many small lights as the
// rift closes. Facts: Stearns 8th ed., chapter 13 (Equiano, Baquaqua, Palmares;
// Britain's trade ended 1807, Brazil's slavery 1888; Kongo, Benin, Asante and
// its golden stool).

import { rect, poly, oval, curve, stroke, rnd, wash } from '../core/anime.js';
import { W, H, ease, zoomTo, riftTear, heroParty } from './kit.js';
import { fire, thread, mist } from './smoke.js';
import { tone, hash, sheet, glow, sky, water, person } from './scenery.js';
import { bigHead, tones } from './closeup.js';
import { thatch, on, bust, put, shoulders } from './ch12kit.js';
import { palm, caravel } from './ch13kit.js';

// ---------------------------------------------------------------- ending 1: memory

const SUN = [392, 112], SEA = 118;

const dusk = c => sky(c, { cols: ['#24285c', '#4c4484', '#985c8c', '#e87c6c', '#ffc078'], y1: SEA, stars: 26, seed: 11, sun: { at: SUN, r: 15, col: '#ffd890', reach: 9 },
  clouds: [[70, 26, 1.1, 9, ['#443c70', '#8c5884', '#f09478'], [0.9, 0.4]], [240, 44, 1.4, 4, ['#443c70', '#945c84', '#ffa478'], [0.8, 0.5]], [440, 30, 0.9, 16, ['#443c70', '#8c5884', '#f89c78'], [-0.7, 0.6]]] });

// The hill of Palmares: a palisade, thatched houses, palms and people on watch.
function palmares(c) {
  poly(c, '#38305c', curve([[20, 150], [86, 106], [150, 84], [216, 94], [280, 136], [306, 168], [0, 172]], true));
  poly(c, '#2c2848', curve([[0, 140], [50, 116], [120, 126], [200, 120], [258, 150], [280, 170], [0, 172]], true));
  for (let i = 0; i < 110; i++) { const x = 60 + hash(i, 1) * 220, y = 108 + hash(i, 2) * 52; oval(c, i % 3 ? '#282c48' : '#3c4458', x, y, 4 + hash(i, 3) * 5, 3 + hash(i, 4) * 3); rect(c, '#a86c70', x + 1, y - 3, 2, 1); }
  for (const [x, y, h, l] of [[96, 118, 40, -5], [112, 108, 34, 4], [214, 112, 44, 7], [236, 124, 34, -4]]) palm(c, x, y, h, l, 0.55, { trunk: '#2c2040', lit: '#d07c70', leaf: '#201c38', leaf2: '#38385a', edge: '#b4706c' });
  for (const [x, y, w] of [[126, 104, 26], [160, 98, 30], [196, 108, 24], [144, 116, 22], [178, 118, 24]]) { rect(c, '#644058', x, y - 9, w, 10); rect(c, '#c87c68', x + w - 3, y - 9, 3, 10); thatch(c, x, y - 9, w, 13, ['#3c2440', '#7c4c50', '#e09870'], x); rect(c, '#ffb050', x + w * 0.4, y - 6, 4, 7); }
  for (let x = 92; x < 254; x += 6) { const y = 132 - Math.sin((x - 92) / 162 * Math.PI) * 6 + (x % 12 ? 1 : 0); rect(c, '#4c2c44', x, y - 14, 5, 16); poly(c, '#4c2c44', [[x, y - 14], [x + 2.5, y - 19], [x + 5, y - 14]]); rect(c, '#d88468', x + 4, y - 14, 1, 16); }
  for (const [x, y] of [[108, 120], [234, 122]]) { person(c, x, y, 26, { dir: 1, light: 1, coat: '#2c2444', legs: '#241c38', skin: '#5c3438', arm: 'down', line: null }); stroke(c, '#241c38', [[x + 5, y + 2], [x + 8, y - 34]], 1); rect(c, '#f0a878', x + 8, y - 36, 1, 3); }
}

const beach = c => {
  c.save(); c.beginPath(); c.moveTo(0, 162); c.bezierCurveTo(150, 150, 290, 166, 330, 196); c.bezierCurveTo(360, 220, 420, 230, W, 226); c.lineTo(W, H); c.lineTo(0, H); c.clip();
  wash(c, ['#a8646c', '#704860', '#443054', '#241c3c'], 148, H);
  const r = rnd(5); for (let i = 0; i < 900; i++) { const q = Math.pow(r(), 0.7), y = 150 + q * 120; rect(c, r() > 0.55 ? '#38244c' : '#e89880', r() * W, y, 1 + q * 5, 1); }
  c.restore();
  stroke(c, '#ffd8b8', curve([[0, 161], [150, 156], [262, 170], [330, 196], [376, 218], [W, 226]]), 2);
};

// The writer, in the coat of the 1780s, a quill and his book before him.
function writer(blink) {
  const T = tones('#80483c', '#442430', '#e89868');
  return bust((c, s) => {
    shoulders(s, '#2c4c6c', { lit: '#ffb078', seed: 14 });
    s(g => { poly(g, '#f4ecdc', curve([[78, 112], [96, 122], [116, 110], [112, 138], [100, 164], [84, 140]], true)); for (const [y, w] of [[132, 22], [142, 18], [152, 12]]) stroke(g, '#c8bcc0', curve([[98 - w / 2, y - 3], [98, y + 2], [98 + w / 2, y - 4]]), 2); for (let y = 170; y < 214; y += 13) oval(g, '#e8b450', 112, y, 2.6, 2.6); stroke(g, '#1c2c48', curve([[74, 116], [86, 160], [96, 218]]), 4); });
    bigHead(c, s, { t: T, blink, look: [1.6, 2.2], iris: '#3c2014', brow: '#1c0c14', browW: 4, jaw: 'strong', nose: 1, mood: 'grave', blush: 0.08 });
    s(g => {
      poly(g, '#1c1018', curve([[58, 76], [56, 48], [72, 34], [100, 32], [120, 44], [123, 58], [108, 48], [88, 46], [74, 56], [70, 80], [62, 88]], true));
      for (let i = 0; i < 130; i++) { const x = 58 + hash(i, 1, 6) * 62, y = 34 + hash(i, 2, 6) * 22; rect(g, i % 3 ? '#38242c' : '#8c5c58', x, y, 2, 2); }
    });
    s(g => { poly(g, '#7c3c38', [[82, 188], [168, 178], [178, 212], [88, 222]]); poly(g, '#f4e8c8', [[88, 186], [124, 182], [126, 210], [94, 214]]); poly(g, '#e8d4b0', [[126, 182], [164, 180], [172, 208], [128, 210]]); for (let i = 0; i < 5; i++) { stroke(g, '#6c4450', [[94, 190 + i * 5], [118, 187 + i * 5]], 1); if (i < 3) stroke(g, '#6c4450', [[132, 188 + i * 5], [160, 186 + i * 5]], 1); } });
    s(g => { poly(g, '#fff8ec', curve([[150, 196], [152, 170], [164, 146], [172, 140], [170, 160], [160, 186]], true)); stroke(g, '#a89098', curve([[148, 204], [158, 176], [171, 143]]), 2); });
  });
}

export function memory(A) {
  A.image(A.bake('c13_memory_sky', W, H, dusk));
  const mirror = sheet(c => { dusk(c); palmares(c); }, W, 180);
  let gone = 0;
  A.live((c, f) => {
    water(c, f, mirror, { y0: SEA, y1: H, tint: '#343470', strength: 0.3, squash: 1.2, sway: 3, lines: '#ffc8a0', glints: [[SUN[0], 26, '#ffd890'], [SUN[0], 10, '#fff4c8']] });
    c.globalAlpha = 1 - gone * 0.85; caravel(c, 372 + Math.min(120, f * 0.5), 134, 0.55, 1, { haze: '#d8787c', fog: 0.2 + gone * 0.3, cross: null }); c.globalAlpha = 1;
  });
  A.image(A.bake('c13_memory_hill', W, H, c => { palmares(c); beach(c); }));
  A.live((c, f) => {
    for (const [x, y] of [[138, 100], [190, 116]]) thread(c, f, x, y - 20, { h: 46, w: 4, wind: 18, sway: 5, light: [1, 0.2], seed: x, alpha: 0.7, cols: ['#4c3458', '#8c5c74', '#f0a088'] });
    for (let i = 0; i < 6; i++) { const x = (f * 1.1 + i * 25) % 560 - 40, y = 60 + i * 6 + Math.sin(f / 5 + i) * 3, up = (f + i) % 4 < 2 ? -2 : 1; stroke(c, '#2c2450', [[x - 4, y + up], [x, y], [x + 4, y + up]], 1); }
  });
  // people who come down to the water to remember
  const folk = [0, 1].map(v => A.bake('c13_memory_folk' + v, W, H, c => {
    const lit = { light: 1, glowCol: '#ffb078', darkCol: '#1c1438', view: 'back', dir: 1 };
    person(c, 196, 196, 58, { ...lit, coat: '#e8d8c8', legs: '#e8d8c8', gown: true, sash: '#a84858', skin: '#7c4838', hat: 'wrap', hatCol: '#f0ecdc', arm: 'down' });
    person(c, 226, 202, 66, { ...lit, coat: '#3c5c6c', legs: '#2c2c48', skin: '#6c3c34', hat: 'none', arm: 'down', ph: v });
    person(c, 250, 205, 40, { ...lit, coat: '#c87c48', legs: '#3c2c48', skin: '#8c5440', arm: 'down', ph: v });
    person(c, 282, 214, 72, { ...lit, view: 'side', coat: '#e8dcd0', legs: '#e8dcd0', gown: true, skin: '#80483c', hair: '#140c14', hat: 'wrap', hatCol: '#d87c48', arm: 'carry', ph: v * 1.5, bend: 0.2 });
  }));
  const people = A.image(folk[0]);
  const face = [0, 1].map(v => A.bake('c13_memory_writer' + v, W, H, c => put(c, writer(v), -22, 52)));
  const him = A.image(face[0]);
  // the lamps, one after another, on the second line
  let lamps = 0;
  A.live((c, f) => {
    for (let i = 0; i < 30; i++) {
      const k = Math.max(0, Math.min(1, lamps * 30 - i)); if (!k) continue;
      const d = i / 30, x = 300 + hash(i, 1, 8) * 176 - d * 30 + Math.sin(f / 9 + i) * 2, y = 200 - d * 64 + hash(i, 2, 8) * 14 + Math.sin(f / 5 + i * 2), s = 1 - d * 0.6;
      c.globalAlpha = k; glow(c, '#ffb040', x, y - 3 * s, 13 * s, 9 * s, 0.75);
      poly(c, '#7c3c38', [[x - 5 * s, y], [x + 5 * s, y], [x + 3 * s, y + 3 * s], [x - 3 * s, y + 3 * s]]);
      poly(c, '#ffb040', [[x - 2 * s, y], [x + ((f + i) % 3) - 1, y - 7 * s], [x + 2 * s, y]]); rect(c, '#fff4c0', x - 0.5, y - 3 * s, Math.max(1, 2 * s), Math.max(1, 2 * s));
      for (let j = 1; j < 4; j++) { c.globalAlpha = k * (0.6 - j * 0.14); rect(c, '#ffc060', x - 3 * s + Math.sin(f / 2 + j + i), y + 3 * s + j * 3 * s, 6 * s, 1); }
      c.globalAlpha = 1;
    }
  });
  let since = null;
  return {
    tick(t, say) {
      if (say.line >= 1 && since === null) since = t;
      const s = since === null ? 0 : t - since;
      lamps = ease(s / 5200); gone = ease(s / 4000);
      people.setTexture(folk[Math.floor(t / 800) % 2]); him.setTexture(face[(t % 3500) < 160 ? 1 : 0]);
      zoomTo(A, 1.12 - 0.09 * ease(t / 9000), 240, 130);
    }
  };
}

// ---------------------------------------------------------------- ending 2: many voices

const night = c => {
  sky(c, { cols: ['#0a0c28', '#161c48', '#282c68', '#483c78', '#6c4c78'], y1: 156, stars: 150, seed: 14, sun: { at: [414, 40], r: 12, col: '#d8e0ff', core: '#f8f8ff', reach: 8 },
    clouds: [[62, 34, 0.9, 7, ['#181c48', '#2c3470', '#5c68a8'], [0.9, 0.1]], [330, 90, 0.7, 12, ['#181c48', '#282c68', '#505c98'], [0.7, -0.4]]] });
  poly(c, '#242454', curve([[0, 142], [70, 126], [150, 146], [240, 134], [330, 148], [420, 130], [480, 140], [480, 180], [0, 180]], true));
  poly(c, '#181840', curve([[0, 156], [110, 146], [220, 160], [340, 148], [480, 156], [480, 186], [0, 186]], true));
};

function baobab(c, x, foot, s) {
  const P = a => a.map(([u, v]) => [x + u * s, foot + v * s]), limb = (pts, w0, w1) => { stroke(c, '#140c28', curve(P(pts)), w0 * s, w1 * s); stroke(c, '#585488', curve(P(pts.map(([u, v]) => [u + w1 * 0.3, v - 0.5]))), 1); };
  poly(c, '#140c28', curve(P([[-22, 0], [-14, -20], [-15, -52], [-6, -62], [10, -62], [17, -50], [14, -18], [24, 0]]), true));
  for (const [u, col] of [[13, '#6c68a0'], [8, '#3c3468'], [-4, '#28204c']]) stroke(c, col, curve(P([[u, -2], [u - 2, -30], [u - 1, -56]])), 2);
  limb([[-8, -54], [-26, -66], [-42, -68]], 11, 3); limb([[0, -58], [-6, -82], [-20, -94]], 10, 2); limb([[4, -58], [14, -84], [12, -100]], 10, 2); limb([[10, -54], [30, -68], [48, -70]], 11, 3);
  for (const [u, v] of [[-42, -72], [-26, -70], [-20, -97], [-4, -88], [12, -104], [22, -86], [48, -74], [32, -72]]) for (let i = 0; i < 26; i++) oval(c, i % 4 ? '#181c40' : '#3c4478', x + (u + (hash(i, u) - 0.5) * 22) * s, foot + (v + (hash(i, v) - 0.5) * 11) * s, 3 * s, 2 * s);
}

const ground = c => {
  wash(c, ['#343060', '#242048', '#141030', '#0c0820'], 164, H);
  const r = rnd(21); for (let i = 0; i < 800; i++) { const q = Math.pow(r(), 0.7), x = r() * W, y = 166 + q * 104; stroke(c, r() > 0.55 ? '#0c0820' : '#54508c', [[x, y], [x + r() * 2 - 1, y - 1 - q * 5]], 1); }
};

export function close(A) {
  A.image(A.bake('c13_close_sky', W, H, night));
  let open = 1, rise = 0;
  A.live((c, f) => {
    for (let i = 0; i < 24; i++) if ((f + i * 7) % 16 < 3) rect(c, '#ffffff', hash(i, 1, 3) * W, hash(i, 2, 3) * 70, 2, 2);
    // the voices: many small lights rising into the night
    for (let i = 0; i < 150; i++) {
      const q = ((f * (0.18 + hash(i, 3) * 0.2) + i * 37) % 160) / 160, x = hash(i, 1, 9) * W + Math.sin(q * 7 + i) * 6, y = 168 - q * 156 * rise - hash(i, 2, 9) * 10;
      c.globalAlpha = Math.min(1, (1 - q) * 1.6) * rise; rect(c, i % 3 ? '#ffd080' : '#fff4d0', x, y, 1 + (i % 7 === 0), 1 + (i % 7 === 0)); if (i % 7 === 0) glow(c, '#ffb050', x, y, 6, 6, 0.6);
    }
    c.globalAlpha = 1;
    riftTear(c, f, 240, 80, open);
  });
  A.image(A.bake('c13_close_land', W, H, c => {
    ground(c); baobab(c, 44, 182, 1.25); palm(c, 470, 190, 118, -18, 1.2, { trunk: '#140c28', lit: '#585488', leaf: '#141430', leaf2: '#28305c', edge: '#585488' });
    for (const [x, y] of [[124, 160], [352, 158], [396, 163]]) { rect(c, '#241c44', x, y - 8, 20, 10); thatch(c, x, y - 8, 20, 11, ['#141030', '#302850', '#585488'], x); glow(c, '#ff9038', x + 10, y - 2, 16, 10, 0.5); rect(c, '#ffb050', x + 8, y - 5, 4, 7); }
  }));
  // Kongo, Benin, Asante and Palmares, each with a lamp
  const lamp = (c, x, y, s) => { glow(c, '#ffb040', x, y + 3, 18 * s, 14 * s, 0.7); rect(c, '#7c4c30', x - 3 * s, y + 2 * s, 6 * s, 5 * s); rect(c, '#ffe0a0', x - 1.5 * s, y - 2 * s, 3 * s, 5 * s); };
  const kin = [0, 1].map(v => A.bake('c13_close_kin' + v, W, H, c => {
    const lit = { glowCol: '#ffb860', darkCol: '#141038', arm: 'carry', hold: lamp, ph: v * 1.5 };
    person(c, 34, 214, 74, { ...lit, dir: 1, light: 1, coat: '#e8d8b8', legs: '#a8303c', gown: true, sash: '#a8303c', skin: '#70402f', hat: 'kufi', hatCol: '#e8d8b0' });                    // Kongo
    person(c, 70, 206, 64, { ...lit, dir: 1, light: 1, coat: '#b83c38', legs: '#b83c38', gown: true, sash: '#e8c070', skin: '#6c3c34', hat: 'wrap', hatCol: '#d85c48' });                          // Benin
    person(c, 414, 206, 66, { ...lit, dir: -1, light: -1, coat: '#e8a838', legs: '#2c7c5c', gown: true, sash: '#2c7c5c', skin: '#7c4838', hat: 'none', hair: '#140c14' });                       // Asante
    person(c, 450, 214, 76, { ...lit, dir: -1, light: -1, coat: '#8c6c50', legs: '#54405c', skin: '#6c3c34', hat: 'straw', hatCol: '#b89058' });                                               // Palmares
    c.save(); c.translate(-121, 0);      // stands in the gap between the archer and the mage
    // the golden stool of the Asante on its mat
    poly(c, '#7c3c38', [[356, 210], [398, 210], [402, 216], [352, 216]]);
    glow(c, '#ffc040', 377, 198, 30, 20, 0.5);
    poly(c, '#f0b030', curve([[360, 191], [364, 196], [377, 198], [390, 196], [394, 191], [392, 199], [377, 201], [362, 199]], true)); rect(c, '#c88820', 373, 200, 8, 8); rect(c, '#f0b030', 365, 201, 3, 7); rect(c, '#f0b030', 386, 201, 3, 7); rect(c, '#f0b030', 362, 208, 30, 3); stroke(c, '#fff0a0', curve([[361, 192], [377, 197], [393, 192]]), 1);
    c.restore();
  }));
  const people = A.image(kin[0]);
  A.live((c, f) => {
    mist(c, f, { y: 219, h: 8, speed: 0.25, seed: 9, gap: 0.5, alpha: 0.45, cols: ['#141030', '#28244c', '#585488'], light: [0.4, -0.9] });
    for (let i = 0; i < 16; i++) { const x = hash(i, 1, 5) * W, y = 168 + hash(i, 2, 5) * 48; if ((f + i * 5) % 20 < 9) { glow(c, '#d8ff80', x, y, 4, 4, 0.7); rect(c, '#f4ffc0', x, y, 1, 1); } }
  });
  const party = heroParty(A, { light: '#c8d0ff', ground: 218 });
  return {
    tick(t) {
      open = 1 - ease((t - 1300) / 1200); rise = ease((t - 1500) / 1800);
      people.setTexture(kin[Math.floor(t / 650) % 2]); party.tick(t); zoomTo(A, 1 + 0.07 * ease(t / 4000), 240, 110);
    }
  };
}

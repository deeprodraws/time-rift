// Chapter 10, the world economy: a Portuguese quay at dawn, the silver mountain
// of Potosi, silver crossing the ocean, and the way home.
// Facts: Stearns 8th ed., chapter 10. Original art, painted in code.

import { rect, poly, oval, curve, stroke, onto, rnd, wash } from '../core/anime.js';
import { W, H, ease, zoomTo, riftTear } from './kit.js';
import { plume, mist, thread } from './smoke.js';
import { strands } from './closeup.js';
import { tone, hash, sheet, glow, sky, water, clothFlag, flagPole, rubble, person } from './scenery.js';
import { sprite, carrack, junk, foam, gulls, town, bust, dropIn } from './ch9sea.js';

// The Portuguese royal flag, kept simple: a red shield on white.
const PORTUGAL = (k, q, r) => Math.abs((k - 0.45) * r) < 0.22 && q > 0.2 && q < 0.62 + 0.16 * (1 - Math.abs((k - 0.45) * r) / 0.22) ? '#c02c34' : '#f4ecdc';

// A caravel: a light hull and slanting sails that can take the wind from the side.
function caravel(c, x, y, s, f = 0) {
  const P = pts => pts.map(([u, v]) => [x + u * s, y + v * s]);
  for (const [u, top, yard] of [[26, 92, 46], [-12, 118, 62], [-44, 74, 34]]) {
    stroke(c, '#402430', P([[u, -10], [u, -top]]), Math.max(1, 3 * s));
    const a = [u + yard * 0.55, -top - 14], b = [u - yard * 0.55, -top + yard * 0.72], foot = [u - yard * 0.6, -18];
    poly(c, '#f4e4c0', curve(P([a, [u + yard * 0.34, -top + yard * 0.6], [u + 2, -28], foot])).concat(P([b])));
    poly(c, '#c8a89c', curve(P([[u - 2, -top + 22], [u - 6, -30], foot])).concat(P([b])));
    for (let i = 1; i < 4; i++) stroke(c, '#d8b8a0', curve(P([[a[0] - i * yard * 0.24, a[1] + i * yard * 0.3], [u + 6 - i * 9, -top + yard * 0.6 + i * 3], [u - i * 8, -26]])), 1);
    stroke(c, '#502c34', P([a, b]), Math.max(1, 2.6 * s));
  }
  const top = curve(P([[-64, -26], [-42, -12], [0, -10], [36, -13], [66, -24]]));
  poly(c, '#6c4434', [...top, ...P([[52, -2], [38, 6], [-44, 6], [-60, -4]])]);
  for (let i = 0; i < 4; i++) stroke(c, i % 2 ? '#3c2030' : '#a06c48', curve(P([[-60 + i, -18 + i * 5], [0, -6 + i * 3.4], [58 - i * 3, -16 + i * 5]])), 1);
  stroke(c, '#e0a868', top, 2);
  for (let u = -28; u < 40; u += 14) { rect(c, '#2c1828', x + u * s, y - 7 * s, 4 * s, 4 * s); rect(c, '#8c8498', x + u * s + 1, y - 6 * s, 4 * s, 2 * s); }   // gun ports
  clothFlag(c, f, x - 12 * s, y - 132 * s, 26 * s, 14 * s, { design: PORTUGAL, seed: 1 }); stroke(c, '#402430', P([[-12, -118], [-12, -134]]), 1);
}

// Lisbon across the water: the castle hill and the houses climbing to it.
const hillOf = x => Math.max(0, 46 - Math.abs(x - 340) * 0.22);
function lisbon(c, night) {
  const wall = night ? '#2c2c54' : '#d8a898', lit = night ? '#5c5c8c' : '#ffd8b0', foot = 104;
  for (let x = 250; x < 440; x++) { const h = hillOf(x) + 8; rect(c, night ? '#1c2044' : '#7c7088', x, foot - h + 6, 1, h + 30); rect(c, night ? '#3c4474' : '#d8a494', x, foot - h + 6, 1, 1); }
  rect(c, wall, 300, 46, 84, 18); for (let x = 300; x < 384; x += 8) rect(c, wall, x, 42, 4, 5);
  for (const [x, h] of [[294, 34], [330, 28], [378, 38]]) { rect(c, wall, x, 64 - h, 14, h); rect(c, lit, x, 64 - h, 2, h); for (let i = 0; i < 14; i += 5) rect(c, wall, x + i, 60 - h, 3, 5); rect(c, '#2c1c38', x + 6, 70 - h, 2, 6); }
  town(c, { x0: 190, seed: 33, night, haze: night ? '#24305c' : '#f0b8a0', rows: [[126, 0.3, 0.45, x => hillOf(x)], [142, 0.38, 0.3, x => hillOf(x) * 0.6], [158, 0.46, 0.16, x => hillOf(x) * 0.25], [176, 0.55, 0]] });
}

function quayFloor(c, night) {
  const cols = night ? ['#3c3458', '#2c2644', '#4c4470', '#1c1830'] : ['#c89880', '#9c7470', '#f4cca0', '#5c4054'];
  for (let j = 0, y = 204; y < H; j++, y += 10 + j * 2) {
    rect(c, cols[1], 0, y, W, 12 + j * 2);
    for (let x = -(j % 2) * 24, i = 0; x < W; x += 40 + j * 9, i++) { rect(c, hash(i, j, 3) > 0.5 ? cols[0] : tone(cols[0], cols[1], 0.5), x + 2, y + 2, 36 + j * 9, 9 + j * 2); rect(c, cols[2], x + 2, y + 2, 36 + j * 9, 1); }
  }
  rect(c, cols[3], 0, 203, W, 2); rect(c, cols[2], 0, 200, W, 3);
}

function sack(c, x, y, r, col) { poly(c, col, curve([[x - r, y], [x - r * 0.9, y - r], [x - r * 0.3, y - r * 1.5], [x + r * 0.3, y - r * 1.5], [x + r * 0.9, y - r], [x + r, y]], true)); stroke(c, '#5c3c38', [[x - r * 0.35, y - r * 1.4], [x + r * 0.35, y - r * 1.4]], 2); stroke(c, tone(col, '#fff0c8', 0.45), curve([[x + r * 0.3, y - r * 1.2], [x + r * 0.8, y - r * 0.6], [x + r * 0.75, y - 3]]), 2, 1); }
function barrel(c, x, y, w, h) { poly(c, '#8c5838', curve([[x - w / 2, y - h], [x + w / 2, y - h], [x + w * 0.62, y - h / 2], [x + w / 2, y], [x - w / 2, y], [x - w * 0.62, y - h / 2]], true)); for (let i = -2; i <= 2; i++) stroke(c, '#5c3428', [[x + i * w * 0.2, y - h], [x + i * w * 0.24, y - h / 2], [x + i * w * 0.2, y]], 1); for (const v of [0.15, 0.82]) rect(c, '#4c4458', x - w * 0.56, y - h * v, w * 1.12, 3); oval(c, '#c88c58', x, y - h, w / 2, 3); rect(c, '#f0b878', x + w * 0.4, y - h * 0.7, 2, h * 0.5); }

// ---------------------------------------------------------------- 1450 to 1750: the quay

export function quay(A) {
  const back = c => sky(c, { cols: ['#34407c', '#6c64a0', '#c88494', '#f8b47c', '#fce4a8'], y1: 176, stars: 18, seed: 4, sun: { at: [112, 118], r: 15, col: '#ffe090', reach: 9 },
    clouds: [[60, 34, 1.3, 7, ['#585088', '#b0789c', '#ffd0a0'], [0.6, 0.7]], [232, 52, 1.1, 2, ['#585088', '#a87498', '#fcc0a0'], [-0.6, 0.6]], [420, 26, 1.4, 16, ['#484480', '#8c6894', '#f0a898'], [-0.8, 0.4]]] });
  A.image(A.bake('c10_quay_sky', W, H, back));
  A.live((c, f) => gulls(c, f, 7, 50, '#5c3c60'));
  A.image(A.bake('c10_quay_town', W, H, c => lisbon(c, false)));
  const mirror = sheet(c => { back(c); lisbon(c, false); });
  A.live((c, f) => water(c, f, mirror, { y0: 178, y1: 206, tint: '#4c5490', strength: 0.3, squash: 2.4, sway: 2, lines: '#ffe0b0', glints: [[112, 20, '#ffe8a8']] }));
  const ships = [0, 1, 2, 3].map(v => sprite(A, 'c10_caravel' + v, 180, 170, c => caravel(c, 90, 156, 1.08, v * 4)));
  const ship = A.image(ships[0], 60, 40);
  A.image(A.bake('c10_quay_floor', W, H, c => {
    quayFloor(c, false);
    for (const [x, y, r, col] of [[168, 214, 13, '#d8b070'], [190, 218, 15, '#c89058'], [178, 224, 11, '#e0c088']]) sack(c, x, y, r, col);
    for (let i = 0; i < 46; i++) rect(c, ['#c8442c', '#e8a830', '#5c3820'][i % 3], 198 + hash(i, 1) * 26, 216 + hash(i, 2) * 8, 2, 2);     // spilled spice
    barrel(c, 252, 216, 24, 30); barrel(c, 280, 220, 22, 26);
    // a bronze gun waiting to go aboard
    poly(c, '#8c5c34', [[298, 204], [354, 196], [356, 208], [300, 218]]); stroke(c, '#ffd890', [[300, 205], [352, 198]], 2); oval(c, '#1c0c18', 356, 202, 3, 6); for (const x of [306, 334]) { oval(c, '#4c2c30', x, 220, 9, 9); oval(c, '#a86c48', x, 220, 3, 3); }
  }));
  const crew = [0, 1, 2, 3].map(v => A.bake('c10_quay_crew' + v, W, H, c => {
    const ph = v * Math.PI / 2, o = { light: -1, ph };
    person(c, 226, 205, 56, { ...o, dir: -1, coat: '#a8443c', legs: '#4c3c5c', hat: 'cap', hatCol: '#3c5c8c', arm: 'carry', bend: 0.2, hold: (g, x, y, s) => sack(g, x, y + 2, 13 * s + 4, '#d8b070') });
    person(c, 122, 204, 50, { ...o, dir: 1, coat: '#3c6c6c', legs: '#5c4048', skin: '#c88c68', hat: 'scarf', hatCol: '#c8a040', arm: 'carry', ph: ph + 2, hold: (g, x, y, s) => { rect(g, '#8c5838', x - 8 * s, y - 16 * s, 20 * s, 20 * s); rect(g, '#e8b070', x - 8 * s, y - 16 * s, 20 * s, 2); } });
    person(c, 318, 204, 48, { ...o, dir: -1, coat: '#6c5c8c', gown: true, legs: '#4c4050', hat: 'felt', hatCol: '#7c3438', arm: v < 2 ? 'up' : 'down' });
  }));
  const men = A.image(crew[0], 0, 0);
  const pilot = bust(A, 'c10_pilot', {
    flip: true, skin: ['#d8946c', '#885068', '#fcc08c'], coat: ['#2c5460', '#182c44', '#f0a878'], collar: ['#e8dcc8', '#a8889c'], iris: '#2c4c6c', brow: '#4c2c24', eye: 5, look: [2, -1], hair: ['#4c2c28', '#8c5c40'],
    beard: { col: '#5c3428', hi: '#b07850', lo: '#341c20', long: 0 },
    hat: (c, s) => { s(g => { poly(g, '#8c2c34', curve([[50, 52], [56, 28], [88, 16], [122, 22], [138, 44], [104, 40], [72, 48]], true)); onto(g, () => stroke(g, '#f0806c', curve([[88, 18], [120, 26], [134, 42]]), 3, 1)); }); s(g => { poly(g, '#641c30', curve([[52, 46], [88, 39], [128, 42], [130, 52], [92, 49], [58, 56]], true)); }); }
  })(332, 76);
  return {
    tick(t, say) {
      ship.setTexture(ships[Math.floor(t / 260) % 4]);
      // she casts off and stands out to sea once the talk turns to the voyages
      if (say?.line >= 1) this.from ??= t;
      const gone = this.from == null ? 0 : (t - this.from) / 110;
      ship.setPosition(Math.round(60 - gone), 40 + Math.round(Math.sin(t / 700) * 1.6));
      men.setTexture(crew[Math.floor(t / 300) % 4]); pilot.tick(t, say);
      zoomTo(A, 1 + 0.06 * ease(t / 9000), 200, 140);
    }
  };
}

// ---------------------------------------------------------------- about 1600: Potosi

export function potosi(A) {
  const back = c => {
    sky(c, { cols: ['#2c2458', '#5c3c6c', '#b05c6c', '#ec9464', '#fcc880'], y1: 160, stars: 40, seed: 12, sun: { at: [430, 118], r: 12, col: '#ffc868', reach: 9 }, clouds: [[80, 30, 1.2, 4, ['#44346c', '#8c5478', '#f49c74'], [1, 0.4]], [396, 44, 1.1, 9, ['#44346c', '#94587a', '#ffac74'], [0.4, 0.8]]] });
    for (let x = 0; x < W; x++) { const h = 34 + Math.sin(x / 40) * 12 + Math.sin(x / 13) * 4; rect(c, '#6c4874', x, 160 - h, 1, h + 20); rect(c, '#d88478', x, 160 - h, 1, 1); if (hash(x >> 2, 4) > 0.8) rect(c, '#e8e0f0', x, 161 - h, 1, 3); }
  };
  // the silver mountain: one great red cone, cut open on one side so we see inside
  const CX = 214, TOP = 26;
  const flank = y => (y - TOP) * 1.45 + 8 + Math.sin(y / 9) * 3;
  const galleries = [[176, 92, 74, 15], [152, 124, 104, 16], [204, 158, 94, 17]];
  const hill = c => {
    for (let y = TOP; y < 196; y++) {
      const half = flank(y);
      for (let x = Math.round(CX - half); x < CX + half; x++) {
        const p = (x - CX) / half, n = hash(x >> 2, y >> 2, 2);
        let col = p > 0.35 ? '#e8845c' : p > 0 ? '#c05c4c' : p > -0.4 ? '#8c3c4c' : '#642c48';
        if (n > 0.8) col = tone(col, '#ffc890', 0.22); else if (n < 0.2) col = tone(col, '#2c1030', 0.28);
        if (hash((x + y * 0.5) >> 4, 7) > 0.78 && (x + y) % 3) col = tone(col, '#3c1838', 0.25);
        rect(c, col, x, y, 1, 1);
      }
      rect(c, '#ffd0a0', CX + half - 2, y, 2, 1);
    }
    // switchback paths worn up the slope
    for (const p of [[[CX + 4, TOP + 16], [CX + 44, 74], [CX + 22, 96], [CX + 96, 132], [CX + 72, 148], [CX + 160, 186]]]) { stroke(c, '#5c2840', p, 3); stroke(c, '#f0a478', p.map(([a, b]) => [a, b - 2]), 1); }
    for (const [x, y, w, h] of galleries) {
      poly(c, '#24101c', curve([[x - w / 2, y + h / 2], [x - w / 2 - 3, y - h / 3], [x - w / 4, y - h / 2 - 2], [x + w / 4, y - h / 2 + 1], [x + w / 2 + 3, y - h / 3], [x + w / 2, y + h / 2]], true));
      rect(c, '#5c2c34', x - w / 2, y + h / 2 - 2, w, 2);
      for (let px = x - w / 2 + 6; px < x + w / 2; px += 22) { rect(c, '#8c5c3c', px, y - h / 2 + 1, 3, h - 2); rect(c, '#8c5c3c', px - 4, y - h / 2, 11, 3); }
      for (let i = 0; i < 26; i++) rect(c, i % 3 ? '#d8d8f0' : '#8c8cb0', x - w / 2 + hash(i, y) * w, y - h / 2 + hash(i, x) * 4, 2, 1);          // the vein of ore
    }
    for (const y of [[176, 99, 152, 116], [152, 132, 204, 150]]) { stroke(c, '#24101c', [[y[0], y[1]], [y[2], y[3]]], 6); for (let k = 0; k < 1; k += 0.14) stroke(c, '#c89058', [[y[0] + (y[2] - y[0]) * k - 3, y[1] + (y[3] - y[1]) * k], [y[0] + (y[2] - y[0]) * k + 3, y[1] + (y[3] - y[1]) * k]], 1); }
  };
  const ground = c => {
    wash(c, ['#a85c50', '#844448', '#5c2c3c', '#341828'], 188, H);
    const r = rnd(3); for (let i = 0; i < 900; i++) { const k = r() ** 0.7, y = 188 + k * (H - 188); rect(c, r() > 0.6 ? '#e89870' : '#3c1c30', r() * W, y, 1 + k * 3, 1); }
    // adobe works with tiled roofs, and the silver cast in bars
    for (const [x, w, h] of [[-6, 62, 40], [58, 40, 30]]) { rect(c, '#c88468', x, 192 - h, w, h); rect(c, '#8c4c4c', x, 192 - h, w * 0.35, h); for (let y = 196 - h; y < 190; y += 5) for (let i = x + (y % 10); i < x + w; i += 10) rect(c, '#9c5c50', i, y, 8, 1); poly(c, '#7c2c34', [[x - 4, 192 - h], [x + 8, 178 - h], [x + w - 8, 178 - h], [x + w + 4, 192 - h]]); for (let i = x + 4; i < x + w; i += 6) stroke(c, '#c85c48', [[i, 179 - h], [i - 2, 191 - h]], 1); rect(c, '#2c1420', x + w / 2 - 6, 174, 12, 18); }
    rubble(c, { x0: 96, x1: 300, y0: 192, y1: 204, n: 100, seed: 7, size: [2, 6], cols: ['#8c6c80', '#a8a0c0', '#8c4c4c'], light: '#f4f0ff' });
    for (let j = 0; j < 4; j++) for (let i = 0; i < 5 - j; i++) { const x = 254 + i * 19 + j * 9, y = 222 - j * 7; poly(c, '#8c8cac', [[x, y], [x + 17, y], [x + 14, y - 6], [x + 3, y - 6]]); rect(c, '#f4f4ff', x + 4, y - 6, 9, 1); rect(c, '#c8c8e0', x + 2, y - 4, 13, 2); }
  };
  A.image(A.bake('c10_potosi_sky', W, H, back));
  A.live((c, f) => { thread(c, f, 34, 140, { h: 90, w: 5, wind: 30, sway: 7, light: [1, 0], seed: 3, alpha: 0.8, cols: ['#4c2c50', '#8c5470', '#e09484'] }); });
  A.image(A.bake('c10_potosi_hill', W, H, c => { hill(c); ground(c); }));
  // porters in the galleries and on the path, and pickmen at the face
  const inside = [0, 1, 2, 3].map(v => A.bake('c10_potosi_men' + v, W, H, c => {
    const ph = v * Math.PI / 2;
    const load = (g, x, y, s) => { sack(g, x - 14 * s, y - 2 * s, 14 * s + 2, '#b89070'); };
    const pick = (g, x, y, s) => { stroke(g, '#c89058', [[x, y + 3], [x + 6 + (v % 2) * 3, y - 8 + (v % 2) * 8]], 1); stroke(g, '#c8c8e0', [[x + 2 + (v % 2) * 3, y - 11 + (v % 2) * 8], [x + 11 + (v % 2) * 3, y - 6 + (v % 2) * 8]], 2); };
    for (const [x, y, k] of [[150, 99, 1], [190, 99, 0], [118, 132, 0], [160, 132, 1], [190, 132, 0], [182, 166, 1], [214, 166, 1], [240, 166, 0]]) person(c, x, y, 24, { dir: k ? 1 : -1, light: 1, coat: hash(x, y) > 0.5 ? '#c8a078' : '#a8604c', legs: '#7c5c54', skin: '#b87850', hat: 'cap', hatCol: '#d8b890', arm: k ? 'carry' : 'up', bend: k ? 0.3 : 0.1, ph: ph + x, hold: k ? load : pick, line: null });
    for (let i = 0; i < 6; i++) { const q = (i + v / 4) / 6, x = 232 + q * 136, y = 66 + q * 116; person(c, x, y, 26, { dir: 1, light: 1, coat: i % 2 ? '#b86850' : '#c8a878', legs: '#5c3c48', skin: '#b87850', hat: 'cap', hatCol: '#8c4c54', arm: 'carry', bend: 0.32, ph: ph + i, hold: load }); }
  }));
  const men = A.image(inside[0], 0, 0);
  A.live((c, f) => {
    for (const [x, y, w] of galleries) for (let px = x - w / 2 + 16, i = 0; px < x + w / 2; px += 34, i++) { glow(c, '#ffa040', px, y - 3, 15, 12, 0.75 + Math.sin(f / 2 + px) * 0.12); rect(c, '#ffe090', px, y - 5 - ((f + i) % 3 === 0 ? 1 : 0), 2, 4); }
    mist(c, f, { y: 190, h: 7, speed: 0.4, seed: 9, gap: 0.55, alpha: 0.35, cols: ['#8c4c58', '#c87868', '#f4b088'], light: [1, -0.4] });
  });
  // the yard: an overseer with his staff, and a train of pack llamas going down with silver
  const llama = (c, x, y, ph, dir) => {
    const P = pts => pts.map(([u, v]) => [x + dir * u, y + v]), s = ph % 2 ? 3 : -3;
    for (const [u, d, col] of [[-12, -s, '#8c6c70'], [10, s, '#8c6c70'], [-9, s, '#e8d4c0'], [13, -s, '#e8d4c0']]) { stroke(c, col, P([[u, -16], [u + d, -1]]), 4, 3); rect(c, '#2c1828', x + dir * (u + d) - 2, y - 2, 4, 3); }
    poly(c, '#e8d4c0', curve(P([[-17, -24], [-6, -30], [10, -28], [17, -22], [13, -13], [-12, -13]]), true)); poly(c, '#e8d4c0', curve(P([[9, -26], [13, -44], [18, -48], [25, -44], [25, -40], [19, -39], [18, -22]]), true));
    for (const u of [13, 18]) poly(c, '#b89890', P([[u, -46], [u + 1, -54], [u + 3, -46]])); rect(c, '#1c1020', x + dir * 20 - 1, y - 45, 2, 2);
    poly(c, '#a83848', P([[-9, -29], [7, -29], [8, -18], [-10, -18]])); sack(c, x - dir * 2, y - 24, 8, '#b89070'); stroke(c, '#c8a8a0', curve(P([[-16, -22], [-12, -28], [-4, -30]])), 1);
  };
  const yard = [0, 1].map(v => A.bake('c10_potosi_yard' + v, W, H, c => {
    llama(c, 112, 214, v, -1); llama(c, 164, 210, v + 1, -1); llama(c, 214, 216, v, -1);
    person(c, 316, 210, 70, { dir: -1, light: 1, coat: '#2c2c48', legs: '#3c2c3c', skin: '#dca080', hat: 'felt', hatCol: '#242034', sash: '#c8a040', arm: 'down', ph: 0.4 });
    stroke(c, '#c89058', [[300, 176], [294, 212]], 2);
  }));
  const herd = A.image(yard[0], 0, 0);
  const miner = bust(A, 'c10_miner', {
    flip: true, skin: ['#b87450', '#683850', '#eca070'], coat: ['#8c4844', '#4c2438', '#f4a474'], collar: ['#c8a880', '#7c5464'], iris: '#2c1810', brow: '#1c101c', mood: 'grave', eye: 5, look: [2, 1], jaw: 'soft', hair: ['#1c1420', '#4c3448'],
    hat: (c, s) => { s(g => { poly(g, '#a83848', curve([[52, 54], [54, 28], [76, 12], [106, 10], [126, 26], [132, 50], [96, 44], [68, 50]], true)); onto(g, () => { for (const [y, col] of [[22, '#e8b848'], [31, '#3c6c7c'], [40, '#f0dcc0']]) stroke(g, col, curve([[50, y + 8], [90, y - 4], [134, y + 6]]), 3); stroke(g, '#ff9c78', curve([[104, 12], [124, 28], [130, 46]]), 3, 1); }); }); s(g => { poly(g, '#8c2c40', curve([[52, 50], [64, 52], [66, 80], [58, 98], [50, 82]], true)); }); },
    extra: c => { c.globalAlpha = 0.45; for (const [x, y, rx] of [[92, 90, 7], [112, 58, 5], [100, 104, 4]]) oval(c, '#3c2838', x, y, rx, 3); c.globalAlpha = 1; for (const [x, y] of [[104, 54], [80, 86], [116, 92]]) rect(c, '#f8e8ff', x, y, 1, 2); }
  })(324, 80);
  A.live((c, f) => { for (let i = 0; i < 30; i++) { const q = ((f * 0.35 + i * 13) % 90) / 90; rect(c, i % 4 ? '#d8a890' : '#f0f0ff', (i * 71 + q * 30) % W, 230 - q * 170 + Math.sin(f / 6 + i) * 3, 1, 1); } });
  return {
    tick(t, say) {
      men.setTexture(inside[Math.floor(t / 300) % 4]); herd.setTexture(yard[Math.floor(t / 420) % 2]); miner.tick(t, say);
      zoomTo(A, 1 + 0.08 * ease(t / 8000), 200, 130);
    }
  };
}

// ---------------------------------------------------------------- the world shrinks

export function galleons(A) {
  const SEA = 142, SUN = [236, 122];
  const back = c => sky(c, { cols: ['#24245c', '#4c3c78', '#a85474', '#f08458', '#fcc468'], y1: SEA, stars: 26, seed: 15, sun: { at: SUN, r: 22, col: '#ffd070', reach: 10 },
    clouds: [[76, 40, 1.4, 6, ['#3c306c', '#8c4c78', '#ff9c68'], [1, 0.5]], [396, 30, 1.5, 13, ['#3c306c', '#844878', '#f8906c'], [-1, 0.5]], [168, 90, 0.8, 2, ['#8c4874', '#e07060', '#ffd080'], [0.8, 0.4]], [330, 96, 0.9, 10, ['#8c4874', '#e07060', '#ffd080'], [-0.8, 0.4]]] });
  A.image(A.bake('c10_sea_sky', W, H, back));
  const mirror = sheet(back);
  A.live((c, f) => {
    water(c, f, mirror, { y0: SEA, y1: H, tint: '#38285c', strength: 0.3, squash: 1, sway: 4, lines: '#ffc890', glints: [[SUN[0], 34, '#ffc060'], [SUN[0], 12, '#fff0b0']] });
    for (let i = 0; i < 50; i++) { const d = hash(i, 8), y = SEA + 5 + d * d * 110, w = 4 + d * 24, x = (hash(i, 9) * 700 + f * (0.4 + d * 1.6)) % 540 - 40; stroke(c, '#201840', curve([[x, y + 2], [x + w / 2, y - 1 + Math.sin(f / 5 + i)], [x + w, y + 2]]), 1); }
  });
  const big = [0, 1, 2, 3].map(v => sprite(A, 'c10_galleon' + v, 200, 160, c => carrack(c, 96, 142, 1.12, -1, v * 4)));
  const east = sprite(A, 'c10_sea_junk', 150, 120, c => junk(c, 75, 104, 0.7, 1));
  const west = A.image(big[0], 250, 24), far = A.image(east, 60, 58);
  A.live((c, f) => { foam(c, f, 296, 168, 130, -1, '#ffe0c0'); foam(c, f, 135, 163, 80, 1, '#ffe0c0'); gulls(c, f, 5, 66, '#2c1c40', 4); });
  // our own deck: chests of silver coin on one side, what it buys on the other
  A.image(A.bake('c10_sea_deck', W, H, c => {
    poly(c, '#4c2834', [[0, 196], [W, 196], [W, H], [0, H]]); for (let y = 204; y < H; y += 11) rect(c, '#341c2c', 0, y, W, 2); for (let i = 0; i < 40; i++) rect(c, '#341c2c', hash(i, 1) * W, 197 + Math.floor(hash(i, 2) * 6) * 11, 2, 10);
    rect(c, '#6c3c34', 0, 190, W, 8); rect(c, '#ffb068', 0, 190, W, 2);
    for (const [x, y] of [[126, 214], [176, 218]]) {
      poly(c, '#6c4030', [[x - 24, y - 16], [x + 24, y - 16], [x + 22, y + 6], [x - 22, y + 6]]); poly(c, '#8c5838', curve([[x - 25, y - 18], [x - 20, y - 36], [x + 18, y - 38], [x + 25, y - 22]]));
      for (const u of [-20, 16]) rect(c, '#8c8498', x + u, y - 16, 4, 22); rect(c, '#2c1420', x - 21, y - 22, 42, 8);
      for (let i = 0; i < 60; i++) { const a = x - 20 + hash(i, x) * 40, b = y - 14 - hash(i, y) * 9 * (1 - Math.abs(a - x) / 24); oval(c, '#a8a8c4', a, b, 3, 1.6); rect(c, '#f8f8ff', a - 1, b - 1, 2, 1); }
    }
    for (let i = 0; i < 14; i++) oval(c, i % 2 ? '#e0e0f0' : '#a8a8c4', 196 + hash(i, 3) * 30, 224 + hash(i, 4) * 6, 3, 1.6);
    // porcelain in straw, bolts of silk
    for (let i = 0; i < 90; i++) stroke(c, i % 2 ? '#c89850' : '#8c6034', [[228 + hash(i, 5) * 74, 214 + hash(i, 6) * 12], [234 + hash(i, 7) * 74, 206 + hash(i, 8) * 16]], 1);
    const jar = (x, y, s) => { poly(c, '#f0ecf4', curve([[x - 5 * s, y - 34 * s], [x + 5 * s, y - 34 * s], [x + 4 * s, y - 28 * s], [x + 15 * s, y - 20 * s], [x + 12 * s, y - 4 * s], [x + 7 * s, y], [x - 7 * s, y], [x - 12 * s, y - 4 * s], [x - 15 * s, y - 20 * s], [x - 4 * s, y - 28 * s]], true)); poly(c, '#b0acd0', curve([[x - 14 * s, y - 20 * s], [x - 6 * s, y - 24 * s], [x - 5 * s, y - 2 * s], [x - 11 * s, y - 5 * s]], true)); stroke(c, '#2c449c', curve([[x - 13 * s, y - 18 * s], [x - 3 * s, y - 12 * s], [x + 4 * s, y - 20 * s], [x + 13 * s, y - 14 * s]]), 2); stroke(c, '#2c449c', [[x - 10 * s, y - 5 * s], [x + 10 * s, y - 5 * s]], 1); oval(c, '#2c449c', x, y - 34 * s, 6 * s, 2 * s); oval(c, '#2c449c', x + 3 * s, y - 16 * s, 2.4 * s, 2.4 * s); rect(c, '#ffffff', x + 7 * s, y - 24 * s, 2, 5 * s); };
    jar(244, 220, 1); jar(272, 224, 1.25); jar(298, 218, 0.8);
    for (const [x, y, col] of [[36, 222, '#a82c48'], [52, 210, '#d89838'], [30, 200, '#2c6c74']]) { poly(c, col, [[x - 22, y - 6], [x + 26, y - 12], [x + 28, y + 2], [x - 20, y + 8]]); stroke(c, tone(col, '#fff0d0', 0.45), [[x - 20, y - 4], [x + 24, y - 10]], 2); oval(c, tone(col, '#1c0c28', 0.35), x + 27, y - 5, 5, 7); oval(c, col, x + 27, y - 5, 2, 3); }
  }));
  const merchant = bust(A, 'c10_merchant', {
    flip: true, skin: ['#dca878', '#8c5868', '#fcd498'], coat: ['#2c3c74', '#18204c', '#ffa878'], collar: ['#d8c8b0', '#8c7490'], iris: '#2c1810', brow: '#241420', eye: 5, look: [2, 0], jaw: 'soft',
    beard: { col: '#241420', hi: '#5c3c50', lo: '#100810', long: 6 },
    hat: (c, s) => { s(g => { poly(g, '#1c1830', curve([[56, 52], [62, 24], [94, 14], [122, 22], [128, 46], [96, 42], [70, 48]], true)); onto(g, () => stroke(g, '#6c5c90', curve([[92, 16], [118, 24], [125, 44]]), 3, 1)); }); s(g => { poly(g, '#2c2444', curve([[54, 50], [90, 40], [130, 44], [128, 54], [92, 50], [58, 60]], true)); }); oval(c, '#3c8c74', 104, 45, 4, 4); rect(c, '#c8f0d8', 102, 43, 2, 2); }
  })(322, 78);
  A.live((c, f) => { for (let i = 0; i < 8; i++) if ((f + i * 5) % 16 < 2) { const x = 110 + hash(i, 4) * 90, y = 190 + hash(i, 5) * 20; rect(c, '#ffffff', x - 2, y, 5, 1); rect(c, '#ffffff', x, y - 2, 1, 5); } });
  return {
    tick(t, say) {
      west.setTexture(big[Math.floor(t / 250) % 4]); west.setPosition(Math.round(254 - t / 260), 24 + Math.round(Math.sin(t / 640) * 2));
      far.setPosition(Math.round(52 + t / 300), 58 + Math.round(Math.sin(t / 560 + 2)));
      merchant.tick(t, say); zoomTo(A, 1 + 0.07 * ease(t / 9000), 220, 130);
    }
  };
}

// ---------------------------------------------------------------- the way home

export function home(A) {
  const back = c => sky(c, { cols: ['#070a20', '#121a40', '#24305c', '#44487c', '#6c5c8c'], y1: 176, stars: 150, seed: 19, sun: { at: [92, 40], r: 12, col: '#e8ecff', core: '#fbfcff' }, clouds: [[182, 34, 1.1, 4, ['#181c40', '#30345c', '#7c84b4'], [-0.9, 0.1]], [424, 70, 1.2, 8, ['#181c40', '#343860', '#6c74a4'], [-0.8, -0.2]]] });
  A.image(A.bake('c10_home_sky', W, H, back));
  A.live((c, f) => { for (let i = 0; i < 24; i++) if ((f + i * 9) % 29 < 3) rect(c, '#ffffff', hash(i, 1, 18) * W, hash(i, 2, 18) * 80, 2, 2); });
  A.image(A.bake('c10_home_town', W, H, c => lisbon(c, true)));
  const mirror = sheet(c => { back(c); lisbon(c, true); });
  A.live((c, f) => water(c, f, mirror, { y0: 178, y1: 206, tint: '#101c48', strength: 0.3, squash: 2.4, sway: 2, lines: '#a8bce8', glints: [[92, 16, '#dce6ff'], [300, 6, '#ffa850'], [398, 6, '#ffa850']] }));
  const s = sprite(A, 'c10_home_ship', 180, 170, c => caravel(c, 90, 156, 0.8));
  const ship = A.image(s, 30, 40);
  let now = 0;
  A.image(A.bake('c10_home_floor', W, H, c => {
    quayFloor(c, true);
    barrel(c, 40, 222, 24, 30); barrel(c, 66, 226, 22, 26); for (const [x, y, r] of [[420, 218, 13], [444, 224, 15]]) sack(c, x, y, r, '#8c7480');
  }));
  A.live((c, f) => {
    for (const [x, y] of [[96, 188], [388, 188]]) { stroke(c, '#241830', [[x, y], [x, 214]], 2); glow(c, '#ffa844', x, y, 34, 30, 0.65 + Math.sin(f / 3 + x) * 0.06); rect(c, '#3c2430', x - 3, y - 6, 7, 2); rect(c, '#ffd070', x - 2, y - 4, 5, 8); rect(c, '#fff0b0', x - 1, y - 2 + (f % 3 === 0), 2, 4); rect(c, '#3c2430', x - 3, y + 4, 7, 2); }
    riftTear(c, f, 240, 78, 1 - ease((now - 1300) / 1400));
    // the silver keeps moving: coins of light drawn away over the water as the rift shuts
    for (let i = 0; i < 30; i++) { const q = ((f + i * 11) % 90) / 90; if (now > 1300) { c.globalAlpha = 1 - q * 0.7; const x = 240 - q * 190 + Math.sin(i) * 20, y = 90 + q * 70 + Math.sin(q * 6 + i) * 10; oval(c, '#c8c8e8', x, y, 2, 2); rect(c, '#ffffff', x - 1, y - 1, 1, 1); } } c.globalAlpha = 1;
  });
  const party = dropIn(A, [88, 160, 248, 320], { light: '#c8d0ff', ground: 217 });
  return { tick(t) { now = t; party.tick(t + 2000); ship.setPosition(30, 40 + Math.round(Math.sin(t / 800))); zoomTo(A, 1 + 0.08 * ease(t / 4000), 240, 110); } };
}

export default { quay, potosi, galleons, home };

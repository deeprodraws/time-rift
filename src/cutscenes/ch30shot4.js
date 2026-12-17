// Chapter 30, shot 4: the pact. A pen signs under warm lamplight, three delegates
// watch in silence, then the whole table applauds and the pages lift off it to
// show the ages that led here.

import { rect, poly, oval, curve, stroke, onto, rnd, wash, mix } from '../core/anime.js';
import { W, H, talkFace } from './kit.js';
import { layer } from './ch2cityfolk.js';
import { sheetOf } from './closeup.js';
import { reel, look, bloom, glide, span } from './ch30reel.js';
import { flagpole, tower } from './ch30paris.js';
import { elder, minister, envoy, modern } from './ch30people.js';
import { print } from './ch30map.js';
import { page, PW, PH } from './ch30ages.js';

// ---------------------------------------------------------------- scene 0: the pen

// The signature, one long stroke with loops, in picture pixels.
const INKED = curve([[92, 164], [104, 132], [120, 112], [128, 122], [112, 150], [100, 172], [118, 166], [132, 148], [142, 148], [138, 164], [152, 160], [162, 146], [166, 164], [180, 148], [186, 164], [202, 130], [212, 110], [214, 124], [200, 160], [214, 164], [228, 150], [236, 150], [230, 166], [246, 160], [262, 148], [270, 164], [292, 152], [318, 156]]);
const UNDER = curve([[300, 178], [230, 184], [150, 182], [112, 188], [190, 192], [306, 184]]);

const sheetOfPaper = A => A.bake('c30g_paper', W, H, c => {
  wash(c, ['#54281c', '#3c1c18'], 0, H);
  for (let i = 0; i < 60; i++) { const y = (i * 37) % H; stroke(c, i % 2 ? '#6c3822' : '#341814', curve([[0, y], [160, y + 4], [330, y - 3], [W, y + 2]]), 1); }
  layer(c, g => {
    poly(g, '#f8e8c8', [[34, -10], [452, -10], [470, H + 10], [14, H + 10]]);
    onto(g, () => {
      const r = rnd(5); for (let i = 0; i < 700; i++) rect(g, r() > 0.5 ? '#fff4dc' : '#ecd8b4', r() * W, r() * H, 2 + r() * 5, 1);
      const s = 'CLIMATE PACT'; print(g, s, 240, 26, '#5c3440', null, 3);
      for (let k = 0; k < 4; k++) { const y = 58 + k * 9; let x = 66; const q = rnd(k + 9); while (x < 408) { const w = 6 + q() * 24; rect(g, '#b09080', x, y, Math.min(w, 412 - x), 3); x += w + 5; } }
      rect(g, '#8c6458', 78, 176, 250, 1); stroke(g, '#8c6458', [[64, 166], [72, 176]], 2); stroke(g, '#8c6458', [[72, 166], [64, 176]], 2);
      rect(g, '#b09080', 78, 226, 250, 1);
      stroke(g, '#3c4c84', curve([[350, 120], [362, 104], [372, 128], [384, 108], [392, 126], [410, 114], [432, 122]]), 2); rect(g, '#b09080', 346, 134, 90, 1);       // somebody signed before
      oval(g, '#8c2030', 404, 182, 20, 19); oval(g, '#c83848', 402, 179, 17, 16); oval(g, '#e87070', 396, 172, 6, 4); for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; rect(g, '#8c2030', 402 + Math.cos(a) * 11, 179 + Math.sin(a) * 10, 2, 2); } poly(g, '#8c2030', [[402, 171], [405, 177], [411, 178], [406, 182], [408, 188], [402, 185], [396, 188], [398, 182], [393, 178], [399, 177]]);
    });
  }, '#2c1418');
  onto(c, () => { for (let i = 0; i < 8; i++) { c.globalAlpha = 0.05; oval(c, '#ffe0a0', 190, 120, 70 + i * 30, 46 + i * 20); c.globalAlpha = 0.09; poly(c, '#2c1024', [[W, 0], [W, H], [W - 30 - i * 18, H], [W - i * 12, 0]]); poly(c, '#2c1024', [[0, H], [0, H - 14 - i * 8], [W, H - i * 9], [W, H]]); } c.globalAlpha = 1; });
});

const NIB = [40, 400], HW = 400, HH = 430, DX = 0.6, DY = -0.8;
// The pen alone, so close that whoever holds it is out of the picture. The nib
// touches the paper at NIB and the barrel runs off the top.
const bigPen = A => A.bake('c30g_pen', HW, HH, c => {
  const sheet = sheetOf(c, HW, HH), at = (d, q = 0) => [NIB[0] + DX * d - DY * q, NIB[1] + DY * d + DX * q], bar = (a, b, wa, wb = wa) => [at(a, -wa), at(b, -wb), at(b, wb), at(a, wa)];
  sheet(g => {
    poly(g, '#1c2c58', [at(58, -11), at(84, -15), at(520, -18), at(520, 18), at(84, 15), at(58, 11)]);
    onto(g, () => {
      [['#101a3c', 18, 8], ['#2c447c', 4, -12], ['#4868a8', -5, -14], ['#88acdc', -10, -13]].forEach(([col, q0, q1]) => poly(g, col, [at(56, q0 * 0.8), at(520, q0), at(520, q1), at(56, q1 * 0.8)]));
      for (const d of [84, 196]) { poly(g, '#b87c28', bar(d, d + 11, 20)); poly(g, '#f0c858', [at(d, -20), at(d + 11, -20), at(d + 11, 4), at(d, 4)]); poly(g, '#fff4c0', [at(d, -13), at(d + 11, -13), at(d + 11, -8), at(d, -8)]); stroke(g, '#6c4418', [at(d, -20), at(d, 20)], 1); stroke(g, '#6c4418', [at(d + 11, -20), at(d + 11, 20)], 1); }
    });
  });
  sheet(g => {                          // the gold nib
    poly(g, '#e0a838', curve([at(0), at(18, -5), at(40, -12), at(62, -10), at(62, 10), at(40, 12), at(18, 5)], true));
    onto(g, () => {
      poly(g, '#fff0a8', [at(0), at(18, -6), at(40, -13), at(62, -11), at(62, -4), at(30, -3)]); poly(g, '#a86c20', [at(6, 1), at(30, 5), at(62, 5), at(62, 14), at(20, 12)]);
      stroke(g, '#4c2c14', [at(0), at(36)], 1); oval(g, '#4c2c14', ...at(38), 3, 3); stroke(g, '#1c2460', [at(0), at(7)], 3, 2);
    });
  });
});

// ---------------------------------------------------------------- scene 1: three faces

const LONG = 760;
const roomBehind = A => A.bake('c30g_behind', LONG, H, c => {
  wash(c, ['#2c1424', '#5c2c30', '#8c4c38'], 0, H, 0, LONG);
  rect(c, '#2c1424', 0, 0, LONG, 10);
  for (let i = 0; i < 8; i++) {                  // tall dark windows with the lit city outside
    const x = 22 + i * 98; rect(c, '#3c1c24', x - 5, 14, 66, 172); rect(c, '#c88850', x - 3, 16, 62, 168); wash2(c, x, 20);
    if (i % 3 === 1) tower(c, x + 28, 168, 110, ['#4c2c3c', '#c08040', '#ffd078'], 1); else { const r = rnd(i); for (let k = 0; k < 4; k++) { const h = 30 + r() * 40; rect(c, '#1c1c40', x + k * 14, 180 - h, 14, h); for (let y = 184 - h; y < 178; y += 7) for (const q of [3, 8]) if (r() > 0.5) rect(c, '#ffc868', x + k * 14 + q, y, 3, 3); } }
    rect(c, '#8c5838', x + 26, 18, 3, 164); rect(c, '#8c5838', x, 92, 56, 3);
    poly(c, '#7c2434', [[x - 16, 8], [x + 12, 8], [x + 2, 80], [x - 6, 186], [x - 18, 186]]); poly(c, '#a83c44', [[x - 13, 8], [x - 5, 8], [x - 8, 90], [x - 14, 186]]); stroke(c, '#e8b858', [[x - 12, 98], [x + 2, 92]], 3);
  }
  rect(c, '#48202c', 0, 186, LONG, 90); rect(c, '#b07048', 0, 186, LONG, 2);
});
function wash2(c, x, y) { c.save(); c.beginPath(); c.rect(x, y, 56, 160); c.clip(); wash(c, ['#14143c', '#34306c', '#785088'], 0, 185, x, x + 56); for (let i = 0; i < 12; i++) rect(c, '#f0e8d0', x + (i * 29) % 56, y + (i * 17) % 70, 1, 1); c.restore(); }

// ---------------------------------------------------------------- scene 2: the whole table

const tableRoom = A => A.bake('c30g_room', W, H, c => {
  wash(c, ['#24102c', '#54283c', '#a85c44', '#e8a060'], 0, 190);
  bloom(c, 240, 150, 260, 120, '#ffd890', 0.05, 7);
  for (let i = 0; i < 9; i++) { const x = -14 + i * 60; rect(c, '#4c2434', x, 20, 22, 170); rect(c, '#8c4c48', x + 2, 20, 5, 170); rect(c, '#c88858', x - 4, 16, 30, 6); oval(c, '#ffe8a8', x + 11, 78, 4, 6); bloom(c, x + 11, 78, 22, 22, '#ffd890', 0.08, 4); }
  rect(c, '#2c1428', 0, 0, W, 17); rect(c, '#e8b858', 0, 16, W, 1);
});
const tableFront = A => A.bake('c30g_table', W, H, c => {
  rect(c, '#1c1030', 0, 178, W, 6); rect(c, '#f4ecdc', 0, 180, W, 8); rect(c, '#c8b8b0', 0, 187, W, 2); rect(c, '#24407c', 0, 189, W, 90);
  for (let x = 0; x < W; x += 15) { rect(c, '#1c3064', x, 189, 5, 90); rect(c, '#3c64a8', x + 8, 189, 2, 90); }
  stroke(c, '#e8c060', curve([...Array(17)].map((_, i) => [i * 30, i % 2 ? 203 : 193])), 3);
  for (let i = 0; i < 7; i++) { const x = 28 + i * 64; poly(c, '#b8a088', [[x, 184], [x + 24, 184], [x + 21, 178], [x + 4, 178]]); poly(c, '#ffffff', [[x + 1, 183], [x + 23, 183], [x + 20, 178], [x + 5, 178]]); rect(c, '#a8d0f0', x + 34, 172, 6, 10); rect(c, '#f0fcff', x + 34, 172, 2, 10); }
});
const HALL = [
  ['a', { suit: 1, do: 'short', hair: '#b8b0b8', skin: '#d8a078', coat: '#34384c' }, 1], ['b', { hat: 'wrap', hatCol: '#e89030', hair: '#1c1018', skin: '#7c4c34', coat: '#a83c58' }, 1], ['c', { suit: 1, do: 'bun', hair: '#5c3020', skin: '#f0c8a4', coat: '#2c7c74' }, 1], ['d', { suit: 1, do: 'short', hair: '#1c1420', skin: '#e0b084', coat: '#54447c', tie: '#e0a030' }, 1],
  ['e', { suit: 1, do: 'long', hair: '#2c1820', skin: '#c08860', coat: '#b87830' }, -1], ['f', { suit: 1, do: 'short', hair: '#4c2c1c', skin: '#8c5a3c', coat: '#3c5484', beard: 1 }, -1], ['g', { do: 'bun', hair: '#d8d0d8', skin: '#e8b898', coat: '#7c3c6c' }, -1], ['h', { suit: 1, do: 'short', hair: '#1c1018', skin: '#6c4030', coat: '#40444c', tie: '#3c9c68' }, -1]];
const RISE = 1900, NEXT = 620;

export function signing(A) {
  const R = reel(A);
  let line = -1;

  R.img(0, sheetOfPaper(A));
  const done = t => span(t, 900, 3500), tail = t => span(t, 3500, 4000);
  const nibAt = t => { const k = done(t), q = tail(t), [p, u] = q > 0 ? [UNDER, q] : [INKED, k], i = u * (p.length - 1), a = p[Math.floor(i)], b = p[Math.min(p.length - 1, Math.floor(i) + 1)], f = i % 1; return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f]; };
  R.live(0, (c, f, t) => {
    for (const [p, k] of [[INKED, done(t)], [UNDER, tail(t)]]) {
      const n = Math.floor(k * (p.length - 1)); if (n < 1) continue; const s = p.slice(0, n + 1);
      stroke(c, '#1c2460', s, 4); stroke(c, '#34489c', s, 2); const wet = s.slice(-16); if (wet.length > 1) { stroke(c, '#5c7ce0', wet, 3); stroke(c, '#e8f4ff', wet.map(([x, y]) => [x - 1, y - 1]), 1); }
    }
    const g = (f * 9) % 420; for (let i = 0; i < INKED.length; i += 2) if (i < done(t) * INKED.length && Math.abs(INKED[i][0] - g) < 8) rect(c, '#ffffff', INKED[i][0] - 1, INKED[i][1] - 1, 2, 2);       // a gleam runs along the ink
  });
  const shade = R.img(0, A.bake('c30g_shade', HW, HH, c => { c.globalAlpha = 0.28; poly(c, '#3c1420', [[NIB[0], NIB[1]], [NIB[0] + 60, NIB[1] - 34], [HW, NIB[1] - 190], [HW, NIB[1] - 140], [NIB[0] + 70, NIB[1] - 14]]); c.globalAlpha = 1; }));
  const hand = R.img(0, bigPen(A));
  R.live(0, (c, f) => { for (let i = 0; i < 26; i++) { const x = (i * 73 + Math.sin(f / 11 + i) * 14 + W) % W, y = (i * 41 + f * 0.35 * (1 + i % 3)) % 220; c.globalAlpha = 0.35 + 0.3 * Math.sin(f / 5 + i); rect(c, '#fff0c0', x, y, 1 + i % 2, 1 + i % 2); } c.globalAlpha = 1; });

  const back = R.img(1, () => roomBehind(A));
  let slide = 0;
  R.live(1, (c, f) => {
    for (let i = 0; i < 8; i++) flagpole(c, f * 0.6, 60 + i * 105 - slide * 0.62, 214, 168, 44, 28, i * 7 + 3, { dark: 0.28 });
    for (let i = 0; i < 4; i++) { const x = 170 + i * 210 - slide * 0.62; bloom(c, x, 60, 46, 40, '#ffd890', 0.05 + 0.01 * Math.sin(f / 3 + i), 5); rect(c, '#3c1c24', x - 1, 0, 2, 46); poly(c, '#d89848', [[x - 13, 58], [x - 7, 45], [x + 7, 45], [x + 13, 58]]); rect(c, '#fff8d8', x - 10, 58, 20, 3); }
  });
  const WARM = { light: '#ffd890' }, faces = [elder, minister, envoy].map((who, i) => ({ who, i, im: R.img(1, () => who(A, [0, 0], WARM), i * 210, 34) }));
  R.live(1, (c, f) => {
    rect(c, '#1c1018', 0, 214, W, 60); rect(c, '#c88858', 0, 214, W, 2);
    for (let i = 0; i < 24; i++) { const x = (i * 67 + Math.sin(f / 10 + i) * 12 - slide * 1.3 + 2000) % W; c.globalAlpha = 0.4 + 0.3 * Math.sin(f / 4 + i); rect(c, '#fff0c0', x, (i * 43 + f * 0.4) % 214, 1 + i % 2, 1 + i % 2); } c.globalAlpha = 1;
  });

  R.img(2, () => tableRoom(A));
  R.live(2, (c, f) => { for (let i = 0; i < 11; i++) flagpole(c, f, 12 + i * 45, 190, 116 + (i % 2) * 8, 28, 18, i * 5 + 2, { dark: 0.12 }); });
  const folk = HALL.map(([n, o, dir], i) => ({ n, o: { ...o, act: 'clap' }, dir, im: R.img(2, () => modern(A, 'g' + n, { ...o, act: 'clap' }, dir, 0, '#ffe0a0'), -12 + i * 58, 96 + (i % 2) * 4) }));
  R.img(2, () => tableFront(A));
  R.live(2, (c, f, t) => {
    for (let i = 0; i < 5; i++) {               // camera flashes from the press
      const n = Math.floor(f / 7 + i * 1.7), on = f % 7 === (i * 3) % 7, x = (n * 131 + i * 97) % W; if (!on || (t > RISE + 900 && i > 1)) continue;
      bloom(c, x, 206, 70, 50, '#ffffff', 0.13, 5); for (const [a, b] of [[26, 2], [2, 26], [12, 12]]) { poly(c, '#ffffff', [[x - a, 206], [x, 206 - 2], [x + a, 206], [x, 208]]); poly(c, '#ffffff', [[x - 1, 206], [x, 206 - b], [x + 2, 206], [x, 206 + b]]); }
    }
    const k = span(t, RISE - 300, RISE + 1400); if (k > 0) { c.globalAlpha = 0.5 * k; rect(c, '#180a28', 0, 0, W, H); c.globalAlpha = 1; }
    for (let i = 0; i < 5; i++) {                // light under each page as it climbs
      const u = glide((t - RISE - i * NEXT) / 1200); if (u <= 0) continue; const [x, y] = home(i, u, t); bloom(c, x, y, 70, 52, '#ffd890', 0.07 * u, 5);
      for (let j = 0; j < 8; j++) { const q = ((f * 1.6 + j * 9 + i * 5) % 40) / 40; rect(c, j % 2 ? '#ffe8a0' : '#ffffff', x + Math.sin(j * 2.4 + i) * 46, y + 36 + q * 34, 2 - q, 2 - q); }
    }
  });
  const pages = [0, 1, 2, 3, 4].map(i => R.img(2, () => page(A, 'blank', 0), 0, 0).setAlpha(0));

  return {
    tick(t, say) {
      if (say.line >= 1 && line < 0) { line = t; if (R.cut(2, t)) A.scene.cameras.main.flash(300, 255, 244, 220); }
      if (R.on === 0 && t > 4600) { R.cut(1, t); A.scene.cameras.main.flash(160, 60, 24, 20); }
      R.now = t; const s = t - R.since, f = Math.floor(s / 83);
      if (R.on === 0) {
        let [x, y] = nibAt(s); const off = glide(1 - s / 800) + glide(span(s, 4050, 4600)); x += 60 * off; y -= 26 * off;
        hand.setPosition(Math.round(x) - NIB[0], Math.round(y) - NIB[1]); shade.setPosition(Math.round(x + off * 14) - NIB[0] + 5, Math.round(y + off * 40) - NIB[1] + 9);
        const m = glide(s / 4200); look(A, 1.5 - 0.42 * m, 110 + 150 * m, 168 - 60 * m);
      } else if (R.on === 1) {
        slide = Math.round(212 * glide(s / 5200)); back.setX(-Math.round(slide * 0.45));
        faces.forEach(m => { const nod = s > 1200 + m.i * 1500 && s < 1900 + m.i * 1500 ? 3 : 0; m.im.setTexture(m.who(A, [0, talkFace(s, false, m.i * 5)[1]], WARM)).setPosition(8 + m.i * 206 - slide, 36 + (m.i === 1 ? -4 : 0) + nod + Math.round(Math.sin(s / 560 + m.i * 2) * 1.5)); });
        look(A, 1.06 + 0.06 * glide(s / 6000), 240, 110);
      } else {
        folk.forEach((m, i) => m.im.setTexture(modern(A, 'g' + m.n, m.o, m.dir, (Math.floor(s / 70) + i * 3) % 8, '#ffe0a0')));
        pages.forEach((p, i) => {
          const u = (s - RISE - i * NEXT) / 1200; if (u <= 0) { p.setAlpha(0); return; }
          const k = glide(u), [x, y] = home(i, k, s), turn = u < 1 ? Math.cos(u * Math.PI * 3) : 1, shown = u > 0.5, z = 0.25 + 0.75 * k, w = Math.max(0.06, Math.abs(turn)) * z;
          p.setTexture(page(A, shown ? i : 'blank', f + i)).setAlpha(1).setScale(w, z).setPosition(Math.round(x - PW * w / 2), Math.round(y - PH * z / 2));
        });
        look(A, 1.4 - 0.38 * glide(s / 1700), 240, 150);
      }
    }
  };
}
// Where page i is, k 0 (on the table) to 1 (in its place in the arc).
function home(i, k, t) { const a = [[62, 128], [128, 58], [240, 96], [352, 58], [418, 128]][i], x0 = 60 + i * 90; return [x0 + (a[0] - x0) * k, 178 + (a[1] - 178) * k + Math.sin(t / 420 + i * 1.6) * 2.5 * k]; }

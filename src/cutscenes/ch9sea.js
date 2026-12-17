// Shared by the chapter 9, 10 and 11 shots: sailing ships, a Mediterranean hill
// town, small figures and one big close-up bust. Original art, painted in code.

import { rect, poly, oval, curve, stroke, onto, outline, rnd } from '../core/anime.js';
import { W, H } from './kit.js';
import { hero, HERO_FRAMES, HERO_FOOT } from './heroes.js';
import { tones, sheetOf, bigHead, fullBeard, strands } from './closeup.js';
import { tone, hash, sheet, frontWall, houseFront, glow, clothFlag } from './scenery.js';

export const INK = '#1c1026';

// A picture of its own that can be moved about: baked at w x h, then placed.
export const sprite = (A, name, w, h, paint, line = INK) => A.bake(name, w, h, c => { paint(c); if (line) outline(c, w, h, line); });

// ---------------------------------------------------------------- ships

// A hull from bow to stern, waterline at y. dir 1: the bow is on the right.
function hull(c, x, y, L, s, dir, { wood = '#6c4434', lit = '#c88c58', dark = '#2c1a28', sternUp = 16, bowUp = 9 }) {
  const P = pts => pts.map(([u, v]) => [x + dir * u * s, y + v * s]), h = L / 2;
  const top = curve(P([[-h - 4, -14 - sternUp], [-h * 0.55, -13], [0, -11], [h * 0.6, -13], [h + 10, -12 - bowUp]]));
  poly(c, wood, [...top, ...P([[h - 6, 2], [h - 18, 6], [-h + 12, 6], [-h - 1, -2]])]);
  for (let i = 0; i < 4; i++) stroke(c, i % 2 ? dark : tone(wood, lit, 0.35), curve(P([[-h - 2, -9 - sternUp * 0.5 + i * 4], [0, -7 + i * 3.4], [h + 6 - i * 4, -9 - bowUp * 0.5 + i * 4]])), 1);
  stroke(c, lit, top, Math.max(1, 2.4 * s)); stroke(c, dark, top.map(([a, b]) => [a, b + 2.4 * s]), 1);
  poly(c, dark, P([[-h + 2, 3], [h - 8, 3], [h - 18, 6], [-h + 12, 6]]));
}

// A square sail bellied by the wind. cross: the red cross of the Portuguese ships.
function squareSail(c, x, y, w, h, dir, cross) {
  const belly = 0.16 * w, edge = k => Math.sin(k * Math.PI);
  for (let j = 0; j < h; j++) {
    const k = (j + 0.5) / h, half = w / 2 * (0.9 + 0.1 * k), shift = dir * belly * edge(k);
    for (let i = -half; i < half; i++) {
      const p = i / half;
      let col = p * dir > 0.45 ? '#fff0cc' : p * dir > -0.15 ? '#f0dcb4' : p * dir > -0.6 ? '#d0b498' : '#a88c88';
      if (((i + w) / (w / 5) | 0) !== ((i + 1 + w) / (w / 5) | 0)) col = tone(col, '#705060', 0.35);
      if (cross && ((Math.abs(p) < 0.13 && k > 0.14 && k < 0.86) || (Math.abs(k - 0.46) < 0.09 && Math.abs(p) < 0.55))) col = p * dir > 0 ? '#d83c34' : '#a02838';
      rect(c, col, x + i + shift, y + j, 1.4, 1.2);
    }
  }
  stroke(c, '#402430', [[x - w / 2 - 4, y - 1], [x + w / 2 + 4, y - 1]], 2);
}

// Portuguese ocean ship: high castles, three masts, square sails and a lateen aft.
export function carrack(c, x, y, s, dir = 1, f = 0) {
  const m = (u, top) => { stroke(c, '#402430', [[x + dir * u * s, y - 10 * s], [x + dir * u * s, y - top * s]], Math.max(1, 3 * s)); };
  m(30, 88); m(-4, 108); m(-38, 76);
  stroke(c, '#503040', [[x + dir * 36 * s, y - 20 * s], [x + dir * 74 * s, y - 40 * s]], Math.max(1, 2 * s));
  for (const [a, b] of [[74, -40], [30, -88], [-4, -108], [-38, -76]]) stroke(c, '#5c3c50', [[x + dir * a * s, y + b * s], [x + dir * (a - 30) * s, y - 14 * s]], 1);
  squareSail(c, x + dir * 30 * s, y - 80 * s, 34 * s, 24 * s, dir, true); squareSail(c, x + dir * 30 * s, y - 50 * s, 42 * s, 28 * s, dir, false);
  squareSail(c, x - dir * 4 * s, y - 102 * s, 38 * s, 26 * s, dir, false); squareSail(c, x - dir * 4 * s, y - 70 * s, 52 * s, 44 * s, dir, true);
  poly(c, '#d8c0a0', curve([[x - dir * 22 * s, y - 74 * s], [x - dir * 48 * s, y - 50 * s], [x - dir * 68 * s, y - 24 * s], [x - dir * 36 * s, y - 30 * s]]));
  stroke(c, '#402430', [[x - dir * 20 * s, y - 78 * s], [x - dir * 70 * s, y - 24 * s]], 1);
  hull(c, x, y, 104, s, dir, {});
  for (const [u, w, top] of [[-54, 30, -30], [38, 22, -26]]) {           // the castles
    const X = x + dir * u * s - (w * s) / 2, Y = y + top * s;
    rect(c, '#7c4c38', X, Y, w * s, 14 * s); rect(c, '#c88c58', X - 1, Y, w * s + 2, Math.max(1, 2 * s));
    for (let i = 2; i < w - 3; i += 7) rect(c, '#2c1a28', X + i * s, Y + 5 * s, 3 * s, 5 * s);
  }
  for (let i = -30; i < 34; i += 11) oval(c, '#2c1a28', x + dir * i * s, y - 5 * s, 2 * s, 2 * s);
  const red = () => '#d83c34';
  clothFlag(c, f, x - dir * 4 * s, y - 114 * s, 22 * s, 7 * s, { design: red, dir: -dir, seed: 2 }); clothFlag(c, f, x + dir * 30 * s, y - 92 * s, 16 * s, 6 * s, { design: red, dir: -dir, seed: 5 });
}

// Chinese junk: flat bluff hull, tall stern, sails stiffened by bamboo battens.
export function junk(c, x, y, s, dir = 1) {
  const P = pts => pts.map(([u, v]) => [x + dir * u * s, y + v * s]);
  for (const [u, top, w, h] of [[34, 78, 26, 52], [-4, 104, 40, 78], [-44, 76, 24, 46]]) {
    stroke(c, '#382030', P([[u, -10], [u, -top - 8]]), Math.max(1, 3 * s));
    const sail = P([[u - w * 0.35, -top], [u + w * 0.45, -top + 5], [u + w * 0.62, -top + h * 0.5], [u + w * 0.55, -top + h], [u - w * 0.5, -top + h - 6], [u - w * 0.55, -top + h * 0.45]]);
    poly(c, '#b86440', sail);
    poly(c, '#d88c54', P([[u + w * 0.05, -top + 3], [u + w * 0.45, -top + 5], [u + w * 0.62, -top + h * 0.5], [u + w * 0.55, -top + h], [u + w * 0.1, -top + h - 2]]));
    for (let i = 0; i <= 6; i++) { const k = i / 6, yy = -top + k * h; stroke(c, '#5c2c30', P([[u - w * (0.4 + Math.sin(k * 3) * 0.15), yy - k * 4], [u + w * (0.45 + Math.sin(k * 3) * 0.17), yy + 5 * (1 - k) * 0.6]]), 1); stroke(c, '#f0b478', P([[u + w * 0.2, yy + 2], [u + w * 0.5, yy + 3.4]]), 1); }
  }
  hull(c, x, y, 116, s, dir, { wood: '#5c3838', lit: '#c0805c', sternUp: 24, bowUp: 6 });
  poly(c, '#6c4038', P([[-66, -40], [-44, -36], [-40, -14], [-62, -14]])); poly(c, '#38202c', P([[-70, -44], [-42, -39], [-42, -35], [-68, -38]]));
  for (const u of [-60, -52]) rect(c, '#ffd070', x + dir * u * s - 2 * s, y - 30 * s, 4 * s, 7 * s);
  for (const u of [52, 58]) { oval(c, '#f4ecdc', x + dir * u * s, y - 7 * s, 3.4 * s, 2.4 * s); oval(c, '#1c1026', x + dir * u * s, y - 7 * s, 1.4 * s, 1.4 * s); }   // the painted eyes
}

// Arab dhow with its slanting lateen sail.
export function dhow(c, x, y, s, dir = 1) {
  const P = pts => pts.map(([u, v]) => [x + dir * u * s, y + v * s]);
  stroke(c, '#382030', P([[0, -8], [4, -62]]), Math.max(1, 2.4 * s));
  poly(c, '#e8dcc0', curve(P([[34, -78], [18, -48], [4, -28], [-24, -16], [-34, -18]])).concat(P([[-28, -22]])));
  poly(c, '#b4a094', curve(P([[10, -44], [2, -26], [-24, -16], [-34, -18]])));
  stroke(c, '#502c34', P([[36, -80], [-36, -16]]), Math.max(1, 2 * s));
  hull(c, x, y, 66, s, dir, { sternUp: 8, bowUp: 14 });
}

// White water where a hull cuts the sea.
export function foam(c, f, x, y, len, dir = 1, col = '#f4f8ff') {
  for (let i = 0; i < 46; i++) { const k = ((i * 0.137 + f * 0.045) % 1), u = x + dir * (len / 2 - k * len * 1.4); c.globalAlpha = 0.85 * (1 - k * 0.8); rect(c, col, u + hash(i, 1) * 5, y + hash(i, 2) * 4 - 1 + k * 3, 2 + hash(i, f >> 2) * 5, 1); }
  c.globalAlpha = 1;
}

export function gulls(c, f, n, y, col = '#f4f0f0', seed = 0) {
  for (let i = 0; i < n; i++) { const x = (f * (1.1 + (i % 3) * 0.2) + i * 83 + seed * 37) % 560 - 40, Y = y + (i % 3) * 11 + Math.sin(f / 7 + i * 2) * 4, up = (f + i * 3) % 6 < 3 ? -3 : 1; stroke(c, col, curve([[x - 6, Y + up], [x - 2, Y - 1], [x, Y + 1], [x + 2, Y - 1], [x + 6, Y + up]]), 1); }
}

// ---------------------------------------------------------------- towns

const PLASTER = ['#e0a878', '#d8806c', '#e8c890', '#c87c60', '#dcb4a0', '#b8a0a0', '#e89c5c'];

// Houses stacked up a hillside. rows: [foot, size, haze]. night: lamps in the windows.
export function town(c, { x0 = -10, x1 = W + 10, rows, seed = 3, night = false, haze = '#b8c8e0', hill = null }) {
  let n = 0;
  for (const [foot, s, fog, rise = () => 0] of rows) {
    const r = rnd(seed + n++ * 13); let x = x0;
    while (x < x1) {
      const bays = 2 + (r() * 2 | 0), w = Math.round(bays * 34 * s), floors = 2 + (r() * 3 | 0), h = floors * 36 * s, F = foot - rise(x + w / 2), k = seed + x + n * 7;
      let col = PLASTER[(r() * PLASTER.length) | 0]; if (night) col = tone(col, '#141438', 0.66);
      const paint = houseFront({ col, trim: night ? '#4c4468' : '#f0e0c8', foot: 0, h: h / s, bay: 34, floor: 36, seed: k, doors: 0, glassCol: night ? '#14142c' : '#3c4868', win: (i, j) => night && hash(i, j, k) > 0.62 ? 'lit' : 'dark', lamp: (t) => tone(t, '#2c2048', night ? 0 : 0.04) });
      frontWall(c, { x, foot: F, w, h, s, haze, fog, paint: (u, v, z) => paint(u, v, Math.max(z, 2.4)) });
      rect(c, tone(col, '#241438', 0.45), x + w - Math.max(2, 5 * s), F - h, Math.max(2, 5 * s), h);
      const roof = tone(night ? '#3c2440' : '#b85040', haze, fog), lit = tone(night ? '#6c4860' : '#e88860', haze, fog), up = (8 + r() * 9) * s;
      poly(c, roof, [[x - 2, F - h], [x + w * 0.3, F - h - up], [x + w * 0.72, F - h - up], [x + w + 2, F - h]]);
      stroke(c, lit, [[x - 2, F - h], [x + w * 0.3, F - h - up], [x + w * 0.72, F - h - up]], 1);
      for (let i = 4; i < w - 2; i += 5) rect(c, tone(roof, '#38101c', 0.35), x + i, F - h - up * 0.6, 1, up * 0.6);
      if (r() > 0.55) rect(c, roof, x + w * 0.6, F - h - up - 6 * s, 5 * s, 8 * s);
      x += w + (r() > 0.8 ? 5 * s : 0);
    }
  }
}

// The old stone lighthouse of Genoa harbor, two square stages.
export function lighthouse(c, x, foot, night) {
  const a = night ? '#4c4870' : '#e8d0b0', b = night ? '#2c2a50' : '#a88c88';
  for (const [w, y0, y1] of [[15, foot - 46, foot], [11, foot - 78, foot - 46]]) { rect(c, a, x - w / 2, y0, w, y1 - y0); rect(c, b, x + w / 2 - w * 0.4, y0, w * 0.4, y1 - y0); rect(c, a, x - w / 2 - 2, y0, w + 4, 3); for (let y = y0 + 4; y < y1; y += 5) rect(c, b, x - w / 2 + (y % 10 ? 3 : 7), y, 3, 1); rect(c, b, x - 1, y0 + 10, 3, 6); }
  rect(c, b, x - 4, foot - 86, 8, 8); rect(c, '#ffd880', x - 2, foot - 85, 4, 6); poly(c, b, [[x - 5, foot - 86], [x, foot - 93], [x + 5, foot - 86]]);
}

// ---------------------------------------------------------------- the close-up

// A head and shoulders, 190 x 214, facing right (flip: facing left). Returns a
// function that bakes [open, shut, speaking]. o: skin [skin, shade, light], coat
// [body, shade, light], collar, hair, beard { col, hi, lo, long }, hat(c, s),
// behind(c, s), extra(c, s), plus anything bigHead takes.
export function bust(A, name, o) {
  const PW = 190, PH = 214, T = tones(...o.skin);
  const paint = (c, blink, talk) => {
    const s = sheetOf(c, PW, PH), r = rnd(9), [body, dark, light] = o.coat;
    if (o.behind) o.behind(c, s);
    s(g => {
      poly(g, body, curve([[6, 224], [12, 170], [36, 136], [70, 118], [112, 116], [146, 130], [170, 160], [180, 224]], true));
      onto(g, () => {
        poly(g, dark, [[0, 110], [62, 112], [52, 160], [66, 224], [0, 224]]);
        for (let i = 0; i < 380; i++) rect(g, r() > 0.5 ? tone(body, light, 0.25) : tone(body, dark, 0.5), r() * PW, 120 + r() * 96, 2, 1);
        stroke(g, light, curve([[128, 122], [150, 134], [168, 160], [176, 214]]), 3, 2);
        for (const p of [[[38, 154], [48, 184], [44, 224]], [[148, 154], [140, 184], [148, 224]], [[92, 140], [98, 180], [96, 224]]]) stroke(g, dark, curve(p), 3);
      });
    });
    if (o.collar) s(g => { poly(g, o.collar[0], curve([[66, 112], [88, 122], [100, 126], [118, 116], [128, 114], [130, 126], [106, 142], [96, 138], [68, 126]], true)); onto(g, () => { stroke(g, o.collar[1], curve([[68, 124], [96, 136], [106, 140]]), 3); stroke(g, '#ffffff', [[108, 134], [128, 120]], 1); }); });
    bigHead(c, s, { t: T, blink, talk, look: [1.6, 0], jaw: o.beard ? 'full' : 'strong', blush: 0.14, ...o });
    const hairAt = (col, hi) => s(g => { poly(g, col, curve([[58, 48], [72, 40], [90, 40], [78, 50], [75, 62], [72, 76], [68, 70], [62, 72], [64, 92], [52, 90], [50, 68]], true)); onto(g, () => strands(g, [hi, tone(col, '#000000', 0.3)], [[[60, 50], [56, 70], [58, 90]], [[68, 46], [62, 60], [62, 72]], [[80, 42], [72, 48], [68, 62]]], 1, 1)); });
    if (o.hair) hairAt(o.hair[0], o.hair[1]);
    if (o.beard) fullBeard(c, s, { talk, long: 0, ...o.beard });
    if (o.hat) o.hat(c, s);
    if (o.extra) o.extra(c, s);
  };
  const one = (tag, blink, talk) => A.bake(name + tag, PW, PH, out => {
    if (!o.flip) { paint(out, blink, talk); return; }
    out.save(); out.translate(PW, 0); out.scale(-1, 1); out.drawImage(sheet(c => paint(c, blink, talk), PW, PH), 0, 0); out.restore();
  });
  const keys = [one('_a', 0, 0), one('_b', 1, 0), one('_c', 0, 1)];
  return (x, y) => {
    const img = A.image(keys[0], x, y);
    return { img, tick(t, say) { img.setTexture(keys[say?.talking && Math.floor(t / 150) % 2 ? 2 : (t + name.length * 300) % 3300 < 140 ? 1 : 0]); img.setPosition(x, y + (Math.floor(t / 900) % 2)); } };
  };
}

// The four heroes where a shot needs them, dropping in from above at time 0.
// tick(since): a negative time keeps them out of sight.
export function dropIn(A, spots, { light = '#e8d0ff', ground = 216 } = {}) {
  const names = ['knight', 'archer', 'mage', 'healer'], rest = ground - HERO_FOOT;
  const shade = spots.map(x => A.add(A.scene.add.ellipse(x + 40, ground + 3, 46, 8, 0x08041a, 0.55).setAlpha(0)));
  const men = names.map((n, i) => A.image(hero(A, n, 1, 0, light), spots[i] - 8, -130));
  return {
    tick(since) {
      men.forEach((m, i) => {
        const k = Math.max(0, Math.min(1, (since - i * 190) / 420));
        if (since >= 0) m.setTexture(hero(A, names[i], 1, (Math.floor(since / 110) + i * 2) % HERO_FRAMES, light));
        m.setY(-130 + (rest + 130) * k * k); shade[i].setAlpha(k);
      });
    }
  };
}

// Painters shared by chapters 14 and 15: big portraits, horses and riders, war
// elephants, onion domes and the night the rift closes. Original art, painted in code.

import { rect, poly, oval, blob, curve, stroke, onto, rnd, outline, mix } from '../core/anime.js';
import { W, H, heroParty, riftTear, zoomTo, ease } from './kit.js';
import { sheet, tone, hash, person } from './scenery.js';
import { sheetOf, bigHead, fullBeard, strands } from './closeup.js';

export const PW = 190, PH = 214;

// Cloth weave over whatever is already on g.
export function weave(g, col, hi, lo, seed = 3, n = 420, y0 = 100) {
  const r = rnd(seed);
  for (let i = 0; i < n; i++) rect(g, mix(col, r() > 0.5 ? hi : lo, 0.3), r() * PW, y0 + r() * (PH - y0), 2, 1);
}

// Fur: a shape filled with short tufts, ragged at the edge.
export function fur(g, pts, [dark, body, light], seed = 7, n = 160) {
  const r = rnd(seed), xs = pts.map(p => p[0]), ys = pts.map(p => p[1]), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
  blob(g, body, pts);
  onto(g, () => {
    for (let i = 0; i < n; i++) { const x = x0 + r() * (x1 - x0), y = y0 + r() * (y1 - y0), k = (x - x0) / (x1 - x0 + 1); stroke(g, r() > 0.75 - k * 0.4 ? light : r() > 0.4 ? dark : body, [[x, y], [x + r() * 4 - 2, y + 3]], 1); }
  });
  for (let i = 0; i < pts.length * 6; i++) { const a = pts[(i / 6) | 0], b = pts[(((i / 6) | 0) + 1) % pts.length], k = (i % 6) / 6, x = a[0] + (b[0] - a[0]) * k, y = a[1] + (b[1] - a[1]) * k; stroke(g, i % 2 ? body : dark, [[x, y], [x + r() * 4 - 2, y + r() * 5 - 2.5]], 1.4, 0.6); }
}

// A head and shoulders facing right, lit from the right. p: body(g), face (bigHead
// options), beard (fullBeard options), tache, hair(g), hat(g), extra(c, sheet).
// mirror: turn the finished picture, so it faces left and the light comes from the left.
export function portrait(A, key, p, blink, talk, mirror = false) {
  return A.bake(`${key}_${blink}${talk}${mirror ? 'm' : ''}`, PW, PH + 44, c => {
    const k = sheet(g => {
      const layer = sheetOf(g, PW, PH);
      if (p.back) layer(p.back);
      layer(p.body);
      bigHead(g, layer, { ...p.face, blink, talk });
      if (p.beard) fullBeard(g, layer, { ...p.beard, talk });
      if (p.hair) layer(p.hair);
      if (p.hat) layer(p.hat);
      p.extra?.(g, layer);
    }, PW, PH);
    if (mirror) { c.translate(PW, 0); c.scale(-1, 1); }
    c.drawImage(k, 0, 0);
    c.save(); c.translate(0, PH * 2); c.scale(1, -1); c.drawImage(k, 0, PH - 44, PW, 44, 0, PH - 44, PW, 44); c.restore();      // the coat runs on below
  });
}

// A portrait standing at (x, y) that blinks, breathes and talks. Returns tick(t, talking).
export function sitter(A, key, p, x, y, mirror = false) {
  const img = A.image(portrait(A, key, p, 0, 0, mirror), x, y);
  return (t, talking) => {
    img.setTexture(portrait(A, key, p, t % 3600 > 3460 ? 1 : 0, talking && Math.floor(t / 140) % 2 ? 1 : 0, mirror));
    img.setPosition(x, y + (Math.sin(t / 1100) > 0 ? 1 : 0));
  };
}

// An onion dome standing on base, r wide at its belly. Lit from the side `to` (1 right).
export function onion(c, cx, base, r, ramp, { to = 1, ribs = 6, cross = '#ffe490', bar = true } = {}) {
  const PROF = [[0, 0.74], [0.16, 0.95], [0.32, 1], [0.5, 0.86], [0.66, 0.6], [0.8, 0.3], [0.9, 0.12], [1, 0.05]];
  const h = r * 2.3;
  const wide = v => { for (let i = 1; i < PROF.length; i++) if (v <= PROF[i][0]) { const [a, A] = PROF[i - 1], [b, B] = PROF[i]; return A + (B - A) * (v - a) / (b - a); } return 0.05; };
  for (let y = Math.floor(base - h); y < base; y++) {
    const half = r * wide(Math.max(0, (base - y - 0.5) / h));
    for (let x = Math.round(cx - half); x < Math.round(cx + half) || x === Math.round(cx - half); x++) {
      const nx = Math.max(-1, Math.min(1, (x + 0.5 - cx) / (half || 1))), turn = Math.asin(nx) / Math.PI * ribs, f = turn - Math.floor(turn);
      let k = 0.42 + nx * to * 0.36 + Math.sqrt(1 - nx * nx) * 0.18;
      if (r > 5) k += f < 0.16 ? 0.16 : f > 0.84 ? -0.18 : 0;
      rect(c, ramp[Math.max(0, Math.min(ramp.length - 1, Math.floor(k * ramp.length)))], x, y, 1, 1);
    }
  }
  if (cross) { rect(c, cross, cx - 0.5, base - h - r * 0.9, 1, r * 0.9 + 1); if (bar) rect(c, cross, cx - r * 0.3, base - h - r * 0.65, r * 0.6 + 1, 1); else oval(c, cross, cx, base - h - r * 0.4, Math.max(1, r * 0.14), Math.max(1, r * 0.14)); }
}
export const GOLD = ['#6c3c24', '#a86428', '#d89830', '#f4c850', '#fff0a8'];

// A horse walking, its hooves at (x, y), h pixels to the top of its head. dir 1 faces
// right. step 0..3. rider: options for person(), painted on its back.
export function horse(c, x, y, h, { col = '#6c4030', mane = '#2c1c20', dir = 1, step = 0, light = 1, cloth = '#8c2c34', rider = null, lit = '#ffb878' } = {}) {
  const s = h / 80, w = Math.ceil(130 * s), hh = Math.ceil(125 * s);
  const k = sheet(g => {
    const P = pts => pts.map(([u, v]) => [w / 2 + dir * u * s, hh - 2 + v * s]), n = v => Math.max(1, v * s);
    const dark = tone(col, '#1c1024', 0.4), hi = tone(col, lit, 0.35), e = light * dir;
    const leg = (hx, hy, ph, c0, hind) => {
      const a = Math.sin(step / 4 * Math.PI * 2 + ph), lift = Math.max(0, Math.cos(step / 4 * Math.PI * 2 + ph)) * 6;
      const knee = [hx + a * 6 + (hind ? -5 : 2), -18 - lift * 0.5], foot = [hx + a * 11, -2 - lift];
      stroke(g, c0, P([[hx, hy], knee]), n(9), n(5)); stroke(g, c0, P([knee, foot]), n(5), n(4));
      stroke(g, '#1c141c', P([[foot[0] - 1, foot[1]], [foot[0] + 3, foot[1] + 1]]), n(5));
    };
    leg(-19, -36, Math.PI, dark, true); leg(19, -36, 0, dark, false);
    stroke(g, mane, P([[-28, -48], [-38, -40], [-37, -22 + Math.sin(step * 1.57) * 3]]), n(9), n(3));
    blob(g, col, P([[-30, -46], [-22, -55], [-4, -50], [14, -52], [28, -46], [28, -36], [18, -29], [-8, -30], [-27, -32]]));
    poly(g, col, P([[16, -50], [32, -72], [40, -70], [30, -38], [20, -36]]));
    blob(g, col, P([[30, -74], [40, -76], [46, -68], [53, -59], [49, -54], [39, -61], [31, -64]]));
    poly(g, col, P([[32, -73], [33, -81], [37, -75]]));
    onto(g, () => {
      blob(g, dark, P([[-32, -36], [-10, -34], [14, -34], [30, -40], [28, -24], [-30, -24]]));
      stroke(g, hi, P(e > 0 ? [[-20, -53], [4, -49], [18, -52], [31, -70]] : [[-31, -44], [-26, -53], [-10, -52]]), n(3), n(2));
    });
    stroke(g, mane, P([[34, -76], [26, -66], [18, -52]]), n(6), n(2));
    rect(g, '#140c14', ...P([[41, -69]])[0], Math.max(1, 2 * s), Math.max(1, 2 * s));
    if (rider) {
      poly(g, cloth, P([[-14, -52], [12, -52], [14, -34], [-15, -35]]));
      stroke(g, '#e8b848', P([[-15, -37], [14, -36]]), n(2));
      person(g, w / 2 - dir * 2 * s, hh - 2 - 22 * s, 62 * s, { line: null, view: 'side', dir, light, arm: 'carry', ...rider });
      stroke(g, rider.legs ?? '#3c3448', P([[-2, -52], [10, -42], [8, -27]]), n(8), n(6));
      stroke(g, '#241a24', P([[8, -28], [15, -26]]), n(5));
      stroke(g, '#2c1c1c', P([[46, -60], [20, -56], [10, -58]]), 1);
    }
    leg(-23, -36, 0, col, true); leg(22, -36, Math.PI, col, false);
  }, w, hh);
  if (h > 24) outline(k.getContext('2d'), w, hh, '#1c1026');
  c.drawImage(k, Math.round(x - w / 2), Math.round(y - hh + 2));
}

// A war elephant, feet at (x, y), h tall. It faces dir. step 0..3. far: haze.
export function elephant(c, x, y, h, { dir = -1, step = 0, haze = '#c8b0a8', far = 0, light = 1, cloth = '#a82c38', tower = true } = {}) {
  const s = h / 100, w = Math.ceil(150 * s), hh = Math.ceil(135 * s);
  const k = sheet(g => {
    const P = pts => pts.map(([u, v]) => [w / 2 + dir * u * s, hh - 2 + v * s]), n = v => Math.max(1, v * s);
    const t = q => far ? tone(q, haze, far) : q;
    const col = t('#7c7078'), dark = t('#4c4058'), hi = t('#b8a098'), gold = t('#e8b848'), red = t(cloth), e = light * dir;
    const leg = (u, ph, c0) => {
      const a = Math.sin(step / 4 * Math.PI * 2 + ph) * 6, lift = Math.max(0, Math.cos(step / 4 * Math.PI * 2 + ph)) * 5;
      stroke(g, c0, P([[u, -38], [u + a, -5 - lift]]), n(16), n(13)); stroke(g, c0, P([[u + a, -6 - lift], [u + a, -2 - lift]]), n(15));
      if (h > 40) for (const q of [-4, 0, 4]) rect(g, t('#e8dcc8'), ...P([[u + a + q, -3 - lift]])[0], n(2), n(2));
    };
    leg(-24, Math.PI, dark); leg(20, 0, dark);
    stroke(g, dark, P([[-40, -60], [-47, -42], [-45, -28]]), n(4), n(2));
    blob(g, col, P([[-42, -56], [-30, -76], [-2, -80], [22, -74], [34, -60], [30, -38], [10, -28], [-16, -30], [-38, -36]]));
    onto(g, () => { blob(g, dark, P([[-46, -42], [-10, -38], [20, -40], [36, -48], [30, -20], [-44, -22]])); stroke(g, hi, P(e > 0 ? [[-24, -76], [2, -78], [28, -66]] : [[-40, -54], [-28, -74], [-4, -78]]), n(4), n(2)); });
    leg(-30, 0, col); leg(12, Math.PI, col);
    blob(g, col, P([[24, -82], [42, -86], [54, -74], [52, -56], [40, -48], [28, -56]]));
    const sway = Math.sin(step / 4 * Math.PI * 2) * 4;
    stroke(g, col, P([[49, -66], [56, -48], [56 + sway, -28], [62 + sway, -16], [68 + sway, -20]]), n(15), n(4));
    if (h > 30) for (let v = -52; v < -24; v += 6) stroke(g, dark, P([[50 + sway * 0.5, v], [60 + sway * 0.5, v + 1]]), 1);
    stroke(g, t('#f4e8d0'), P([[46, -54], [56, -40], [70, -40]]), n(5), 1);
    blob(g, dark, P([[20, -80], [34, -80], [36, -60], [28, -44], [16, -52], [14, -70]]));
    blob(g, col, P([[22, -77], [32, -76], [32, -60], [27, -50], [19, -56], [18, -70]]));
    rect(g, t('#140c14'), ...P([[43, -70]])[0], Math.max(1, 2.5 * s), Math.max(1, 2.5 * s));
    poly(g, red, P([[-30, -76], [8, -79], [12, -44], [-32, -42]]));
    stroke(g, gold, P([[-32, -44], [12, -46]]), n(3)); stroke(g, gold, P([[-31, -73], [9, -76]]), n(2));
    if (h > 40) for (let u = -28; u < 12; u += 7) { stroke(g, gold, P([[u, -43], [u, -38]]), 1); oval(g, gold, ...P([[u + 3, -60]])[0], n(2), n(2)); }
    poly(g, red, P([[36, -84], [48, -82], [52, -70], [44, -72]])); oval(g, gold, ...P([[46, -77]])[0], n(2.5), n(2.5));
    if (tower) {
      for (const [u, hat] of [[-18, 'turban'], [-2, 'wrap']]) person(g, w / 2 + dir * u * s, hh - 2 - 78 * s, 34 * s, { line: null, view: 'side', dir, light, hat, hatCol: t('#e8dcc8'), coat: t('#4c6c5c'), arm: 'up', skin: t('#b8785c'), legs: dark });
      poly(g, t('#7c4c30'), P([[-28, -90], [8, -92], [10, -76], [-28, -74]]));
      stroke(g, gold, P([[-28, -90], [8, -92]]), n(3)); for (let u = -24; u < 8; u += 8) stroke(g, t('#4c2c20'), P([[u, -88], [u, -76]]), n(2));
      stroke(g, t('#5c3828'), P([[-22, -90], [-24, -122]]), n(2)); poly(g, red, P([[-24, -122], [-46, -117], [-24, -110]]));
    }
    person(g, w / 2 + dir * 27 * s, hh - 2 - 66 * s, 34 * s, { line: null, view: 'side', dir, light, hat: 'turban', hatCol: red, coat: t('#d8c8a8'), arm: 'carry', skin: t('#a86c54'), legs: dark });
  }, w, hh);
  if (h > 24) outline(k.getContext('2d'), w, hh, far ? tone('#1c1026', haze, far) : '#1c1026');
  c.drawImage(k, Math.round(x - w / 2), Math.round(y - hh + 2));
}

// The last shot of a chapter: a garden at night, the rift closing, the four heroes
// watching from behind. paintBack(c) paints everything that stands still.
export function riftNight(A, key, paintBack, live, { light = '#c8c0ff' } = {}) {
  A.image(A.bake(key, W, H, paintBack));
  A.live((c, f) => {
    live?.(c, f);
    const open = f < 15 ? 1 : Math.max(0, 1 - (f - 15) / 13);
    riftTear(c, f, 240, 82, open * 0.9);
    if (open > 0) { c.globalAlpha = 0.08 * open; for (let i = 5; i > 0; i--) oval(c, '#b080ff', 240, 200, 40 * i, 7 * i); c.globalAlpha = 1; }
    if (f >= 27 && f < 34) { const k = (f - 27) / 7; c.globalAlpha = 1 - k; for (let i = 0; i < 14; i++) { const a = i * 0.45, R = 6 + k * 50; rect(c, '#fff4d0', 240 + Math.cos(a) * R * 1.4, 82 + Math.sin(a) * R * 0.7, 2, 2); } c.globalAlpha = 1; }
  });
  const party = heroParty(A, { light, ground: 216 });
  return { tick(t) { party.tick(t); zoomTo(A, 1.02 + 0.08 * ease(t / 5000), 240, 110); } };
}

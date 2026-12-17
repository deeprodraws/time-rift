// Chapter 2's opening and ending, the world around 1200: dhows on the monsoon,
// Song China's examinations and inventions, Constantinople, the Mongols on the
// steppe, the rift over the Monsoon Sea, then Baghdad in 1258 and the dhows
// sailing on. Original art, painted in code. People are in ch2people.js, ships,
// horses and buildings in ch2parts.js, Constantinople in ch2city.js.

import { W, H } from '../config.js';
import { rect, poly, oval, blob, curve, stroke, onto, rnd, wash, mix } from '../core/anime.js';
import { cloud, plume, burst, billow, heap, fire, dust as kick } from './smoke.js';
import { INK, ease, zoomTo, talkFace, riftTear, heroParty } from './kit.js';
import { city } from './ch2city.js';
import { layer } from './ch2cityfolk.js';
import { tiny } from './ch1people.js';
import { shadow, flame, glow, wisp } from './ch1.js';
import { DAY, EVE, NIGHT, stamp, dhow, rider, ger, sheep, tug, sack, jar, bale, arch, brick, dome, palm, port } from './ch2parts.js';
import { sailor, trader, scholar, examiner, papermaker, printer, mongol, mounted, RIDE, captainBig, candidateBig, khanBig, folk } from './ch2people.js';

// ---------------------------------------------------------------- small pieces

function shape(c, col, pts, w = 2) { stroke(c, INK, [...pts, pts[0]], w); poly(c, col, pts); }

function clipTo(c, pts, fn) {
  c.save(); c.beginPath(); pts.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.clip(); fn(); c.restore();
}

function stars(c, seed, n, floor) {
  const r = rnd(seed);
  for (let i = 0; i < n; i++) rect(c, r() > 0.8 ? '#fff4d0' : '#a89cd8', r() * W, r() * r() * floor, r() > 0.93 ? 2 : 1, 1);
}

function swell(c, f, horizon, o = {}) {
  const r = rnd(o.seed ?? 5);
  for (let i = 0; i < (o.n ?? 44); i++) {
    const d = Math.pow(r(), 1.5), y = horizon + 4 + d * (o.depth ?? (H - horizon));
    const len = 8 + d * 80, x = ((r() * (W + 200) + f * (0.4 + d * 2.4)) % (W + 200)) - 100;
    const lift = (1 + d * 6) * Math.sin(f / 7 + i * 1.7);
    const pts = curve([[x, y], [x + len * 0.25, y - 2 - d * 4 - lift * 0.4], [x + len * 0.55, y + lift * 0.3], [x + len, y - d * 3]]);
    stroke(c, o.dark ?? '#1c5c84', pts.map(([a, b]) => [a + 2, b + 2 + d * 4]), 1, 1 + d * 4);
    stroke(c, o.foam ?? '#d8f4f0', pts, 1 + d * 2, 1);
  }
}

function gulls(c, f, n, y0, col = '#3c3450') {
  for (let i = 0; i < n; i++) {
    const x = ((i * 131 + f * (1.3 + i * 0.25)) % 560) - 40, y = y0 + (i * 29) % 50 + Math.sin(f / 9 + i) * 5, up = Math.sin(f / 2 + i * 2) * 3;
    stroke(c, col, [[x - 7, y - up], [x - 2, y - 2], [x, y]], 1, 2);
    stroke(c, col, [[x, y], [x + 2, y - 2], [x + 7, y - up]], 2, 1);
  }
}

function roof(c, x0, x1, y, h, col = '#3c5c68') {
  const top = curve([[x0 - 12, y - 7], [x0 + 6, y - 1], [x0 + h, y - h], [x1 - h, y - h], [x1 - 6, y - 1], [x1 + 12, y - 7]], false, 5);
  const pts = [...top, [x1 + 4, y + 4], [x0 - 4, y + 4]];
  shape(c, col, pts);
  clipTo(c, pts, () => { for (let x = x0 - 12; x < x1 + 14; x += 6) stroke(c, mix(col, '#000000', 0.35), [[x, y - h], [x + (x - (x0 + x1) / 2) * 0.12, y + 4]], 2); });
  stroke(c, mix(col, '#ffffff', 0.35), [[x0 + h, y - h], [x1 - h, y - h]], 3);
  stroke(c, '#e8b860', [[x0 - 4, y + 4], [x1 + 4, y + 4]], 2);
}

// Hero sized people on the ground. spots: [name, who, act, dir, x, feet y, light, side the light is on].
function cast(A, spots, step = 130) {
  const all = spots.map(([n, w, act, d, x, y, light, from], i) => {
    const img = A.image(folk(A, n, w, d, i % 8, act, light, from ?? d), x - 48, y - 113);
    return { img, show(t) { img.setTexture(folk(A, n, w, d, (Math.floor(t / step) + i * 3) % 8, act, light, from ?? d)); } };
  });
  return { imgs: all.map(a => a.img), tick(t) { all.forEach(a => a.show(t)); } };
}

// ---------------------------------------------------------------- the deck of a dhow (both endings of the sea story use it)

const SKY = { day: ['#3c80c0', '#7cc0d8', '#d8e8d8', '#ffe0a8'], eve: ['#302c68', '#8c4c80', '#e8705c', '#ffc068'] };
const SEA = { day: ['#5cc4cc', '#2490b0', '#0c587c'], eve: ['#c8707c', '#5c3c70', '#241c48'] };

// The great lateen sail seen from the deck, and the mast and yard that carry it.
function deckSail(c, f, pal) {
  const fr = Math.floor(f / 4) % 8, p = Math.sin(fr / 8 * Math.PI * 2) * 4;
  stamp(c, `decksail ${pal.sail} ${fr}`, W, 190, 0, 0, 0, 0, k => {
    const sheet = fn => layer(k, fn, INK, W, 190);
    sheet(g => {
      poly(g, pal.sail, curve([[470, 120], [390, 84], [290, 36], [206, -6], [150, -40], [172 + p, 40], [186 + p * 0.5, 100], [196, 140], [260, 138 + p], [340, 130 + p], [420, 122 + p * 0.5]], true, 8));
      onto(g, () => {
        poly(g, pal.shade, curve([[140, -40], [214, -10], [226 + p, 60], [246, 150], [180, 150], [170, 60]], true));
        poly(g, mix(pal.sail, pal.shade, 0.5), curve([[204, -14], [250, 14], [262 + p, 80], [276, 150], [240, 150], [224 + p, 60]], true));
        poly(g, pal.lit, curve([[466, 118], [400, 88], [330, 56], [340 + p, 84], [400, 108]], true));
        for (let i = 0; i < 9; i++) { const x = 214 + i * 27; stroke(g, mix(pal.shade, '#6c3c48', 0.25), curve([[x - 12, -20 + i * 12], [x + p, 70 + i * 5], [x + 4 - i, 146 - i * 2]]), 1); stroke(g, mix(pal.sail, '#ffffff', 0.4), curve([[x - 10, -20 + i * 12], [x + 2 + p, 70 + i * 5], [x + 6 - i, 146 - i * 2]]), 1); }
        poly(g, mix(pal.sail, '#c88850', 0.45), [[330, 92], [356, 98], [352, 118], [328, 112]]); for (let i = 0; i < 5; i++) { rect(g, '#7c4c3c', 330 + i * 5, 93 + i, 2, 1); rect(g, '#7c4c3c', 329 + i * 5, 110 + i, 2, 1); }
        for (let i = 0; i < 10; i++) rect(g, '#8c6048', 212 + i * 24, 116 - i * 0.8, 1, 7);
        stroke(g, mix(pal.shade, '#6c3c48', 0.35), curve([[192, 138], [260, 136 + p], [340, 128 + p], [420, 120 + p * 0.5], [470, 118]]), 2);
      });
    });
    sheet(g => {                                            // the yard, two spars lashed together
      stroke(g, '#8a5430', [[476, 124], [130, -58]], 10, 8);
      onto(g, () => { stroke(g, '#c89058', [[476, 120], [130, -62]], 2); for (let i = 0; i < 9; i++) stroke(g, '#f0d8a0', [[450 - i * 34, 104 - i * 18], [446 - i * 34, 118 - i * 18]], 3); });
    });
    sheet(g => { stroke(g, '#7a4828', [[304, 190], [310, -10]], 11, 10); onto(g, () => { stroke(g, '#b88050', [[301, 190], [307, -10]], 3); for (let y = 20; y < 190; y += 34) stroke(g, '#f0d8a0', [[298, y], [316, y + 1]], 3); }); });
    for (const q of [[[308, 6], [236, 166]], [[308, 6], [402, 164]], [[308, 6], [438, 162]]]) stroke(k, '#3a2418', q, 1);
  });
}

// The near side of the ship: far rail, boards running away from us, a coil of rope.
function deckBoards(c, pal, seed = 6) {
  const w = pal.wood, lo = mix(w, '#200c1c', 0.55), hi = mix(w, '#fff0c8', 0.35), r = rnd(seed);
  layer(c, g => {
    poly(g, mix(w, '#200c1c', 0.25), [[-6, 160], [380, 160], [430, 152], [W + 6, 136], [W + 6, 194], [-6, 194]]);
    onto(g, () => {
      for (const d of [8, 17]) stroke(g, lo, [[-6, 160 + d], [380, 160 + d], [430, 152 + d], [W + 6, 136 + d]], 1);
      for (let x = 8; x < W; x += 24) { const y = x < 380 ? 160 : x < 430 ? 160 - (x - 380) * 0.16 : 152 - (x - 430) * 0.29; rect(g, mix(w, '#200c1c', 0.4), x, y, 6, 40); rect(g, hi, x, y, 1, 40); }
      poly(g, lo, [[-6, 184], [W + 6, 184], [W + 6, 196], [-6, 196]]);
    });
    stroke(g, '#e8b860', [[-6, 160], [380, 160], [430, 152], [W + 6, 136]], 5); stroke(g, '#fff0b0', [[-6, 158], [380, 158], [430, 150], [W + 6, 134]], 1);
  });
  wash(c, [mix(w, '#ffe0a8', 0.1), w, mix(w, '#200c1c', 0.45)], 188, H);
  for (let i = -16; i <= 16; i++) { const a = 240 + i * 22, b = 240 + i * 40; stroke(c, lo, [[a, 188], [b, H]], 1); stroke(c, mix(w, '#fff0c8', 0.18), [[a + 1, 188], [b + 2, H]], 1); }
  for (let i = 0; i < 40; i++) { const k = Math.floor(r() * 32) - 16, y = 190 + r() * 76, q = (y - 188) / 82, x0 = 240 + k * (22 + 18 * q), x1 = 240 + (k + 1) * (22 + 18 * q); stroke(c, lo, [[x0, y], [x1, y]], 1); rect(c, '#f0d098', x0 + 3, y - 2, 1, 1); rect(c, '#f0d098', x1 - 3, y - 2, 1, 1); rect(c, '#f0d098', x0 + 3, y + 2, 1, 1); rect(c, '#f0d098', x1 - 3, y + 2, 1, 1); }
}
// The tiller comes forward from the rudder behind the captain, lashed to a ring in the deck.
function tiller(c) {
  c.save(); c.translate(8, 0);
  shadow(c, 176, 208, 40, 0.3);
  layer(c, g => {
    stroke(g, '#8a5430', [[20, 206], [204, 172]], 13, 9);
    onto(g, () => { stroke(g, '#d09458', [[20, 201], [204, 169]], 3, 2); stroke(g, '#5c3420', [[20, 211], [204, 176]], 3, 2); for (let i = 0; i < 7; i++) stroke(g, '#6c3c24', [[70 + i * 18, 197 - i * 3.3], [82 + i * 18, 195 - i * 3.3]], 1); });
    oval(g, '#a8683c', 208, 171, 8, 7); oval(g, '#e0a868', 206, 168, 3, 2.4); stroke(g, '#f0c050', [[197, 167], [199, 180]], 3);
  });
  layer(c, g => { oval(g, '#5c5468', 178, 207, 7, 3.4); oval(g, '#9c94a8', 178, 206, 4, 1.6); });
  for (const x of [-3, 2]) { const q = [[178 + x, 180], [177 + x * 0.6, 205]]; stroke(c, INK, q, 4); stroke(c, '#d8b878', q, 2); }
  layer(c, g => { for (let i = 0; i < 4; i++) stroke(g, i % 2 ? '#c8a060' : '#f0d8a0', [[171 + i * 4, 171 - i], [173 + i * 4, 185 - i]], 3); });
  c.restore();
}
function coil(c, x, y) { layer(c, g => { for (let i = 0; i < 4; i++) { oval(g, i % 2 ? '#c8a060' : '#e0c080', x, y - i * 3, 14 - i, 5); oval(g, '#8c6438', x, y - i * 3, 9 - i, 2.6); } stroke(g, '#d8b878', curve([[x + 12, y], [x + 24, y + 4], [x + 34, y + 1]]), 2); }); }

// when is it day: 'day' or 'eve'. cargo(c) is painted on the boards. Returns what it made.
function deck(A, key, when, pal, on, cargo) {
  const parts = [], dusk = when === 'eve';
  parts.push(A.image(A.bake(key + '_sky', W, H, c => {
    wash(c, SKY[when], 0, 134); if (dusk) stars(c, 9, 40, 40);
    const cl = dusk ? ['#6c3c74', '#d87078', '#ffc090'] : ['#a8c4dc', '#f0f4f4', '#ffffff'];
    cloud(c, 60, 56, 1, cl, 3); cloud(c, 168, 96, 0.6, cl, 8); cloud(c, 446, 60, 0.9, cl, 5);
    if (dusk) { c.globalAlpha = 0.3; oval(c, '#fff0b0', 206, 120, 34, 30); c.globalAlpha = 1; oval(c, '#ffd070', 206, 120, 20, 20); oval(c, '#fff4c0', 206, 120, 14, 14); }
    wash(c, SEA[when], 132, H);
    const far = curve([[380, 134], [412, 122], [446, 128], [W + 6, 116]]); poly(c, dusk ? '#6c3c6c' : '#78a8b8', [...far, [W + 6, 134]]); stroke(c, dusk ? '#f08c78' : '#c8e0dc', far, 1);
    rect(c, dusk ? '#ffd8a0' : '#e8fcf8', 0, 132, W, 1);
  })));
  parts.push(A.live((c, f) => {
    if (!on()) return;
    swell(c, f, 132, { seed: 31, n: 20, depth: 30, foam: dusk ? '#ffd0b0' : '#e0f8f4', dark: SEA[when][2] });
    if (dusk) for (let i = 0; i < 8; i++) rect(c, '#ffe0a0', 206 - 14 + Math.sin(f / 3 + i) * 7, 135 + i * 3, 28 - i * 2, 1);
    dhow(c, 436 + f * 0.06, 146, 0.36, f, 4, dusk ? EVE : DAY);
    gulls(c, f, 3, 26, dusk ? '#3c2450' : '#f8fcff');
    deckSail(c, f, pal);
  }));
  parts.push(A.image(A.bake(key + '_boards', W, H, c => { deckBoards(c, pal); cargo(c); tiller(c); })));
  return parts;
}

// Waves running into the bottom of the picture and the light on them.
function seaGlitter(c, f, x, n, cols) { for (let i = 0; i < n; i++) { const y = 130 + i * 6, w = 44 - i + Math.sin(f / 3 + i * 1.9) * 12; rect(c, cols[i % 2], x - w / 2 + Math.sin(f / 4 + i) * 6, y, w, 1 + (i > 8 ? 1 : 0)); } }

const PORT = { day: { wall: ['#f0d0b0', '#e0a888', '#f8e4c4', '#d09080'], glow: '#ffe080', dome: ['#1c4c60', '#2c6c7c', '#3c8c94', '#60b0ac', '#98d0b8', '#f4e0b0'] }, eve: { wall: ['#b87878', '#a06078', '#d09080', '#885070'], glow: '#ffd060', dome: ['#34285c', '#4c3c78', '#68548c', '#9070a0', '#c890a0', '#ffc8a0'] }, night: { wall: ['#5c3c5c', '#4c3054', '#6c4864', '#402848'], glow: '#ffc050', dome: ['#1c1838', '#282850', '#383c68', '#505484', '#7c6c98', '#b88ca8'], palm: ['#402438', '#2c3850', '#54607c'] } };

function headland(c, pts, col, lit, seed, base) {
  const top = curve(pts); poly(c, col, [...top, [pts[pts.length - 1][0], base], [pts[0][0], base]]); stroke(c, lit, top, 1);
  const r = rnd(seed); clipTo(c, [...top, [pts[pts.length - 1][0], base], [pts[0][0], base]], () => { for (let i = 0; i < 60; i++) { const [x, y] = top[Math.floor(r() * top.length)]; const d = 2 + r() * (base - y); rect(c, r() > 0.5 ? mix(col, lit, 0.3) : mix(col, INK, 0.25), x + r() * 8, y + d, 3 + r() * 9, 1); } });
}

function monsoon(A) {
  let line = 0, since = 0;
  const open = [], close = [];
  open.push(A.image(A.bake('c2_monsoon_bg', W, H, c => {
    wash(c, ['#2c2c6c', '#7c508c', '#e87c68', '#ffc478', '#ffe8b0'], 0, 126);
    stars(c, 3, 40, 40);
    const dawn = ['#8c4880', '#f0887c', '#ffd0a0'];
    cloud(c, 66, 44, 1.2, dawn, 3); cloud(c, 232, 68, 0.8, dawn, 8); cloud(c, 396, 34, 1.4, dawn, 5); cloud(c, 160, 104, 0.6, dawn, 12);
    c.globalAlpha = 0.25; oval(c, '#fff0b0', 218, 122, 44, 40); c.globalAlpha = 1; oval(c, '#ffd878', 218, 124, 25, 25); oval(c, '#fff8d0', 218, 124, 18, 18);
    wash(c, ['#f0a888', '#a8708c', '#3c6c94', '#1c4470', '#0c2850'], 126, H);
    headland(c, [[268, 128], [312, 108], [352, 114], [398, 92], [446, 104], [W + 6, 94]], '#7c4c7c', '#f0988c', 3, 128);
    headland(c, [[326, 130], [366, 119], [412, 116], [462, 112], [W + 6, 108]], '#54305c', '#c86c7c', 7, 130);
    port(c, 420, 128, 0.82, PORT.day);
    poly(c, '#e8b890', curve([[338, 130], [372, 127], [430, 128], [W + 6, 126], [W + 6, 133], [400, 133]], true)); stroke(c, '#fff0d0', curve([[338, 131], [400, 134], [W + 6, 133]]), 1);
    const r = rnd(8);
    for (let i = 0; i < 220; i++) { const d = r(); rect(c, d < 0.5 ? '#f0a890' : '#14385c', r() * W, 135 + d * d * 134, 3 + d * 20, 1); }
    rect(c, '#fff0d0', 0, 126, 330, 1);
  })));
  open.push(A.live((c, f) => {
    if (line !== 0) return;
    seaGlitter(c, f, 218, 16, ['#fff0c0', '#ffc478']);
    swell(c, f, 130, { seed: 5, n: 24, foam: '#f4c8b8', dark: '#14345c' });
    dhow(c, 300 + f * 0.1, 144, 0.36, f, 9);
    dhow(c, 40 + f * 0.2, 146, 0.46, f, 4);
    dhow(c, 356 + f * 0.24, 178, 0.8, f, 2);
    dhow(c, 134 + f * 0.5, 204, 1.22, f, 0);
    swell(c, f, 202, { seed: 21, n: 10, depth: 60, foam: '#b8d4e0', dark: '#0a2444' });
    gulls(c, f, 5, 34);
  }));
  close.push(...deck(A, 'c2_deck_day', 'day', DAY, () => line > 0, c => {
    jar(c, 464, 200, 1.1, '#c87848'); jar(c, 440, 196, 0.8, '#a85c40'); bale(c, 320, 196, '#3f6fa8'); bale(c, 322, 180, '#e0a83c', '#8c2c3c', 14, 13);
    sack(c, 372, 197, '#3c2c28', 0.9); bale(c, 427, 209, '#c8503c', '#f0d8a0', 18, 15);
    coil(c, 238, 209); shadow(c, 272, 208, 24); shadow(c, 350, 209, 20);
  }));
  close.push(A.live((c, f) => {                              // the sheet he hauls on, from the corner of the sail to the deck
    if (!line) return;
    const g = Math.sin((Math.floor(f * 83 / 130) % 8) / 8 * Math.PI * 2), x = 272 + 3 + Math.round(g), L = curve([[196, 139], [212, 139], [x - 46, 135]]), T = curve([[x - 7, 163], [x - 12, 186], [248, 206]]);
    for (const l of [L, T]) { stroke(c, INK, l, 3); stroke(c, '#d8b878', l, 1); }
  }));
  const crew = cast(A, [['sailor', sailor, 'haul', -1, 272, 208, '#fff0c0'], ['trader', trader, 'talk', 1, 350, 209, '#fff0c0', -1], ['scholar', scholar, 'read', -1, 424, 209, '#fff0c0']]);
  const man = A.image(captainBig(A, [0, 0, 0]), -12, 4); close.push(...crew.imgs, man);
  const view = v => { open.forEach(o => o.setVisible(v === 0)); close.forEach(o => o.setVisible(v === 1)); };
  view(0);
  return {
    tick(t, say) {
      const next = say.line > 0 ? 1 : 0;
      if (next !== line) { line = next; since = t; A.scene.cameras.main.fadeIn(400, 0, 0, 0); }
      view(line);
      if (!line) zoomTo(A, 1.02 + 0.1 * ease(t / 12000), 250, 150);
      else { crew.tick(t); man.setTexture(captainBig(A, talkFace(t, false, 1))).setY(4 + Math.round(Math.sin(t / 900) * 1.5)); zoomTo(A, 1.08 - 0.08 * ease((t - since) / 6000), 240, 170); }
    }
  };
}

// ---------------------------------------------------------------- Song China

// One examination cell: brick sides, a tiled roof, a board for a desk and a candidate writing.
const CELL = [['#e8e0d0', '#1c1620'], ['#8ca4c8', '#2c2434'], ['#c8b088', '#1c1620']];
function cell(c, x, y, s, kind, frame) {
  stamp(c, `cell2 ${s} ${kind} ${frame}`, 84 * s + 8, 86 * s + 8, x, y, 42 * s + 4, 82 * s + 4, k => {
    const cx = 42 * s + 4, b = 82 * s + 4, w = 32 * s, h = 60 * s, KW = k.canvas.width, KH = k.canvas.height;
    layer(k, g => { brick(g, Math.round(cx - w), Math.round(b - h), Math.round(w * 2), Math.round(h), '#8c5c50', 4 + kind); rect(g, '#3c2430', cx - w + 5 * s, b - h, w * 2 - 10 * s, h); rect(g, '#54343c', cx - w + 5 * s, b - h, 4 * s, h); }, INK, KW, KH);
    tiny(k, cx - 5 * s, b - 8 * s, 46 * s, 0, { look: 1, robe: true, top: CELL[kind][0], skin: '#ecb488', hat: CELL[kind][1], hand: [0.36 + Math.sin(frame * Math.PI / 2) * 0.05, 0.4] });
    layer(k, g => { rect(g, '#b87c48', cx - w + 4 * s, b - 25 * s, w * 2 - 8 * s, 4 * s); rect(g, '#e8b070', cx - w + 4 * s, b - 25 * s, w * 2 - 8 * s, 1); }, INK, KW, KH);
    rect(k, '#fff8e8', cx + 4 * s, b - 27 * s, 14 * s, 2); rect(k, '#1c1420', cx + 11 * s, b - 33 * s, 1, 5 * s); rect(k, '#6c4048', cx - w + 5 * s, b - 20 * s, w * 2 - 10 * s, 20 * s); rect(k, '#8c5c54', cx - w + 5 * s, b - 20 * s, w * 2 - 10 * s, 1);
    roof(k, cx - w + 3 * s, cx + w - 3 * s, b - h, 12 * s, '#4c6878');
  });
}

function song(A) {
  let line = 0, since = 0, now = 0;
  const exam = [], made = [];

  exam.push(A.image(A.bake('c2_exam_bg', W, H, c => {
    wash(c, ['#4c88c0', '#98ccd8', '#f4ecd4'], 0, 130);
    const cl = ['#a8b8d4', '#eceef4', '#ffffff'];
    cloud(c, 190, 40, 1.1, cl, 4); cloud(c, 440, 34, 1, cl, 9); cloud(c, 40, 70, 0.8, cl, 12);
    headland(c, [[-4, 100], [50, 70], [96, 92], [150, 78], [210, 104], [300, 96], [400, 84], [W + 4, 96]], '#88a8b4', '#c8dcd8', 4, 132);
    headland(c, [[-4, 118], [90, 106], [200, 116], [W + 4, 110]], '#64887c', '#a8c8a0', 6, 132);
    for (let i = 0; i < 6; i++) { const x = 174, y = 116 - i * 14, w = 11 - i; layer(c, g => { rect(g, '#b87060', x - w, y, w * 2, 14); rect(g, '#7c4448', x + w * 0.4, y, w * 0.6, 14); rect(g, '#3c2430', x - 2, y + 5, 4, 7); rect(g, '#f0d0a0', x - w, y, w * 2, 1); }); roof(c, x - w, x + w, y, 5, '#3c5c70'); }
    stroke(c, '#f0c050', [[174, 41], [174, 30]], 2);
    // the hall where the results are read: red pillars, lattice doors, two great roofs
    layer(c, g => {
      rect(g, '#e8d0a8', 224, 76, 212, 54); rect(g, '#b89880', 224, 76, 212, 6);
      for (let x = 236; x < 430; x += 26) { rect(g, '#5c3034', x, 88, 18, 42); for (let i = 0; i < 4; i++) rect(g, '#c87850', x + 2 + i * 4, 91, 1, 22); for (let i = 0; i < 4; i++) rect(g, '#c87850', x + 1, 92 + i * 6, 16, 1); rect(g, '#7c4440', x + 1, 115, 16, 13); rect(g, '#f0c050', x + 8, 112, 2, 2); }
      for (let x = 226; x < 440; x += 26) { rect(g, '#c8403c', x, 78, 6, 52); rect(g, '#f07860', x, 78, 1, 52); rect(g, '#7c2430', x + 4, 78, 2, 52); rect(g, '#e8dcc8', x - 1, 127, 8, 3); }
    });
    roof(c, 220, 440, 76, 20, '#3c6474');
    layer(c, g => { rect(g, '#e8d0a8', 272, 42, 116, 16); for (let x = 276; x < 386; x += 12) { rect(g, '#5c3034', x, 45, 8, 11); rect(g, '#c87850', x + 3, 45, 1, 11); } });
    roof(c, 262, 398, 44, 20, '#3c6474');
    for (const x of [282, 378]) { poly(c, '#e8c060', [[x - 4, 25], [x, 17], [x + 4, 25]]); }
    layer(c, g => { rect(g, '#f0c050', 307, 56, 46, 18); rect(g, '#28406c', 309, 58, 42, 14); });        // the signboard: Gongyuan, the examination hall, read from the right
    [['####...#...', '#..#.######', '#.#..#....#', '##....####.', '#.#........', '#..#.######', '#..#...#.#.', '###....#.#.', '#.....#..#.', '#....#...##', '#...#....##'],
      ['.#########.', '.....#.....', '###########', '..#######..', '..#.....#..', '..#######..', '..#.....#..', '..#######..', '..#######..', '...#...#...', '.##.....##.']]
      .forEach((g, n) => g.forEach((row, j) => [...row].forEach((ch, i) => { if (ch === '#') rect(c, '#f8e090', 316 + n * 17 + i, 59 + j); })));
    // paving stones, smaller with distance
    wash(c, ['#dcc09c', '#b8947c', '#80605c'], 130, H);
    const r = rnd(5); let hgt = 3;
    for (let y = 130; y < H; y += hgt, hgt += 1.6) for (let x = -r() * 30; x < W;) { const w = 20 + (y - 139) * 0.35 + r() * 10, k = r(); c.globalAlpha = 0.25; rect(c, k > 0.6 ? '#fff0d0' : k < 0.3 ? '#6c4858' : '#c8a080', x, y, w, hgt); c.globalAlpha = 1; rect(c, '#84645c', x + w - 1, y, 1, hgt); rect(c, '#84645c', x, y, w, 1); x += w; }
    layer(c, g => { for (let i = 0; i < 3; i++) { rect(g, i % 2 ? '#c8b8a8' : '#e0d0bc', 298 - i * 6, 130 + i * 3, 64 + i * 12, 3); } });
  })));
  exam.push(A.live((c, f) => {
    if (line !== 0) return;
    for (const [y, s, xs] of [[152, 0.4, [206, 234, 262, 400, 428, 456]], [174, 0.55, [236, 274, 408, 446]], [204, 0.74, [456]]]) for (const x of xs) cell(c, x, y, s, (x + y) % 3, Math.floor((f + x) / 3) % 4);
    for (const [x, y, d, o] of [[322, 148, 1, { top: '#3c5c8c', hat: '#1c1824' }], [344, 148, -1, { top: '#e8dcc8', hat: '#1c1824' }]]) tiny(c, x, y, 22, f, { look: d, robe: true, skin: '#ecb488', ...o });
    for (let i = 0; i < 10; i++) { const k = ((f * 0.5 + i * 23) % 200) / 200; rect(c, i % 2 ? '#f8a8b0' : '#ffd8dc', 480 - k * 360 + Math.sin(f / 9 + i) * 8, 20 + i * 17 + k * 60, 2, 1); }       // plum petals on the air
  }));
  const shade = A.image(A.bake('c2_exam_shade', 60, 10, c => shadow(c, 30, 4, 20, 0.4)), 0, 0); exam.push(shade);
  const guard = A.image(folk(A, 'examiner', examiner, 1, 0, 'walk', '#fff0d0'), 0, 92); exam.push(guard);
  exam.push(A.image(A.bake('c2_exam_desk', W, H, c => {
    const desk = [[110, 176], [318, 176], [352, 209], [110, 209]];
    layer(c, g => {                                          // the candidate's own desk, close to us
      poly(g, '#7c4030', [[110, 209], [352, 209], [352, 217], [110, 217]]); poly(g, '#5c2c2c', [[112, 217], [344, 217], [344, 275], [112, 275]]);
      poly(g, '#b87444', desk);
      onto(g, () => { for (let i = 0; i < 7; i++) stroke(g, i % 2 ? '#d89858' : '#945434', curve([[110, 180 + i * 4.4], [220, 182 + i * 4.4], [356, 179 + i * 4.4]]), 1); stroke(g, '#f4c890', [[110, 176], [318, 176]], 1); stroke(g, '#e8a868', [[110, 209], [352, 209]], 1); });
    });
    // his paper: a full sheet ruled in red, read in columns from the right, with the hall's seal
    const at = (u, v) => [170 + u * (84 + v * 14) + v * 3, 180 + v * 25];
    c.globalAlpha = 0.35; poly(c, '#3c1424', [at(0.01, 0.1), at(1.03, 0.1), at(1.04, 1.08), at(0.01, 1.08)]); c.globalAlpha = 1;
    layer(c, g => {
      poly(g, '#fff8e4', [at(0, 0), at(1, 0), at(1, 1), at(0, 1)]);
      onto(g, () => {
        for (let i = 0; i <= 9; i++) stroke(g, '#e8a898', [at(0.04 + i * 0.102, 0.06), at(0.04 + i * 0.102, 0.94)], 1);
        for (const v of [0.06, 0.94]) stroke(g, '#e8a898', [at(0.04, v), at(0.96, v)], 1);
        for (let i = 0; i < 9; i++) for (let j = 0; j < 5; j++) { if (i === 0 || (i === 1 && j > 2)) continue; const [x, y] = at(0.06 + i * 0.102, 0.13 + j * 0.16), X = Math.round(x), Y = Math.round(y), q = (i * 5 + j * 3) % 4; rect(g, '#2c2434', X + 1, Y, 6, 1); rect(g, '#2c2434', X + (q < 2 ? 4 : 2), Y - 1, 1, 4); if (q !== 1) rect(g, '#2c2434', X + 2, Y + 2, 4, 1); if (q === 3) rect(g, '#2c2434', X + 6, Y, 1, 3); }
        const [sx, sy] = at(0.06, 0.66); rect(g, '#c83c34', sx, sy, 8, 6); rect(g, '#fff0e0', sx + 2, sy + 1, 1, 4); rect(g, '#fff0e0', sx + 4, sy + 2, 3, 1);
      });
    });
    c.save(); c.translate(26, 0);
    layer(c, g => { poly(g, '#3c3850', [[258, 189], [292, 189], [302, 205], [262, 205]]); onto(g, () => { poly(g, '#6c6884', [[258, 189], [292, 189], [293, 191], [259, 191]]); oval(g, '#14101c', 281, 198, 13, 5); oval(g, '#6c6884', 276, 196, 4, 1.4); }); stroke(g, '#1c1824', [[265, 194], [271, 202]], 4); });       // the inkstone and its stick of ink
    layer(c, g => {                                          // a porcelain brush rest, shaped like three hills
      poly(g, '#f0f6fa', [[246, 186], [249, 174], [253, 167], [257, 166], [261, 174], [264, 176], [268, 166], [273, 158], [277, 158], [281, 166], [285, 175], [288, 173], [291, 167], [295, 167], [299, 175], [301, 186]]);
      onto(g, () => { poly(g, '#a8bcd8', [[277, 156], [283, 166], [282, 188], [304, 188], [304, 164], [294, 164], [288, 176]]); for (const [x, y] of [[255, 170], [275, 162], [293, 171]]) { stroke(g, '#3c64b4', [[x - 4, y + 5], [x, y + 1], [x + 4, y + 5]], 1); } rect(g, '#3c64b4', 244, 183, 60, 1); });
    });
    layer(c, g => { stroke(g, '#c08c48', [[238, 177], [302, 179]], 5); onto(g, () => { stroke(g, '#f4d090', [[238, 175], [302, 177]], 1); rect(g, '#8c2c34', 236, 173, 6, 8); }); poly(g, '#f0e0c8', [[301, 176], [308, 177], [308, 182], [301, 182]]); poly(g, '#1c1420', [[307, 176], [314, 178], [322, 182], [314, 183], [307, 183]]); });       // the brush, laid across it
    c.restore();
  })));
  const man = A.image(candidateBig(A, [0, 0, 0]), -14, 10); exam.push(man);

  // ---- the things China makes
  made.push(A.image(A.bake('c2_made_bg', W, H, c => {
    wash(c, ['#141c48', '#2c3c70', '#6c5c8c', '#c88478'], 0, 152);
    stars(c, 7, 80, 80);
    headland(c, [[-4, 118], [80, 100], [180, 112], [300, 96], [W + 4, 110]], '#3c3c68', '#7c6c90', 4, 150);
    for (const [i, [x, w, y]] of [[-12, 128, 98], [124, 104, 110], [236, 116, 98], [360, 130, 92]].entries()) {         // shop houses
      layer(c, g => {
        rect(g, '#c8a088', x + 4, y, w - 8, 154 - y); rect(g, '#8c6468', x + w - 22, y, 18, 154 - y);
        for (let a = x + 8; a < x + w - 6; a += (w - 18) / 3) { rect(g, '#9c3838', a, y, 4, 154 - y); rect(g, '#d86c50', a, y, 1, 154 - y); }
        for (let a = x + 16; a < x + w - 22; a += (w - 18) / 3) { const ww = (w - 18) / 3 - 10; rect(g, '#4c2830', a, y + 8, ww, 22); rect(g, '#ffc058', a + 2, y + 10, ww - 4, 18); rect(g, '#ffe8a0', a + 2, y + 10, ww - 4, 7); for (let k = 2; k < ww; k += 5) rect(g, '#7c4434', a + k, y + 10, 1, 18); for (let k = 0; k < 3; k++) rect(g, '#7c4434', a + 2, y + 14 + k * 5, ww - 4, 1); }
        rect(g, '#5c3038', x + 4, y + 34, w - 8, 3);
      });
      roof(c, x + 6, x + w - 6, y, 18, ['#2c4858', '#3c4468', '#2c4858', '#344c58'][i]);
    }
    wash(c, ['#8c6458', '#5c4044', '#342430'], 152, H);
    const r = rnd(9); let hgt = 4;
    for (let y = 152; y < H; y += hgt, hgt += 1.5) for (let x = -r() * 30; x < W;) { const w = 18 + (y - 150) * 0.3 + r() * 10, k = r(); c.globalAlpha = 0.25; rect(c, k > 0.6 ? '#e8b090' : '#2c1830', x, y, w, hgt); c.globalAlpha = 1; rect(c, '#4c3038', x + w - 1, y, 1, hgt); rect(c, '#4c3038', x, y, w, 1); x += w; }
    for (const [x, rx] of [[52, 20], [160, 20], [372, 20]]) shadow(c, x, 208, rx);
    // shelves of porcelain, white with blue, and celadon green
    layer(c, g => { for (const y of [148, 176, 205]) rect(g, '#8c4c34', 298, y, 62, 4); rect(g, '#6c3428', 298, 122, 4, 90); rect(g, '#6c3428', 356, 122, 4, 90); rect(g, '#c87c50', 298, 148, 62, 1); rect(g, '#c87c50', 298, 176, 62, 1); });
    jar(c, 313, 147, 0.62, '#f0f6fa', '#3c64b4'); jar(c, 330, 147, 0.5, '#8cc8ac'); jar(c, 346, 147, 0.62, '#f0f6fa', '#3c64b4'); jar(c, 314, 175, 0.6, '#8cc8ac'); jar(c, 331, 175, 0.62, '#f0f6fa', '#3c64b4'); jar(c, 347, 175, 0.5, '#a8dcc0');
    for (let i = 0; i < 3; i++) layer(c, g => { poly(g, i % 2 ? '#8cc8ac' : '#f0f6fa', [[305 + i * 18, 196], [319 + i * 18, 196], [315 + i * 18, 204], [309 + i * 18, 204]]); onto(g, () => { stroke(g, '#3c64b4', [[306 + i * 18, 199], [318 + i * 18, 199]], 1); rect(g, '#8898b0', 316 + i * 18, 196, 4, 9); }); });
    // the rail the silk hangs from
    layer(c, g => { for (const x of [398, 470]) { stroke(g, '#7c4028', [[x, 110], [x, 209]], 5); stroke(g, '#7c4028', [[x - 7, 210], [x + 7, 210]], 3); } stroke(g, '#a85c38', [[390, 111], [478, 111]], 5); onto(g, () => stroke(g, '#e09860', [[390, 109], [478, 109]], 1)); });
    // the printer's table and the compass maker's
    for (const [x0, x1, y] of [[166, 222, 168], [232, 290, 182]]) layer(c, g => { for (const x of [x0 + 4, x1 - 8]) rect(g, '#6c3828', x, y + 4, 5, 208 - y); rect(g, '#a86040', x0, y, x1 - x0, 6); rect(g, '#e09860', x0, y, x1 - x0, 1); rect(g, '#7c4030', x0 + 8, 194, x1 - x0 - 16, 3); });
    layer(c, g => { rect(g, '#5c5c74', 184, 162, 36, 6); rect(g, '#9c9cb8', 184, 162, 36, 1); });                         // the iron frame
    layer(c, g => { poly(g, '#fff8e4', [[192, 188], [212, 188], [213, 194], [191, 194]]); rect(g, '#d8c8a8', 192, 191, 21, 1); });
    layer(c, g => { poly(g, '#e8f0f8', curve([[238, 168], [244, 178], [261, 183], [278, 178], [284, 168]], false, 5)); oval(g, '#e8f0f8', 261, 167, 23, 6); onto(g, () => { poly(g, '#9cb0cc', [[264, 172], [290, 164], [282, 186], [262, 186]]); stroke(g, '#3c64b4', curve([[240, 174], [261, 179], [282, 174]]), 2); }); });
    oval(c, '#3c7ca0', 261, 167, 19, 4.4); oval(c, '#68b0c8', 258, 166, 12, 2.6);
    // tea on a stool at the front
    layer(c, g => { rect(g, '#8c4c34', 246, 205, 34, 4); rect(g, '#c87c50', 246, 205, 34, 1); poly(g, '#a04c38', curve([[252, 204], [249, 195], [257, 190], [266, 195], [263, 204]], true, 5)); rect(g, '#a04c38', 256, 187, 3, 3); stroke(g, '#a04c38', [[264, 198], [271, 193]], 3, 2); oval(g, '#f0f6fa', 274, 203, 4, 3); onto(g, () => stroke(g, '#e09070', curve([[252, 197], [254, 193], [258, 192]]), 1)); });
  })));
  made.push(A.live((c, f) => {
    if (line === 0) return;
    for (const [x, y, col, off] of [[96, 46, '#ffd75e', 0], [262, 34, '#ff7888', 17], [404, 48, '#90f0b0', 33]]) {     // gunpowder: fireworks over the roofs
      const k = ((f + off) % 46) / 46;
      if (k < 0.28) { const q = k / 0.28; for (let i = 0; i < 5; i++) rect(c, i ? '#ff9840' : '#fff0c0', x + Math.sin(q * 9 - i * 0.3), 96 - (96 - y) * q + i * 4, 2, 3); }
      else {
        const q = (k - 0.28) / 0.72, R = 6 + Math.sqrt(q) * 36;
        c.globalAlpha = 1 - q * q;
        for (let i = 0; i < 22; i++) {
          const a = i / 22 * Math.PI * 2, m = i % 2 ? 1 : 0.62, px = x + Math.cos(a) * R * m, py = y + Math.sin(a) * R * 0.8 * m + q * q * 16;
          stroke(c, i % 2 ? col : mix(col, '#ffffff', 0.4), [[x + Math.cos(a) * R * 0.7 * m, y + Math.sin(a) * R * 0.56 * m + q * q * 12], [px, py]], 1, 2); rect(c, '#ffffff', px - 1, py - 1, 2, 2);
        }
        c.globalAlpha = 1;
      }
    }
    for (let i = 0; i < 6; i++) {                            // red lanterns on a string
      const x = 46 + i * 78, sw = Math.sin(f / 6 + i * 2) * 3, y = 78 + (i % 2) * 7;
      stroke(c, '#2c1c28', curve([[x - 39, 66], [x, y - 14], [x + 39, 66]]), 1); stroke(c, '#2c1c28', [[x, y - 14], [x + sw, y - 8]], 1);
      c.globalAlpha = 0.25; oval(c, '#ff9040', x + sw, y, 14, 14); c.globalAlpha = 1;
      oval(c, INK, x + sw, y, 8, 9); oval(c, '#d83c34', x + sw, y, 7, 8); oval(c, '#ff8450', x + sw - 1, y, 3, 8); oval(c, '#ffd080', x + sw - 2, y - 1, 1.5, 4);
      rect(c, '#e8b84a', x + sw - 4, y - 9, 8, 2); rect(c, '#e8b84a', x + sw - 4, y + 7, 8, 2); rect(c, '#e8b84a', x + sw, y + 9, 1, 5);
    }
    const rope = curve([[0, 106], [56, 114], [124, 106]]); stroke(c, INK, rope, 2); stroke(c, '#d8c090', rope, 1);       // paper: fresh sheets drying
    for (let i = 0; i < 4; i++) {
      const x = 4 + i * 30, y = 108 + Math.sin((i + 0.5) / 4 * Math.PI) * 5, w = Math.sin(f / 4 + i) * 3, q = [[x, y], [x + 24, y + 1], [x + 24 + w, y + 25], [x + w, y + 24]];
      stroke(c, INK, [...q, q[0]], 2); poly(c, '#f8f2e0', q); poly(c, '#d8ccb8', [[x + 17, y], [x + 24, y + 1], [x + 24 + w, y + 25], [x + 17 + w, y + 25]]); stroke(c, '#ffffff', [[x + 2, y + 2], [x + 2 + w, y + 22]], 1);
      rect(c, '#8a5a34', x + 5, y - 3, 2, 6); rect(c, '#8a5a34', x + 18, y - 2, 2, 6);
    }
    ['#d83c54', '#e8b840', '#2c8c9c'].forEach((col, i) => {                                                               // silk
      const ph = Math.floor(f / 2) % 12;
      stamp(c, `silk ${i} ${ph}`, 40, 86, 400 + i * 23, 110, 6, 2, k => layer(k, g => {
        const edge = q => Math.sin(ph / 12 * Math.PI * 2 - q * 4 + i * 1.7) * 3 * q, Q = [0, 0.2, 0.4, 0.6, 0.8, 1];
        poly(g, col, [...Q.map(q => [6 + edge(q), 2 + q * 76]), ...[...Q].reverse().map(q => [28 + edge(q), 2 + q * 76])]);
        onto(g, () => { for (const [a, m, w] of [[4, '#fff0d8', 2], [10, '#2a1440', 4], [17, '#fff0d8', 1], [20, '#2a1440', 3]]) stroke(g, mix(col, m, 0.35), Q.map(q => [6 + a + edge(q), 2 + q * 76]), w); for (let j = 0; j < 6; j++) for (let n = 0; n < 2; n++) { const q = 0.1 + j * 0.15, x = 12 + n * 10 + (j % 2) * 4 + edge(q), y = 2 + q * 76; rect(g, '#fff0b0', x - 1, y, 3, 1); rect(g, '#fff0b0', x, y - 1, 1, 3); } stroke(g, '#f4d060', [[4 + edge(1), 74], [30 + edge(1), 74]], 2); });
      }, INK, 40, 86));
    });
    // the vat of pulp
    stamp(c, `vat ${Math.floor(f / 3) % 4}`, 70, 50, 62, 170, 0, 0, k => layer(k, g => {
      poly(g, '#8c5434', [[4, 8], [64, 8], [58, 40], [10, 40]]); oval(g, '#b87848', 34, 9, 31, 6); oval(g, '#d8ecec', 34, 9, 27, 4);
      onto(g, () => { for (let x = 10; x < 62; x += 8) stroke(g, '#5c3424', [[x, 14], [x + (34 - x) * 0.12, 42]], 1); for (const y of [20, 33]) { stroke(g, '#4c4458', [[2, y], [66, y]], 3); stroke(g, '#9490a8', [[2, y - 1], [66, y - 1]], 1); } const q = Math.floor(f / 3) % 4; for (let i = 0; i < 4; i++) stroke(g, '#ffffff', [[14 + i * 10 + q, 8 + i % 2 * 2], [19 + i * 10 + q, 8 + i % 2 * 2]], 1); });
    }, INK, 70, 50));
    const n = 1 + Math.floor(f / 9) % 8; for (let i = 0; i < n; i++) { rect(c, INK, 185 + i * 4, 158, 4, 5); rect(c, '#d88c58', 186 + i * 4, 159, 3, 4); rect(c, '#ffc898', 186 + i * 4, 159, 3, 1); }      // moveable type
    const wob = Math.sin(f / 2.5) * 5 * Math.max(0.12, 1 - (now - since) / 3500);                                       // the compass settles to the south
    stroke(c, INK, [[247, 166 - wob * 0.4], [275, 167 + wob * 0.4]], 3); stroke(c, '#e83c34', [[261, 166.5], [275, 167 + wob * 0.4]], 2); stroke(c, '#f4f8fc', [[247, 166 - wob * 0.4], [261, 166.5]], 2);
    wisp(c, f, 273, 192, 12, '#f4f0f0', 0.4);
  }));
  const folkMade = cast(A, [['paper', papermaker, 'dip', 1, 44, 208, '#ffc890'], ['printer', printer, 'set', 1, 160, 208, '#ffc890'], ['trader', trader, 'want', 1, 372, 209, '#ffc890']]);
  made.push(...folkMade.imgs);

  const view = v => { exam.forEach(o => o.setVisible(v === 0)); made.forEach(o => o.setVisible(v === 1)); };
  view(0);
  return {
    tick(t, say) {
      now = t;
      const next = say.line > 0 ? 1 : 0;
      if (next !== line) { line = next; since = t; A.scene.cameras.main.fadeIn(400, 0, 0, 0); }
      view(line);
      if (!line) {
        man.setTexture(candidateBig(A, talkFace(t, false, 1))).setPosition(-14, 10 + Math.round(Math.sin(t / 900) * 0.7));
        const T = (t / 1000 * 17 + 20) % 180, back = T > 90, x = Math.round(back ? 446 - (T - 90) * 0.7 : 383 + T * 0.7);       // the examiner paces, watching for cheats
        guard.setTexture(folk(A, 'examiner', examiner, back ? -1 : 1, Math.floor(T / 4) % 8, 'walk', '#fff0d0')).setPosition(x - 48, 93); shade.setPosition(x - 30, 202);
        zoomTo(A, 1.1 - 0.1 * ease(t / 8000), 120, 150);
      } else { folkMade.tick(t); zoomTo(A, 1.1 - 0.1 * ease((t - since) / 6000), 250, 170); }
    }
  };
}

// ---------------------------------------------------------------- the steppe

function grass(c, f, y0, y1, n, seed, cols, lean = 0) {
  const r = rnd(seed);
  for (let i = 0; i < n; i++) {
    const x = r() * (W + 20) - 10, y = y0 + r() * (y1 - y0), k = (y - y0) / Math.max(1, y1 - y0);
    const sway = Math.sin(f / 3.5 - x / 34 + i % 3) * (1.5 + k * 2) + lean;
    stroke(c, cols[i % cols.length], [[x, y], [x + sway, y - 3 - k * 7]], 1);
  }
}

// Dust thrown back by a galloping horse that runs to the right. s: the rider's size.
function dust(c, f, x, y, s, n, seed, col) {
  kick(c, f, x - 18 * s, y + 1, { len: 62 * s, h: 17 * s, r: Math.max(2.4, 12 * s), n: n + 3, life: 16, seed, cols: [mix(col, '#4c2c30', 0.5), mix(col, '#6c4438', 0.2), col, mix(col, '#ffffff', 0.5)] });
}

function steppe(A) {
  let line = 0, since = 0, now = 0;
  const calm = [], storm = [];
  const land = (c, far, farLit, mid, midLit, near, seed) => {
    headland(c, [[-6, 122], [46, 88], [88, 108], [140, 74], [196, 112], [260, 92], [318, 114], [372, 80], [430, 106], [W + 6, 88]], far, farLit, seed, 144);
    headland(c, [[-6, 132], [90, 120], [200, 134], [330, 118], [W + 6, 130]], mid, midLit, seed + 1, 152);
    wash(c, near, 146, H);
    const r = rnd(seed + 5);
    for (let i = 0; i < 260; i++) { const q = r(), x = r() * W, y = 146 + q * q * 122; rect(c, r() > 0.5 ? mix(near[0], '#ffffff', 0.12) : mix(near[2], '#000000', 0.1), x, y, 4 + q * 18, 1); }
    for (let i = 0; i < 16; i++) { const q = r(), x = r() * W, y = 156 + q * 60, s = 1 + q * 3; poly(c, mix(near[2], INK, 0.4), [[x - 3 * s, y + 1], [x - s, y - 2 * s], [x + 2 * s, y - 2 * s], [x + 3 * s, y + 1]]); poly(c, mix(near[0], '#c8c0c0', 0.6), [[x - 2 * s, y], [x - s, y - 2 * s + 1], [x + s, y - 2 * s + 1], [x + s * 1.4, y]]); }
  };
  calm.push(A.image(A.bake('c2_steppe_bg', W, H, c => {
    wash(c, ['#2c68b0', '#6ca4d0', '#b8d8dc', '#f4ecc8'], 0, 124);
    const cl = ['#a8b8d4', '#eef0f8', '#ffffff'];
    cloud(c, 80, 40, 1.4, cl, 2); cloud(c, 230, 62, 0.8, cl, 7); cloud(c, 420, 30, 1.6, cl, 11);
    land(c, '#7c94b4', '#d0e0ec', '#9cae68', '#d0d890', ['#b0b864', '#8c9448', '#6c7438'], 4);
    for (const [x, y] of [[140, 74], [372, 80], [46, 88], [260, 92]]) { poly(c, '#f4f8fc', [[x - 16, y + 11], [x, y], [x + 15, y + 11], [x + 7, y + 8], [x + 2, y + 13], [x - 5, y + 8]]); poly(c, '#c0d0e4', [[x + 1, y + 1], [x + 15, y + 11], [x + 7, y + 8], [x + 2, y + 13]]); }
    const river = curve([[300, 148], [240, 152], [270, 158], [200, 164], [130, 162]]); stroke(c, '#6c8c5c', river, 3, 5); stroke(c, '#78b0d0', river, 1, 3); stroke(c, '#e0f4f8', river, 1);
    ger(c, 222, 146, 0.42); ger(c, 186, 144, 0.36); ger(c, 92, 152, 0.8); ger(c, 150, 148, 0.56); ger(c, 30, 168, 1.15);
    layer(c, g => { poly(g, '#7c4c30', [[108, 160], [140, 160], [136, 166], [112, 166]]); stroke(g, '#7c4c30', [[138, 161], [152, 157]], 2); oval(g, '#5c3424', 124, 167, 6, 6); oval(g, '#b88050', 124, 167, 4, 4); stroke(g, '#5c3424', [[118, 167], [130, 167]], 1); stroke(g, '#5c3424', [[124, 161], [124, 173]], 1); rect(g, '#c8503c', 112, 154, 12, 6); rect(g, '#e8b84a', 124, 156, 10, 4); });       // a cart with its load
  })));
  calm.push(A.live((c, f) => {
    if (line !== 0) return;
    grass(c, f, 146, 176, 120, 4, ['#d0d084', '#7c8840']);
    wisp(c, f, 92, 116, 40, '#e8e4e8', 0.6); wisp(c, f + 23, 30, 116, 46, '#e8e4e8', 0.6); wisp(c, f + 11, 150, 122, 30, '#e8e4e8', 0.5);
    for (const [x, y, d, o] of [[64, 172, 1, { top: '#8c3c44', hat: '#6c4430' }], [78, 173, -1, { top: '#3c6c8c', hair: '#201418', style: 'long' }]]) tiny(c, x, y, 25, f, { look: d, robe: true, skin: '#d49a6c', sash: '#e8b040', sway: true, ...o });
    for (let i = 0; i < 7; i++) sheep(c, 108 + i * 24 + Math.sin(f / 30 + i) * 3, 184 + (i % 3) * 6, 0.62 + (i % 3) * 0.06, f, i, i % 2 ? 1 : -1);
    [[0, 170, 0.4, '#6c4430', '#8c3c44'], [125, 172, 0.42, '#3c2c34', '#3c5c8c'], [250, 169, 0.4, '#a87048', '#3c6c54'], [385, 171, 0.42, '#8c5c3c', '#6c4c7c'], [500, 169, 0.4, '#c8a078', '#a8542c']].forEach(([off, y, s, coat, deel], i) => {
      const x = -60 + ((now - 300) / 1000 * 62 + 300 - off + 620) % 620;                          // riders cross the plain
      shadow(c, x, y, 26 * s); rider(c, x, y, s, 1, now / 74 + i * 2, { coat, deel, lance: i % 2 === 0 }); dust(c, f, x, y, s, 4, i, '#e8d8a8');
    });
    shadow(c, 272, 206, 20, 0.4); c.save(); c.translate(272, 0); c.scale(-1, 1); tug(c, f, 0, 206, 166, '#f4f0e8', 1.9); c.restore();      // his standard, planted in the turf beside him
    stamp(c, 'cairn', 60, 26, 272, 206, 30, 18, k => { for (const [x, y, w, h] of [[14, 13, 8, 6], [45, 13, 9, 6], [30, 11, 8, 6], [22, 18, 8, 5], [38, 18, 9, 5]]) layer(k, g => { oval(g, '#8c8890', x, y, w, h); onto(g, () => { oval(g, '#c0bcc0', x - 2, y - 3, w * 0.6, h * 0.4); rect(g, '#5c5868', x, y + 2, w, 2); }); }, INK, 60, 26); });
  }));
  calm.push(A.image(A.bake('c2_herd_shade', 80, 12, c => shadow(c, 40, 5, 24, 0.4)), 136, 204));
  const herder = cast(A, [['herder', mongol('#a8542c', false), 'pole', 1, 176, 210, '#fff4d0', 1]]); calm.push(...herder.imgs);
  const khan = A.image(khanBig(A, [0, 0, 0]), 231, 8); calm.push(khan);
  calm.push(A.live((c, f) => { if (line === 0) grass(c, f, 212, 262, 110, 9, ['#c0c070', '#545c2c']); }));

  storm.push(A.image(A.bake('c2_storm_bg', W, H, c => {
    wash(c, ['#14101c', '#3c2430', '#8c4434', '#e08848'], 0, 126);
    const cl = ['#1c1424', '#3c2834', '#74484c'];
    for (const [x, y, s, k] of [[30, 34, 2, 2], [150, 20, 1.8, 5], [290, 42, 2.2, 8], [430, 24, 1.9, 12], [220, 76, 1.1, 15]]) cloud(c, x, y, s, cl, k);
    land(c, '#4c2c40', '#c86c4c', '#5c3c38', '#e08850', ['#7c5438', '#503828', '#2c1c20'], 4);
  })));
  storm.push(A.live((c, f) => {
    if (line === 0) return;
    const tt = now - since;
    if (f % 34 < 2) { const x = 60 + (f * 37) % 360, z = [[x, 30], [x - 9, 56], [x + 5, 62], [x - 8, 100], [x - 2, 118]]; stroke(c, '#c8a0e0', z, 5, 2); stroke(c, '#fff4e0', z, 3, 1); stroke(c, '#fff4e0', [[x - 8, 80], [x - 24, 96], [x - 20, 108]], 1); }
    for (let i = 0; i < 15; i++) {                            // a whole host gathering along the rise
      if (tt < i * 110) continue;
      const x = 10 + i * 33 + (i % 2) * 6, y = 134 + Math.sin(i * 1.7) * 3 + (Math.sin(f / 4 + i * 2) > 0.6 ? 1 : 0);
      rider(c, x, y, 0.3, i % 5 === 3 ? -1 : 1, null, { coat: ['#4c3034', '#34202c', '#5c3c34'][i % 3], deel: ['#4c3450', '#6c3434', '#34385c'][i % 3], lance: i % 3 !== 1 });
      if (i % 5 === 2) tug(c, f + i, x + 16, y, 40, '#2c2028', 0.6);
    }
    for (const [off, y, s, coat, deel] of [[0, 160, 0.44, '#4c3020', '#6c3034'], [110, 163, 0.46, '#6c4430', '#34506c'], [230, 159, 0.44, '#2c2028', '#5c4428'], [350, 162, 0.46, '#8c5c3c', '#6c3034'], [470, 160, 0.44, '#4c3020', '#34506c']]) {
      const x = -70 + (tt / 1000 * 92 + 430 - off + 640) % 640; shadow(c, x, y, 28 * s); dust(c, f, x, y, s, 5, off, '#d8a878'); rider(c, x, y, s, 1, now / 70 + off, { coat, deel, lance: true });
    }
  }));
  const van = [[0, 'van1', '#8c3438', false, { coat: '#7c4c30', cloth: '#34506c' }], [215, 'van2', '#34507c', true, { coat: '#3c2c34' }], [430, 'van3', '#6c5030', true, { coat: '#a87048', cloth: '#6c2c48' }]].map(([off, n, deel, arm, o]) => ({ off, n, deel, arm, o: { ...o, light: '#ffb070', from: 1 }, img: A.image(mounted(A, n, deel, arm, 1, 0, { ...o, light: '#ffb070', from: 1 }), 0, 0) }));
  storm.push(...van.map(v => v.img));
  storm.push(A.live((c, f) => {
    if (line === 0) return;
    for (const v of van) { const x = v.img.x + RIDE.x; dust(c, f, x, 212, 1, 6, v.off, '#d8a070'); }
    grass(c, f, 212, 262, 90, 9, ['#a87c48', '#241820'], 4);
    for (let i = 0; i < 40; i++) { const x = (i * 97 + f * (7 + i % 4)) % 520 - 20, y = 40 + (i * 43) % 190; stroke(c, '#d8a878', [[x, y], [x + 9, y + 1]], 1); }
  }));
  const view = v => { calm.forEach(o => o.setVisible(v === 0)); storm.forEach(o => o.setVisible(v === 1)); };
  view(0);
  return {
    tick(t, say) {
      now = t;
      const next = say.line > 0 ? 1 : 0;
      if (next !== line) { line = next; since = t; A.scene.cameras.main.flash(260, 255, 220, 190); }
      view(line);
      if (!line) { herder.tick(t); khan.setTexture(khanBig(A, talkFace(t, false, 1))); zoomTo(A, 1.1 - 0.1 * ease(t / 7000), 200, 150); }
      else {
        for (const v of van) { const x = -130 + ((t - since) / 1000 * 120 + 470 - v.off + 645) % 645; v.img.setTexture(mounted(A, v.n, v.deel, v.arm, 1, (Math.floor(t / 80) + v.off) % 8, v.o)).setPosition(Math.round(x) - RIDE.x, 212 - RIDE.y); }
        zoomTo(A, 1.02 + 0.06 * ease((t - since) / 6000), 240, 180);
      }
    }
  };
}

// ---------------------------------------------------------------- the storm comes through the rift

// Sand pouring out of (or back into) the tear, with riders made of dust in it.
function sandstorm(c, f, cx, cy, k, inward = false) {
  if (k <= 0.02) return;
  const cols = ['#8c5c3c', '#b8844c', '#d8a860', '#f0d090'];
  const out = [];                                             // billows first, so the streaks run over them
  for (let i = 0; i < 24; i++) {
    let q = ((f * 0.8 + i * 23) % 70) / 70; if (inward) q = 1 - q;
    const side = i % 2 ? 1 : -1, x = cx + side * (6 + q * q * (190 + (i * 31) % 70)) * k + Math.sin(q * 7 + i) * 6, y = cy + (q * 92 + (i % 5) * 5 - 8) * k;
    billow(out, x, y, (5 + q * 15) * k, i % 5 * 3, side * q * 5 + i, i * 13, Math.max(Math.pow(q, 1.6), 0.5 - q * 5), 0, 0, 4);
  }
  heap(c, out, { cols: ['#6c4038', '#a06c44', '#d8a860', '#f8dca0'], light: [0.1, -1], flat: 0.7, rough: 0.6, alpha: 0.85 });
  for (let i = 0; i < 40; i++) {
    let q = ((f * (1 + (i % 4) * 0.3) + i * 13) % 60) / 60; if (inward) q = 1 - q;
    const side = i % 2 ? 1 : -1, pts = [];
    for (let j = 0; j <= 6; j++) { const u = Math.max(0, q - j * 0.035); pts.push([cx + side * (8 + u * u * (150 + (i * 29) % 140)) * k + Math.sin(u * 9 + i) * 5, cy + (u * 100 + Math.sin(u * 6 + i * 2) * 10 - 12 + (i % 5) * 4) * k]); }
    stroke(c, cols[i % 4], pts, 1 + q * (i % 3), 1);
  }
  for (let i = 0; i < 6; i++) {
    let q = ((f * 0.75 + i * 17) % 100) / 100; if (inward) q = 1 - q;
    const side = i % 2 ? 1 : -1, x = cx + side * (20 + q * q * 210) * k, y = cy + (side < 0 && !inward ? 34 + q * 22 - q * q * 56 : 30 + q * 92) + Math.sin(i * 3) * (side < 0 ? 4 : 8);      // on the left they climb over the ship
    c.globalAlpha = Math.min(0.9, q * 4) * Math.min(1, (1 - q) * 4) * k;
    rider(c, x, y, [0.2, 0.28, 0.36, 0.44][Math.min(3, Math.floor(q * 4))], inward ? -side : side, f * 1.1 + i, { coat: '#d8a060', mane: '#f8e0a8', deel: '#c08040', hat: '#f0d090', cloth: '#f0c880', lance: i % 2 === 0 });
    c.globalAlpha = 1;
  }
}

function monsoonSky(c) {
  wash(c, ['#0c0a24', '#2c1c48', '#6c3458', '#c86850'], 0, 150);
  stars(c, 4, 90, 90);
  const cl = ['#1c1030', '#3c2450', '#84486c'];
  cloud(c, 40, 40, 1.8, cl, 2); cloud(c, 440, 34, 2, cl, 9); cloud(c, 100, 110, 1, cl, 14); cloud(c, 390, 112, 0.9, cl, 22);
  wash(c, ['#a85c60', '#4c3060', '#1c1c48', '#0a0e2c'], 150, H);
  headland(c, [[300, 152], [350, 130], [398, 138], [440, 120], [W + 6, 130]], '#34204c', '#a8587c', 5, 152);
  port(c, 420, 150, 0.7, PORT.night);
  poly(c, '#54304c', curve([[340, 152], [400, 149], [W + 6, 149], [W + 6, 155], [390, 155]], true));
  const r = rnd(8); for (let i = 0; i < 160; i++) { const d = r(); rect(c, d < 0.5 ? '#b86c74' : '#10103c', r() * W, 157 + d * d * 110, 3 + d * 18, 1); }
}

function stormrift(A) {
  let line = 0, since = 0, now = 0;
  const CX = 240, CY = 66, open = [], deckView = [];
  A.image(A.bake('c2_rift_sea', W, H, monsoonSky));
  open.push(A.live((c, f) => {
    if (line !== 0) return;
    if (f % 40 < 2) { const z = [[72, 20], [64, 56], [78, 62], [66, 112]]; stroke(c, '#a878d8', z, 4, 2); stroke(c, '#f4e8ff', z, 2, 1); }
    const k = ease((now - 200) / 900);
    riftTear(c, f, CX, CY, k);
    sandstorm(c, f, CX, CY, ease((now - 700) / 1400));
    for (let i = 0; i < 12; i++) { const y = 156 + i * 7, w = (56 - i * 3 + Math.sin(f / 2 + i) * 12) * k; rect(c, i % 2 ? '#d890e0' : '#f8d8b0', CX - w / 2 + Math.sin(f / 3 + i * 2) * 5, y, w, 1); }
    swell(c, f, 154, { seed: 61, n: 26, foam: '#d8a8c0', dark: '#0c1030' });
    dhow(c, 246 + Math.sin(f / 17) * 3, 188, 0.42, f * 2, 7, NIGHT);
    dhow(c, 96 + Math.sin(f / 13) * 7, 203 + Math.sin(f / 5) * 3, 1.05, f * 2, 3, NIGHT);
    swell(c, f * 2, 200, { seed: 23, n: 12, depth: 70, foam: '#b890b8', dark: '#080a24' });
    for (let i = 0; i < 50; i++) { const x = (i * 83 + f * (8 + i % 5)) % 520 - 20, y = 20 + (i * 47) % 200; stroke(c, '#d8a870', [[x, y], [x + 8 + i % 5, y + 2]], 1); }
  }));
  deckView.push(A.live((c, f) => {
    if (line === 0) return;
    riftTear(c, f, CX, 56, 0.86);
    sandstorm(c, f, CX, 56, 0.9);
    swell(c, f, 154, { seed: 61, n: 18, depth: 40, foam: '#d8a8c0', dark: '#0c1030' });
    const fr = Math.floor(f / 3) % 8, p = Math.sin(fr / 8 * Math.PI * 2) * 4;                        // our own sail, reefed against the wind
    stamp(c, `reefed ${fr}`, 150, 200, 0, 0, 0, 0, k => {
      const sheet = fn => layer(k, fn, INK, 150, 200);
      sheet(g => {
        poly(g, NIGHT.sail, curve([[122, 100], [70, 62], [10, 14], [-20, -10], [-20, 112], [30, 124 + p], [80, 112 + p]], true, 8));
        onto(g, () => { poly(g, NIGHT.shade, curve([[-30, -10], [20, 20], [34 + p, 80], [30, 134], [-30, 134]], true)); poly(g, NIGHT.lit, curve([[118, 98], [74, 68], [40, 44], [56 + p, 74], [92, 96]], true)); for (let i = 0; i < 6; i++) stroke(g, mix(NIGHT.shade, INK, 0.25), curve([[i * 20 - 6, i * 16], [i * 20 + 4 + p, 70 + i * 6], [i * 19, 130 - i * 2]]), 1); for (let i = 0; i < 7; i++) rect(g, '#5c3448', 6 + i * 15, 92 + i, 1, 8); });
      });
      sheet(g => { stroke(g, '#7a4838', [[128, 105], [-24, -14]], 8); onto(g, () => { stroke(g, '#c08868', [[128, 102], [-24, -17]], 2); for (let i = 0; i < 5; i++) stroke(g, '#e8c8a0', [[110 - i * 25, 84 - i * 19.5], [104 - i * 25, 96 - i * 19.5]], 3); }); });
      sheet(g => { stroke(g, '#6a3c34', [[52, 200], [58, -10]], 9); onto(g, () => { stroke(g, '#a86c58', [[49, 200], [55, -10]], 2); for (let y = 26; y < 190; y += 34) stroke(g, '#e8c8a0', [[46, y], [62, y]], 3); }); });
    });
    stroke(c, '#2c1c28', [[58, 2], [176, 174]], 1); stroke(c, '#2c1c28', [[58, 2], [130, 176]], 1);
  }));
  deckView.push(A.image(A.bake('c2_rift_deck', W, H, c => {
    const w = NIGHT.wood, lo = mix(w, '#180c20', 0.55), hi = mix(w, '#ffd0b0', 0.35);
    layer(c, g => { poly(g, mix(w, '#180c20', 0.3), [[-6, 174], [W + 6, 170], [W + 6, 200], [-6, 202]]); onto(g, () => { stroke(g, lo, [[-6, 184], [W + 6, 180]], 1); for (let x = 12; x < W; x += 28) { rect(g, lo, x, 172, 6, 32); rect(g, hi, x, 172, 1, 32); } }); stroke(g, '#c89060', [[-6, 175], [W + 6, 171]], 5); stroke(g, '#ffd8a0', [[-6, 173], [W + 6, 169]], 1); });
    wash(c, ['#84505c', '#4c2c3c', '#241828'], 197, H);
    for (let i = -16; i <= 16; i++) { const a = 240 + i * 24, b = 240 + i * 40; stroke(c, lo, [[a, 197], [b, H]], 1); stroke(c, mix(w, '#ffd0b0', 0.14), [[a + 1, 197], [b + 2, H]], 1); }
    const r = rnd(3); for (let i = 0; i < 30; i++) { const k = Math.floor(r() * 32) - 16, y = 200 + r() * 66, q = (y - 197) / 73, x0 = 240 + k * (24 + 16 * q), x1 = 240 + (k + 1) * (24 + 16 * q); stroke(c, lo, [[x0, y], [x1, y]], 1); rect(c, '#e8b898', x0 + 3, y - 2, 1, 1); rect(c, '#e8b898', x1 - 3, y + 2, 1, 1); }
    jar(c, 24, 210, 1, '#9c5848'); bale(c, 450, 210, '#7c3c54'); bale(c, 452, 194, '#4c5484', '#f0d8a0', 14, 13); jar(c, 420, 210, 0.75, '#8c5c5c');
  })));
  let party = null, flashed = false;
  const view = v => { open.forEach(o => o.setVisible(v === 0)); deckView.forEach(o => o.setVisible(v === 1)); };
  view(0);
  return {
    tick(t, say) {
      now = t;
      const next = say.line > 0 ? 1 : 0;
      if (next !== line) { line = next; since = t; A.scene.cameras.main.fadeIn(400, 0, 0, 0); }
      view(line);
      if (!line) {
        if (!flashed && t > 300) { flashed = true; A.scene.cameras.main.flash(350, 200, 170, 255); }
        zoomTo(A, 1.16 - 0.16 * ease(t / 5000), 240, 70);
      } else {
        if (!party) party = heroParty(A, { ground: 214, land: t + 200, light: '#ffd8b0' });
        party.tick(t);
        zoomTo(A, 1, 240, 135);
      }
    }
  };
}

// ---------------------------------------------------------------- ending 1: the storm breaks, then 1258

const TURQ = ['#14243c', '#1c4058', '#2c6474', '#3c8c8c', '#74b8a0', '#f0b878'], GOLD = ['#4c2030', '#7c3c34', '#a8603c', '#d08c48', '#f0b860', '#ffe8a0'];
const BR = '#8c5048', BRD = '#5c3440';

function baghdad(c) {
  wash(c, ['#08081c', '#1c1440', '#5c2848', '#c85c3c', '#f09050'], 0, 146);
  stars(c, 8, 110, 70);
  oval(c, '#f8ecc8', 420, 30, 12, 12); oval(c, '#18143a', 425, 26, 11, 11);
  cloud(c, 250, 34, 1.2, ['#2c1838', '#54284c', '#9c4850'], 5); cloud(c, 350, 70, 0.9, ['#3c1c3c', '#7c3848', '#c86850'], 9);
  const r = rnd(14), box = (x, y, w, h, col, seed) => { layer(c, g => { brick(g, x, y, w, h, col, seed); onto(g, () => { rect(g, mix(col, '#ffb078', 0.4), x, y, 2, h); g.globalAlpha = 0.4; rect(g, '#1c1030', x + w - Math.round(w * 0.3), y, Math.round(w * 0.3) + 1, h); g.globalAlpha = 1; rect(g, mix(col, '#ffb078', 0.5), x, y, w, 1); }); }); };
  const lit = { rim: '#c87c5c', on: '#ff9838', hot: '#ffe080', off: '#2c1434' };
  for (let i = 0; i < 30; i++) { const x = -10 + i * 17, y = 112 + r() * 16, w = 14 + Math.floor(r() * 9); box(x, Math.round(y), w, 50, ['#6c3c48', '#7c4848', '#5c3044'][i % 3], i); if (r() > 0.35) arch(c, x + 4, Math.round(y) + 6, 4, 7, r() > 0.3, lit); }
  // the great mosque, the palace of the caliph, and a madrasa, each with its dome
  const hall = (x, y, w, h, R, ramp, seed) => {
    box(x - w / 2, y, w, h, BR, seed); for (let i = 0; i < Math.floor(w / 11); i++) arch(c, Math.round(x - w / 2 + 4 + i * 11), y + 8, 6, 14, (i + seed) % 4 !== 0, lit);
    for (let i = 0; i < w; i += 5) rect(c, '#d89068', x - w / 2 + i, y - 2, 3, 2);
    box(Math.round(x - R - 1), y - 11, Math.round(R * 2 + 2), 11, '#a06050', seed + 1); for (let i = 0; i < Math.floor(R / 3.4); i++) arch(c, Math.round(x - R + 2 + i * 7), y - 9, 4, 7, (i + seed) % 3 !== 0, lit);
    layer(c, g => dome(g, x, y - 11, R, ramp, 0.55));
  };
  hall(300, 106, 92, 44, 28, TURQ, 3); hall(404, 114, 66, 36, 18, GOLD, 8); hall(212, 116, 60, 36, 16, TURQ, 12); hall(96, 112, 74, 40, 20, TURQ, 15);
  for (const [x, top, k] of [[250, 50, 1], [350, 42, 2], [446, 66, 3], [150, 62, 4], [40, 70, 5]]) {        // tall brick towers, banded, with a gallery for the call to prayer
    layer(c, g => {
      const h = 148 - top; for (let y = 0; y < h; y++) { const half = 4 + y / h * 3; rect(g, BR, x - half, top + y, half * 2, 1); }
      onto(g, () => { for (let y = 0, j = 0; y < h; y += 3, j++) { rect(g, j % 5 === 2 ? '#3c8c8c' : j % 2 ? '#9c6050' : '#7c4444', x - 9, top + y, 18, 2); if (j % 5 === 3) for (let a = -8; a < 8; a += 4) rect(g, '#e0a070', x + a, top + y, 2, 2); } g.globalAlpha = 0.45; rect(g, '#1c1030', x - 9, top, 7, h); g.globalAlpha = 1; rect(g, '#f0b080', x + 3, top, 1, h); });
      rect(g, '#b87458', x - 8, top + 7, 16, 3); rect(g, '#e8a878', x - 8, top + 6, 16, 1); for (let a = -7; a < 8; a += 4) rect(g, '#5c3040', x + a, top + 10, 2, 2);
      rect(g, BR, x - 3, top - 9, 6, 10); rect(g, '#ffb050', x - 1, top - 6, 2, 4); dome(g, x, top - 8, 4, k % 2 ? TURQ : GOLD, 0.5, false); rect(g, '#f0c050', x, top - 20, 1, 6);
    });
  }
  // the river wall: round towers, battlements, a pointed water gate
  const merlons = (g, x, y, w, col) => { for (let i = 0; i + 5 <= w; i += 8) { poly(g, col, [[x + i, y], [x + i, y - 4], [x + i + 2.5, y - 6], [x + i + 5, y - 4], [x + i + 5, y]]); rect(g, '#e09868', x + i, y - 4, 1, 4); } };
  layer(c, g => { brick(g, -4, 136, W + 8, 22, '#7c4848', 41); merlons(g, -4, 136, W + 8, '#7c4848'); });
  for (const x of [20, 78, 136, 194, 320, 378, 436]) layer(c, g => { brick(g, x - 9, 128, 18, 31, '#8c5450', 50 + x); merlons(g, x - 10, 128, 21, '#8c5450'); onto(g, () => { g.globalAlpha = 0.5; rect(g, '#1c1030', x - 9, 120, 5, 40); rect(g, '#ffb078', x + 5, 120, 2, 40); g.globalAlpha = 1; rect(g, '#1c1030', x - 1, 136, 2, 7); }); });
  layer(c, g => { brick(g, 236, 118, 44, 41, '#a06454', 77); merlons(g, 235, 118, 47, '#a06454'); onto(g, () => { for (let i = 0; i < 12; i++) { rect(g, i % 2 ? '#3c8c8c' : '#e8b070', 238 + i * 3.5, 122, 3, 3); } rect(g, '#ffc890', 278, 112, 2, 50); }); });
  arch(c, 247, 130, 22, 29, true, { rim: '#3c8c8c', on: '#5c2430', hot: '#8c3834', bar: '#5c2430' }); for (let y = 138; y < 158; y += 5) rect(c, '#3c1824', 248, y, 20, 1); for (let x = 250; x < 268; x += 4) rect(c, '#3c1824', x, 134, 1, 25);
  wash(c, ['#c8603c', '#6c3448', '#2c1c40', '#14122c'], 159, 206);
  rect(c, '#1c1030', 0, 158, W, 2);
  for (let i = 0; i < 140; i++) { const d = r(); rect(c, d < 0.4 ? '#f09050' : d < 0.7 ? '#8c4450' : '#140e28', r() * W, 161 + d * 38, 3 + d * 14, 1); }
}

function nearBank(c) {
  const bank = curve([[-20, 190], [70, 188], [170, 194], [280, 191], [380, 186], [W + 20, 188], [W + 20, H + 20], [-20, H + 20]], true, 5), r = rnd(12);
  stroke(c, INK, bank, 3); poly(c, '#4c2c34', bank);
  clipTo(c, bank, () => {
    wash(c, ['#7c4840', '#54303c', '#2c1a28'], 184, H);
    for (let i = 0; i < 240; i++) { const q = r(); rect(c, r() > 0.5 ? '#a06450' : '#34202c', r() * W, 188 + q * 80, 2 + q * 8, 1); }
    for (let i = 0; i < 26; i++) { const x = r() * W, y = 196 + r() * 24; oval(c, INK, x, y, 5, 3); oval(c, '#84605c', x, y - 0.5, 4, 2); rect(c, '#e09870', x - 2, y - 2, 4, 1); }
    for (let i = 0; i < 30; i++) { const x = r() * W, y = 194 + r() * 26; for (let a = -2; a < 3; a++) stroke(c, a % 2 ? '#6c5440' : '#a08050', [[x, y], [x + a * 2, y - 6 + Math.abs(a)]], 1); }
  });
  stroke(c, '#f09858', curve([[-4, 190], [70, 188], [170, 194], [280, 191], [380, 186], [484, 188]]), 1);
}

// A traction trebuchet: the crew haul the ropes and the long arm whips a stone over.
function engine(c, f) {
  const T = f % 42, swing = T < 6 ? T / 6 : T < 16 ? 1 : Math.max(0, 1 - (T - 16) / 22), PX = 388, PY = 142, a = 0.5 - swing * 2.0;
  const tip = [PX + Math.cos(a) * 52, PY + Math.sin(a) * 52], butt = [PX - Math.cos(a) * 18, PY - Math.sin(a) * 18], beam = (k, p, q, w0, w1, col) => layer(k, g => { g.translate(-320, -70); stroke(g, col, [p, q], w0, w1); onto(g, () => stroke(g, mix(col, '#ffc890', 0.45), [[p[0] + 1, p[1] - 2], [q[0] + 1, q[1] - 1]], 1)); }, INK, 130, 150);
  stamp(c, 'engine back', 130, 150, 320, 70, 0, 0, k => { beam(k, [402, 198], [390, PY], 5, 4, '#5c3430'); beam(k, [366, 198], [386, PY], 5, 4, '#5c3430'); });
  stamp(c, `engine arm ${a.toFixed(3)}`, 130, 150, 320, 70, 0, 0, k => beam(k, tip, butt, 4, 8, '#a0683c')); for (let i = 1; i < 6; i++) rect(c, '#f0d8a0', butt[0] + (tip[0] - butt[0]) * i / 6 - 1, butt[1] + (tip[1] - butt[1]) * i / 6 - 2, 2, 5);
  stamp(c, 'engine front', 130, 150, 320, 70, 0, 0, k => { beam(k, [420, 206], [394, PY - 2], 7, 5, '#7c4c38'); beam(k, [354, 206], [384, PY - 2], 7, 5, '#7c4c38'); beam(k, [362, 190], [412, 190], 5, 5, '#7c4c38'); beam(k, [346, 207], [430, 207], 6, 6, '#6c4034'); });
  oval(c, INK, PX, PY, 6, 6); oval(c, '#9490a8', PX, PY, 4, 4); rect(c, '#ffffff', PX - 2, PY - 3, 2, 1);
  if (swing < 0.7) { const s = [tip[0] + 3, Math.min(200, tip[1] + 15)]; stroke(c, INK, [tip, s], 3); stroke(c, '#d8b878', [tip, s], 1); oval(c, INK, s[0], s[1], 6, 6); oval(c, '#a09088', s[0], s[1], 5, 5); oval(c, '#e0c8b0', s[0] - 1, s[1] - 2, 2, 1.5); }
  for (const [x, y, i, o] of [[322, 205, 0, { top: '#8c4448', hat: '#6c4c38' }], [336, 207, 1, { top: '#4c5c8c', hat: '#a8acc0' }], [308, 208, 2, { top: '#7c6438', hat: '#6c4c38' }]]) {
    const hand = [x + 9, y - 18 + swing * 5]; stroke(c, INK, [butt, hand], 2); stroke(c, '#d8b878', [butt, hand], 1); tiny(c, x, y, 28, f, { look: 1, skin: '#d49a6c', legs: '#3c2830', sash: '#e8b040', hand: [0.32, 0.64 - swing * 0.18], ...o });
  }
  tiny(c, 446, 206, 28, f, { look: -1, skin: '#d49a6c', top: '#6c3c4c', hat: '#6c4c38', sash: '#e8b040', hand: [0.28, 0.5] });
  stamp(c, 'engine stones', 32, 24, 452, 192, 0, 0, k => layer(k, g => { for (const [x, y] of [[10, 16], [19, 16], [14, 10]]) oval(g, '#988880', x, y, 5, 4.5); onto(g, () => { for (const [x, y] of [[9, 14], [18, 14], [13, 8]]) oval(g, '#d8c0b0', x, y, 2, 1.4); }); }, INK, 32, 24));
  if (T >= 5 && T < 30) { const k = (T - 5) / 25, x = 380 - k * 244, y = 92 - Math.sin(k * Math.PI) * 60 + k * 40; for (let i = 1; i < 12; i++) if (i % 4) rect(c, i < 5 ? '#f0c0a0' : '#8c5c5c', x + 3 + i * 3, y - i * (0.5 - k) * 2.2 + (i % 3) - 1, 3, 1); oval(c, INK, x, y, 5, 5); oval(c, '#b8a498', x, y, 4, 4); oval(c, '#f0d8c0', x - 1, y - 1, 1.6, 1.2); }
  if (T >= 30 && T < 41) { const q = (T - 30) / 11; burst(c, q, 136, 132, { kind: 'thud', r: 17, seed: 2, cols: ['#5c3430', '#9c6448', '#d89c68', '#ffe0a8'] }); c.globalAlpha = 1 - q; for (let i = 0; i < 11; i++) { const px = 136 + Math.cos(i * 2.4) * q * 30, py = 132 + Math.sin(i * 2.4) * q * 18 + q * q * 18; rect(c, INK, px - 1, py - 1, 5, 4); rect(c, '#a06050', px, py, 3, 2); } c.globalAlpha = 1; }
}

function breaks(A) {
  let line = 0, since = 0, now = 0;
  const CX = 240, CY = 70, sea = [], bagh = [];
  sea.push(A.image(A.bake('c2_break_sea', W, H, monsoonSky)));
  sea.push(A.live((c, f) => {
    if (line !== 0) return;
    const open = 1 - ease((now - 900) / 2200);
    riftTear(c, f, CX, CY, open); sandstorm(c, f, CX, CY, open, true);
    const calm = ease((now - 3400) / 1800);                   // the clouds part and the moon comes out where the tear was
    if (calm > 0) {
      for (let i = 0; i < 26; i++) { const x = 60 + (i * 97) % 360, y = 12 + (i * 41) % 84, on = (f + i * 5) % 22; if (calm * 26 > i) { rect(c, '#fff4d0', x, y, on < 3 ? 2 : 1, on < 3 ? 2 : 1); if (on < 2) { rect(c, '#e8d8ff', x - 2, y, 6, 1); rect(c, '#e8d8ff', x, y - 2, 1, 6); } } }
      glow(c, CX, 66, 92, '#b8a0f0', 0.55 * calm); c.globalAlpha = calm;
      oval(c, '#fff8e0', CX, 66, 25, 25); oval(c, '#e8d8d0', CX + 4, 69, 20, 20); oval(c, '#fffaec', CX - 2, 64, 21, 21);
      for (const [x, y, r] of [[-9, -8, 5], [6, -2, 4], [-4, 8, 6], [10, 10, 3], [2, -15, 2.5]]) oval(c, '#e4d4d0', CX + x, 65 + y, r, r * 0.8);
      const cl = ['#2c1c48', '#54386c', '#b890b0'], away = calm * 26 + (now - 3400) / 900;
      cloud(c, CX - 62 - away, 84, 0.7, cl, 31); cloud(c, CX + 62 + away, 56, 0.6, cl, 36);
      for (let i = 0; i < 13; i++) { const y = 156 + i * 3, w = (34 + i * 3 + Math.sin(f / 3 + i * 1.9) * 9) * calm, x = CX + 4 + Math.sin(f / 4 + i) * 4; c.globalAlpha = 0.4 * calm; rect(c, '#c8a0d8', x - w / 2, y, w, 2); c.globalAlpha = 0.8 * calm; for (let j = 0; j < 4; j++) rect(c, '#ffeed8', x - w * 0.32 + ((j * 17 + i * 11 + Math.floor(f / 3) * 3) % Math.max(8, Math.round(w * 0.64))), y, 3 + (i + j) % 4, 1); } c.globalAlpha = calm;
      for (let i = 0; i < 3; i++) { const q = ((now - 4200 - i * 1300) % 3900) / 900; if (now > 4200 + i * 1300 && q < 1) { const x = [120, 380, 300][i] - q * 60, y = [18, 24, 14][i] + q * 34; c.globalAlpha = Math.sin(q * Math.PI); stroke(c, '#c8b0ff', [[x + 26, y - 15], [x, y]], 1, 3); rect(c, '#ffffff', x - 1, y - 1, 3, 3); } }       // the last shards fall as shooting stars
      c.globalAlpha = 1;
    }
    const k = (now - 3100) / 1300;                            // and the burst it leaves
    if (k > 0 && k < 1) for (let i = 0; i < 34; i++) {
      const a = i * 2.4, R = 8 + k * (60 + (i * 37) % 120), s = (1 - k) * (2 + (i % 3) * 2), x = CX + Math.cos(a) * R * 1.3, y = CY + Math.sin(a) * R * 0.8 + k * k * 30;
      poly(c, i % 3 ? '#c8a8ff' : '#fff4c0', [[x, y - s], [x + s * 0.7, y], [x, y + s], [x - s * 0.7, y]]);
    }
    swell(c, f, 154, { seed: 61, n: 18, depth: 32, foam: '#d8a8c0', dark: '#0c1030' });
    dhow(c, 110 + f * 0.16, 178, 0.6, f, 3, NIGHT);
  }));
  sea.push(A.image(A.bake('c2_break_beach', W, H, c => {
    const edge = curve([[-4, 198], [90, 194], [200, 200], [300, 195], [400, 199], [484, 195]]);       // a beach, wet at the edge, with stones, weed and shells
    poly(c, '#84586c', [...edge.map(([x, y]) => [x, y - 4]), [W + 4, H], [-4, H]]);
    clipTo(c, [...edge, [W + 4, H], [-4, H]], () => { wash(c, ['#a87468', '#6c4658', '#3c2a44', '#241a30'], 193, H); const r = rnd(5); for (let i = 0; i < 260; i++) { const q = r(); rect(c, r() > 0.5 ? '#c89480' : '#4c3048', r() * W, 198 + q * 70, 2 + q * 6, 1); } for (let i = 0; i < 12; i++) { const x = r() * W, y = 204 + r() * 12; oval(c, INK, x, y, 6, 4); oval(c, '#6c5878', x, y - 0.5, 5, 3); oval(c, '#b898b8', x - 1, y - 2, 2.5, 1); } for (let i = 0; i < 10; i++) { const x = r() * W, y = 203 + r() * 14; poly(c, '#ffe0c8', [[x, y], [x + 4, y], [x + 2, y - 3]]); } });
    stroke(c, '#f0c8d0', edge, 2); stroke(c, '#ffffff', edge.map(([x, y]) => [x, y - 2]), 1);
    palm(c, 22, 206, 92, 1.1, { cols: ['#5c3c4c', '#2c4c5c', '#748cac'] }); palm(c, 52, 209, 66, 0.9, { cols: ['#5c3c4c', '#2c4c5c', '#748cac'] });
    jar(c, 448, 210, 0.9, '#a06058'); bale(c, 418, 211, '#6c3c5c');
  })));

  bagh.push(A.image(A.bake('c2_bagh_sky', W, H, baghdad)));
  const fires = [[62, 120], [176, 118], [262, 112], [360, 122], [468, 120]];
  bagh.push(A.live((c, f) => {
    if (line === 0) return;
    fires.forEach(([x, y], i) => {                            // the city burns, the smoke lit from below and joining overhead
      plume(c, f + i * 37, x, y, { kind: 'city', h: 86 + (i * 29) % 34, r0: 5, r1: 16 + i % 3 * 3, wind: 46 + i * 5, n: 16, life: 96, seed: i + 1, light: [-0.2, 1], reach: 0.4, heat: 0.85, cols: ['#150d1c', '#2a1826', '#4c2830', '#84402f'], glow: ['#7c2018', '#d85020', '#ffb040'] });
      glow(c, x, y, 36, '#ff7830', 0.5); fire(c, f, x, y + 4, { w: 18, h: 19, seed: i, sparks: 5, wind: 3 });
    });
    for (const [x] of fires) for (let i = 0; i < 6; i++) if ((f + i) % 5 < 3) rect(c, '#ffb050', x - 8 + Math.sin(f / 3 + i * 2) * 5, 162 + i * 5, 16 - i * 2, 1);
    for (const [x0, y, i] of [[196, 168, 0], [292, 174, 1], [452, 170, 2]]) {                      // small boats under the walls
      const x = x0 + Math.sin(f / 23 + i) * 5, by = y + Math.sin(f / 5 + i * 2) * 1.2;
      tiny(c, x - 4, by + 3, 15, f, { look: 1, skin: '#b87c50', top: ['#c8a078', '#6c8ca8', '#a85c48'][i], hat: '#f0e0d0', robe: true, hand: [0.3, 0.4] });
      stamp(c, 'river boat', 36, 14, x, by, 17, 5, k => layer(k, g => { poly(g, '#6c3c34', [[2, 3], [8, 5], [26, 5], [33, 2], [26, 11], [7, 11]]); onto(g, () => stroke(g, '#e09060', [[2, 4], [33, 4]], 1)); }, INK, 36, 14));
    }
  }));
  bagh.push(A.image(A.bake('c2_bagh_bank', W, H, c => { nearBank(c); shadow(c, 88, 212, 46, 0.5); shadow(c, 224, 212, 22, 0.5); shadow(c, 276, 212, 22, 0.5); })));
  bagh.push(A.live((c, f) => {
    if (line === 0) return;
    engine(c, f); tug(c, f, 162, 210, 118, '#2c2430', 1);
    for (let i = 0; i < 24; i++) { const x = (i * 59 + f * 1.2) % 500 - 10, y = 196 - (i * 31 + f * (1 + i % 3)) % 170; rect(c, i % 3 ? '#ff8838' : '#ffe080', x + Math.sin(f / 4 + i) * 4, y, 1, 2); }
  }));
  const lord = { run: false, coat: '#8c5c40', cloth: '#8c2c3c', light: '#ff9c58', from: 1 };
  const chief = A.image(mounted(A, 'lord', '#34507c', true, 1, 0, lord), 88 - RIDE.x, 212 - RIDE.y); bagh.push(chief);
  const men = cast(A, [['guard1', mongol('#8c3c44', true), 'guard', 1, 224, 212, '#ff9c58', 1], ['guard2', mongol('#5c5038', false), 'guard', 1, 276, 212, '#ff9c58', 1]], 170); bagh.push(...men.imgs);

  let burst = false, party = null, four = [];
  const view = v => { sea.forEach(o => o.setVisible(v === 0)); bagh.forEach(o => o.setVisible(v === 1)); };
  view(0);
  return {
    tick(t, say) {
      now = t;
      const next = say.line > 0 ? 1 : 0;
      if (next !== line) { line = next; since = t; A.scene.cameras.main.fadeIn(900, 0, 0, 0); }
      view(line);
      if (!party) { const from = A.layer.list.length; party = heroParty(A, { ground: 214, light: '#c8e0ff' }); four = A.layer.list.slice(from); }
      party.tick(t);
      four.forEach(o => o.setVisible(line === 0));            // the heroes belong to the shore, not to 1258
      if (!line) {
        if (!burst && t > 3100) { burst = true; A.scene.cameras.main.flash(420, 201, 184, 255); A.scene.cameras.main.shake(500, 0.008); }
        zoomTo(A, 1 + 0.08 * ease(t / 6000), 240, 120);
      } else { men.tick(t); chief.setTexture(mounted(A, 'lord', '#34507c', true, 1, Math.floor(t / 170) % 8, lord)); zoomTo(A, 1.1 - 0.1 * ease((t - since) / 9000), 200, 170); }
    }
  };
}

// ---------------------------------------------------------------- ending 2: the dhows sail on

function digits(c, x, y, n, col) {
  const G = ['010110010010111', '110001010100111', '110001010001110', '101101111001001', '111100110001110'];
  G.slice(0, n).forEach((g, i) => { for (let k = 0; k < 15; k++) if (g[k] === '1') rect(c, col, x + i * 9 + (k % 3) * 2, y + Math.floor(k / 3) * 2, 2, 2); });
}

function sailOn(A) {
  let line = 0, since = 0, now = 0;
  const open = [], close = [];
  close.push(...deck(A, 'c2_deck_eve', 'eve', EVE, () => line === 0, c => {
    sack(c, 466, 204, '#d88c28', 0.9); jar(c, 446, 196, 0.9, '#8cc4ac'); bale(c, 429, 209, '#7c3c58', '#f0d8a0', 18, 15);
    for (const x of [250, 350]) shadow(c, x, 209, 22);
    layer(c, g => {                                          // a slate on an easel for the new numbers
      stroke(g, '#7c4830', [[290, 150], [282, 210]], 4); stroke(g, '#7c4830', [[326, 150], [334, 210]], 4);
      rect(g, '#a86840', 278, 134, 60, 36); rect(g, '#e0a468', 278, 134, 60, 1); rect(g, '#2c3848', 281, 137, 54, 30); rect(g, '#3c4c60', 281, 137, 54, 3);
      onto(g, () => { for (let i = 0; i < 8; i++) rect(g, '#445468', 283 + (i * 17) % 48, 142 + (i * 7) % 22, 6, 1); });
    });
    layer(c, g => { stroke(g, '#7c4830', [[390, 210], [390, 168]], 3); rect(g, '#7c4830', 383, 208, 15, 3); });
  }));
  close.push(A.live((c, f) => {
    if (line !== 0) return;
    digits(c, 286, 148, 1 + Math.min(4, Math.floor(now / 800)), '#f8f4e8');
    glow(c, 390, 160, 30, '#ffb850', 0.5); oval(c, INK, 390, 160, 8, 9); oval(c, '#e8a040', 390, 160, 6, 7); oval(c, '#fff0a0', 390, 160, 4, 5); flame(c, f, 390, 164, 0.22, 1); rect(c, '#f0c050', 384, 150, 12, 2); rect(c, '#f0c050', 384, 168, 12, 2); stroke(c, INK, curve([[385, 149], [390, 143], [395, 149]]), 1);
  }));
  const crew = cast(A, [['scholar', scholar, 'teach', 1, 250, 209, '#ffc890', -1], ['sailor', sailor, 'sit', -1, 356, 210, '#ffc890', 1], ['trader', trader, 'read', -1, 427, 209, '#ffc890', -1]]);
  const man = A.image(captainBig(A, [0, 0, 0], '#ffb880'), -12, 4); close.push(...crew.imgs, man);

  open.push(A.image(A.bake('c2_eve_bg', W, H, c => {
    wash(c, SKY.eve, 0, 126);
    stars(c, 9, 50, 44);
    const dusk = ['#6c3c74', '#d87078', '#ffc090'];
    cloud(c, 80, 40, 1.3, dusk, 3); cloud(c, 396, 56, 1.1, dusk, 13); cloud(c, 190, 92, 0.6, dusk, 6);
    c.globalAlpha = 0.28; oval(c, '#fff0b0', 250, 122, 52, 46); c.globalAlpha = 1; oval(c, '#ffd070', 250, 124, 32, 32); oval(c, '#fff4c0', 250, 124, 23, 23);
    wash(c, SEA.eve, 126, H);
    headland(c, [[-6, 100], [40, 92], [86, 104], [130, 112], [168, 127]], '#6c3c6c', '#f08c78', 4, 128);
    port(c, 70, 128, 0.82, PORT.eve); poly(c, '#b07078', curve([[-6, 127], [60, 127], [140, 130], [80, 133], [-6, 133]], true));
    const r = rnd(8); for (let i = 0; i < 200; i++) { const d = r(); rect(c, d < 0.5 ? '#e89880' : '#241848', r() * W, 135 + d * d * 132, 3 + d * 20, 1); }
    rect(c, '#fff0d0', 150, 126, W - 150, 1);
  })));
  open.push(A.live((c, f) => {
    if (line === 0) return;
    const tt = (now - since) / 1000;
    seaGlitter(c, f, 250, 20, ['#fff0c0', '#ffc478']);
    swell(c, f, 130, { seed: 5, n: 24, foam: '#ffc8b0', dark: '#201848' });
    dhow(c, 330 + tt * 3, 140, 0.36, f, 9, EVE); dhow(c, 176 + tt * 4, 152, 0.5, f, 4, EVE); dhow(c, 356 + tt * 6, 182, 0.86, f, 2, EVE); dhow(c, 96 + tt * 9, 206, 1.2, f, 0, EVE);
    swell(c, f, 204, { seed: 21, n: 9, depth: 56, foam: '#d8a0b0', dark: '#181040' });
    gulls(c, f, 5, 36);
  }));
  const view = v => { close.forEach(o => o.setVisible(v === 0)); open.forEach(o => o.setVisible(v === 1)); };
  view(0);
  return {
    tick(t, say) {
      now = t;
      const next = say.line > 0 ? 1 : 0;
      if (next !== line) { line = next; since = t; A.scene.cameras.main.fadeIn(600, 0, 0, 0); }
      view(line);
      if (!line) { crew.tick(t); man.setTexture(captainBig(A, talkFace(t, false, 1), '#ffb880')).setY(4 + Math.round(Math.sin(t / 900) * 1.5)); zoomTo(A, 1.08 - 0.08 * ease(t / 7000), 240, 170); }
      else zoomTo(A, 1.1 - 0.1 * ease((t - since) / 8000), 240, 150);
    }
  };
}

export default { monsoon, song, city, steppe, stormrift, breaks, sailOn };

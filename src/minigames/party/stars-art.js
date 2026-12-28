// Dadu by night (chapter 4): the sky, the far city, the roofs people run on, and
// the three constellations. The shape of every roof lives here too (PLATS, surf),
// so what looks like a curved roof is one: stars.js walks people along surf().
import { canvasTex, sh, mixc, rng, LINE } from '../../fight/paint.js';
import { makePerson } from '../../core/people.js';

export const WW = 640, WH = 350, STREET = 316;         // the world, and how high the awnings hang
// Everything to stand on. a, b: left and right end; y: its top; d: how far the eaves hang
// below the top. solid: no dropping through it.
export const PLATS = [
  { k: 'roof', a: -12, b: 132, y: 280, d: 12, pal: 'grey', solid: true }, { k: 'roof', a: 186, b: 302, y: 284, d: 12, pal: 'grey', solid: true },
  { k: 'roof', a: 354, b: 462, y: 283, d: 12, pal: 'grey', solid: true }, { k: 'roof', a: 510, b: 652, y: 279, d: 12, pal: 'grey', solid: true },
  { k: 'roof', a: 82, b: 198, y: 233, d: 13, pal: 'teal' }, { k: 'roof', a: 258, b: 384, y: 234, d: 14, pal: 'gold' }, { k: 'roof', a: 444, b: 562, y: 232, d: 13, pal: 'teal' },
  { k: 'deck', a: -4, b: 48, y: 233, d: 0 }, { k: 'deck', a: 594, b: 644, y: 235, d: 0 },
  { k: 'ger', a: 14, b: 108, y: 185, d: 12 }, { k: 'roof', a: 182, b: 262, y: 189, d: 9, pal: 'teal' }, { k: 'roof', a: 378, b: 456, y: 189, d: 9, pal: 'teal' }, { k: 'brick', a: 542, b: 628, y: 186, d: 0 },
  { k: 'roof', a: 70, b: 156, y: 139, d: 10, pal: 'grey' }, { k: 'roof', a: 268, b: 372, y: 139, d: 12, pal: 'gold' }, { k: 'brick', a: 484, b: 584, y: 141, d: 0 },
];
PLATS.forEach((p, i) => { p.i = i; });
export const HIGH = [13, 14, 15];                       // the three launching places, one under each constellation
export const AWN = [[132, 186], [302, 354], [462, 510]];
export const LAMPS = [[229, 240], [414, 240]];          // big lanterns to bounce on
// How high the surface of platform p is at x: a flat ridge, then a sweep down to tips that turn up.
export function surf(p, x) {
  if (!p.d) return p.y;
  const u = Math.min(1, Math.abs(x - (p.a + p.b) / 2) / ((p.b - p.a) / 2));
  if (p.k === 'ger') return p.y + p.d * Math.pow(u, 2.4);
  return u < 0.42 ? p.y : p.y + p.d * Math.sin((u - 0.42) / 0.58 * Math.PI * 0.7);
}

const PAL = {   // moonlit rim, light, middle, dark, deepest
  grey: ['#c4d4ff', '#7d8cc4', '#54609a', '#3b4478', '#282c58'],
  teal: ['#c8fff0', '#58b8b4', '#2f8890', '#23607a', '#1a3e5c'],
  gold: ['#fff6c0', '#f6b84a', '#d08a34', '#985a34', '#5e3440'],
};
const NIGHT = '#130d34';

// ---------- small painters ----------
const dots = (p, col, pts, w) => { for (let i = 0; i + 1 < pts.length; i++) { const [x, y] = pts[i], [u, v] = pts[i + 1], n = Math.max(1, Math.ceil(Math.hypot(u - x, v - y) / 1.2)); for (let k = 0; k <= n; k++) p.E(col, x + (u - x) * k / n, y + (v - y) * k / n, w, w); } };

// a far-off hall with one or more roofs, for the skyline
function hall(p, cx, base, w, tiers, c) {
  const { R, P } = p; let y = base;
  for (let t = 0; t < tiers; t++) {
    const k = 1 - t * 0.24, ww = w * k, hh = 9 * (0.75 + k * 0.4), rf = 8 * (0.8 + k * 0.4);
    R(c.wall, cx - ww * 0.4, y - hh, ww * 0.8, hh); R(sh(c.wall, 0.4), cx - ww * 0.4, y - hh, 1, hh);
    for (let x = -ww * 0.34; x < ww * 0.33; x += 5) R(Math.abs(x * 7 + t * 3) % 4 < 2.6 ? c.win : c.dim, cx + x, y - hh + 3, 2, hh - 4);
    y -= hh;
    P(c.roof, [[cx - ww * 0.3, y - rf], [cx + ww * 0.3, y - rf], [cx + ww * 0.42, y - 2], [cx + ww * 0.56, y - 2], [cx + ww * 0.5, y + 1], [cx - ww * 0.5, y + 1], [cx - ww * 0.56, y - 2], [cx - ww * 0.42, y - 2]]);
    R(c.rim, cx - ww * 0.3, y - rf, ww * 0.6, 1); R(c.rim, cx - ww * 0.56, y - 3, 3, 1); R(c.rim, cx + ww * 0.56 - 3, y - 3, 3, 1);
    y -= rf - 1;
  }
}

// ---------- the sky ----------
const MOON = [312, 152];
export const skyTex = S => canvasTex(S, 'star_sky', 480, 270, ({ R, E }) => {
  const c = ['#090a26', '#0f1136', '#171848', '#22215c', '#33296f', '#4d3683', '#774b93', '#a5659a', '#c9839c'];
  for (let y = 0; y < 270; y++) { const q = Math.min(7.99, y / 218 * 8), i = Math.floor(q); R(mixc(c[i], c[i + 1], Math.round((q - i) * 5) / 5), 0, y, 480, 1); }
  // the milky way: a soft diagonal river of light with a dark lane down its middle
  const r = rng(77);
  for (let i = 0; i < 330; i++) { const t = r(), o = (r() + r() + r() - 1.5) * 44, x = -30 + t * 560, y = 196 - t * 200 + o; E(i % 3 ? '#6a62c8' : '#a67ad0', x, y, 13 + r() * 18, 5 + r() * 7, 0.035); }
  for (let i = 0; i < 70; i++) { const t = r(), x = -20 + t * 540, y = 198 - t * 200 + (r() - 0.5) * 14; E('#0d0f34', x, y, 8 + r() * 13, 2 + r() * 3, 0.09); }
  for (let i = 0; i < 560; i++) { const t = r(), o = (r() + r() + r() - 1.5) * 50, x = -10 + t * 520, y = 192 - t * 200 + o; R(['#6f6cc0', '#9a92e0', '#d8ccff'][Math.floor(r() * 3)], x, y); }
  for (let i = 0; i < 260; i++) { const y = r() * r() * 200; R(['#5a60ac', '#8890dc', '#c8d0ff'][Math.floor(r() * 3)], r() * 480, y); }
  for (let i = 0; i < 26; i++) { const x = r() * 480, y = 6 + r() * 130; R('#ffffff', x, y); R('#8c98ec', x - 1, y); R('#8c98ec', x + 1, y); R('#8c98ec', x, y - 1); R('#8c98ec', x, y + 1); }
  // the moon, huge and low
  const [mx, my] = MOON;
  for (let i = 9; i > 0; i--) E('#ffe9c0', mx, my, 40 + i * 9, 40 + i * 8, 0.028);
  E('#fff0c8', mx, my, 41, 41); E('#fffbe8', mx - 5, my - 6, 33, 32); E('#ffffff', mx - 12, my - 13, 17, 15, 0.6);
  for (const [x, y, a, b] of [[10, -14, 9, 6], [18, 0, 8, 8], [2, 8, 11, 6], [-15, 14, 7, 5], [-20, -4, 4, 3], [15, 21, 7, 4], [-4, -25, 5, 3], [25, -14, 4, 5]]) { E('#e8cfae', mx + x, my + y, a, b, 0.7); E('#dbbda4', mx + x + 1, my + y + 1, a * 0.6, b * 0.6, 0.6); }
  for (const [x, y, w] of [[250, 176, 70], [352, 164, 58], [300, 187, 90], [90, 176, 76], [430, 184, 62], [18, 158, 44]]) { E('#8a5a9c', x, y + 1.5, w / 2, 3, 0.75); E('#d79cae', x - 4, y, w / 2.5, 1.7, 0.8); }
});

// ---------- the far city: two strips that slide slower than the roofs ----------
export const FAR = { w: 520, h: 130, y: 134 }, MID = { w: 560, h: 160, y: 142 };
export function farTex(S) {
  canvasTex(S, 'star_far', FAR.w, FAR.h, (p, W, H) => {
    const { R, P, E } = p, r = rng(5);
    for (let x = 0; x < W; x++) { const y = 38 + 9 * Math.sin(x / 41) + 5 * Math.sin(x / 17 + 1) + 2 * Math.sin(x / 6); R('#5a4488', x, y, 1, H); R('#8d66a4', x, y, 1, 1); }
    for (let x = 0; x < W; x++) { const y = 53 + 5 * Math.sin(x / 30 + 2) + 3 * Math.sin(x / 11); R('#463a7c', x, y, 1, H); R('#6c5496', x, y, 1, 1); }
    // the white tent camp in the palace park, left
    R('#3b4470', 0, 72, 168, H); for (let x = 0; x < 168; x++) { const y = 70 + 2 * Math.sin(x / 13); R('#3f5276', x, y, 1, H); R('#6f8a9e', x, y, 1, 1); }
    for (const [x, y, s] of [[34, 68, 0.8], [66, 66, 0.8], [98, 67, 0.8], [130, 68, 0.75], [18, 78, 1.15], [52, 76, 1.3], [88, 79, 1.2], [120, 78, 1.05], [150, 80, 1]]) {
      E('#20204e', x + 2, y + 1, 11 * s, 2.4 * s, 0.6); P('#a7a5d6', [[x - 9 * s, y], [x - 9 * s, y - 5 * s], [x + 9 * s, y - 5 * s], [x + 9 * s, y]]); P('#d9d6f6', [[x - 9 * s, y], [x - 9 * s, y - 5 * s], [x + 2 * s, y - 5 * s], [x + 2 * s, y]]);
      P('#f7f2ff', [[x - 10 * s, y - 5 * s], [x - 3 * s, y - 10 * s], [x + 3 * s, y - 10 * s], [x + 10 * s, y - 5 * s]]); P('#b9b4e0', [[x + 3 * s, y - 10 * s], [x + 10 * s, y - 5 * s], [x + 3 * s, y - 5 * s]]);
      R('#c0506a', x - 9 * s, y - 5 * s, 18 * s, 1); R('#ffb45a', x - 1.5 * s, y - 4 * s, 3 * s, 4 * s); R('#5a5088', x, y - 12 * s, 1, 2);
    }
    for (const [x, y] of [[72, 85], [110, 88]]) { E('#ff9a4a', x, y, 7, 4, 0.25); E('#ffd070', x, y, 2, 2); }
    // the palace: three gold halls on white terraces, behind the red wall
    const c = { wall: '#803a5c', win: '#ffd27a', dim: '#a8546a', roof: '#d09250', rim: '#ffe0a0' };
    for (let i = 0; i < 3; i++) R(['#8d86c0', '#aaa4d8', '#cbc6ee'][i], 236 + i * 9, 76 - i * 4, 176 - i * 18, 5);
    hall(p, 324, 66, 104, 3, c); hall(p, 236, 74, 48, 2, c); hall(p, 412, 74, 48, 2, c); hall(p, 470, 80, 40, 1, c); hall(p, 192, 78, 36, 1, c);
    R('#6c2c50', 168, 80, W, H); R('#93445f', 168, 80, W, 2); R('#e0a45a', 168, 78, W, 1); for (let x = 170; x < W; x += 5) R('#4d2146', x, 84, 1, 12);
    for (let i = 0; i < 34; i++) { const x = r() * W, y = 84 + r() * 7; E('#2a2a5c', x, y, 8 + r() * 6, 6); E('#3b4478', x - 2, y - 2, 5 + r() * 3, 3); }
    R('#2a2a5c', 0, 92, W, H);
  });
  canvasTex(S, 'star_mid', MID.w, MID.h, (p, W, H) => {
    const { R, E } = p, r = rng(9), c = i => ({ wall: ['#33285e', '#2b2456'][i], win: '#ffb45c', dim: '#4a3468', roof: ['#3a4684', '#2f3a74'][i], rim: ['#7f92d8', '#6478c0'][i] });
    for (let i = 0; i < 13; i++) hall(p, 14 + i * 44 + r() * 12, 60 + r() * 8, 44 + r() * 16, 1 + (r() < 0.35 ? 1 : 0), c(0)); R('#2d2660', 0, 62, W, H);
    // a tall thin pagoda on either side
    for (const x of [150, 455]) { for (let t = 0; t < 6; t++) { const w = 13 - t * 1.2, y = 62 - t * 9; R('#372b62', x - w * 0.55, y - 7, w * 1.1, 8); R('#ffb45c', x - 1, y - 5, 2, 4); R('#4a58a0', x - w, y - 8, w * 2, 2); R('#8fa2e4', x - w - 1, y - 9, 3, 1); R('#8fa2e4', x + w - 2, y - 9, 3, 1); R('#8fa2e4', x - w * 0.5, y - 9, w, 1); } R('#e8c070', x, 2, 1, 7); }
    for (let i = 0; i < 12; i++) hall(p, 30 + i * 47 + r() * 14, 88 + r() * 8, 52 + r() * 16, 1, c(1)); R('#231e4c', 0, 92, W, H);
    for (let i = 0; i < 60; i++) R(r() < 0.6 ? '#ffb45c' : '#e8704a', r() * W, 96 + r() * 40, 2, 2);
    for (let i = 0; i < 5; i++) { const x0 = 20 + i * 112, y0 = 52 + (i % 2) * 6; for (let k = 0; k <= 10; k++) { const y = y0 + Math.sin(k / 10 * Math.PI) * 9; R('#5a4a80', x0 + k * 8, y, 8, 1); if (k % 2) { E('#ff7a4a', x0 + k * 8, y + 3, 4, 4, 0.25); E('#ff9a5a', x0 + k * 8, y + 3, 2, 2.4); R('#ffe0a0', x0 + k * 8 - 1, y + 2, 1, 2); } } }
  });
}
// one picture of all of it, for the title card
export function cardTex(S) {
  skyTex(S); farTex(S);
  return canvasTex(S, 'star_card', 480, 270, p => { for (const [k, x, y] of [['star_sky', 0, 0], ['star_far', -20, FAR.y - 6], ['star_mid', -40, MID.y + 2]]) p.c.drawImage(S.textures.get(k).getSourceImage(), x, y); });
}

// ---------- the roofs ----------
function roof(p, q) {
  const { R, E } = p, C = PAL[q.pal], cx = (q.a + q.b) / 2, h = (q.b - q.a) / 2, eave = q.y + q.d + 7;
  const bot = x => { const u = Math.abs(x - cx) / h; return u > 0.83 ? surf(q, x) + 7 : eave; };
  for (let x = q.a; x < q.b; x++) {
    const s = Math.round(surf(q, x)), b = Math.round(bot(x)), u = (x - cx) / h;
    R(LINE, x, s - 1, 1, b - s + 3);
    for (let y = s; y < b; y++) {
      // ribs of round tiles run down the slope and lean outward
      const lean = u * (y - q.y) * 0.45, m = ((Math.round(x - lean) % 5) + 5) % 5, course = (y - q.y + (m > 2 ? 2 : 0)) % 5 === 4;
      let i = m === 0 ? 4 : m === 1 ? 1 : m === 2 ? 2 : 3; if (course) i = Math.min(4, i + 1); if (y > b - 3) i = m === 0 ? 4 : m < 3 ? 1 : 3;
      R(C[i], x, y);
    }
    R(C[0], x, s); if (Math.abs(u) > 0.42) R(C[1], x, s + 1);
    if (((x % 5) + 5) % 5 < 3) R(C[0], x, b - 1);
  }
  // the ridge, with a curled beast at each end, and little ones down the corners
  const rw = h * 0.42; R(LINE, cx - rw - 1, q.y + 3, rw * 2 + 2, 1); R(C[1], cx - rw, q.y + 1, rw * 2, 2); for (let x = cx - rw + 3; x < cx + rw - 2; x += 7) R(C[3], x, q.y + 1, 2, 2);
  for (const d of [-1, 1]) {
    const x = cx + d * rw; R(LINE, x - 3, q.y - 6, 6, 8); R(C[2], x - 2, q.y - 5, 4, 6); R(C[0], x - 2, q.y - 5, 4, 1); R(C[1], x - 2, q.y - 3, 2, 3); R(LINE, x + (d > 0 ? 2 : -5), q.y - 8, 3, 4); R(C[1], x + (d > 0 ? 2 : -4), q.y - 7, 2, 2);
    for (const k of [0.76, 0.87]) { const bx = cx + d * h * k, by = surf(q, bx); R(LINE, bx - 1, by - 4, 3, 4); R(C[1], bx, by - 3, 1, 3); }
  }
  return eave;
}
// a wall under a roof: painted beam, red posts, paper windows with lamps behind some of them
function wall(p, a, b, y0, y1, r, o = {}) {
  const { R, A } = p, step = o.step || 20, fl = o.floor || 30, base = o.base || '#4e2348', n = Math.max(1, Math.round((b - a) / step)), w = (b - a) / n;
  R(LINE, a - 1, y0, b - a + 2, y1 - y0); R(base, a, y0, b - a, y1 - y0);
  for (let y = y0, f = 0; y < y1; y += fl, f++) {
    R(LINE, a, y, b - a, 7); R('#24637a', a, y + 1, b - a, 4); for (let x = a + 2; x < b - 2; x += 6) { R('#f0b850', x, y + 2, 2, 2); R('#c8465a', x + 3, y + 2, 1, 2); } R('#58b8b4', a, y + 1, b - a, 1);
    for (let i = 0; i < n; i++) {
      const x = a + i * w + 4, ww = w - 5, on = r() < (o.lit ?? 0.55), top = y + 9, hh = Math.min(fl - 13, y1 - top);
      if (hh < 3) continue;
      R(LINE, x - 1, top - 1, ww + 2, hh + 2);
      for (let j = 0; j < hh; j++) R(on ? mixc('#ffdf94', '#e07a3e', j / (fl - 13)) : mixc('#3a3468', '#272450', j / (fl - 13)), x, top + j, ww, 1);
      const L = on ? '#8a3a34' : '#1c1a40'; for (let q = 3; q < ww; q += 4) R(L, x + q, top, 1, hh); for (let q = 3; q < hh; q += 5) R(L, x, top + q, ww, 1); if (on) A('#ffe8b0', 0.2, x - 2, top + hh, ww + 4, 2);
    }
    for (let i = 0; i <= n; i++) { const x = Math.min(b - 3, a + i * w); R(LINE, x - 1, y + 6, 5, fl - 6); R('#a83848', x, y + 6, 3, Math.min(fl - 6, y1 - y - 6)); R('#e0685a', x, y + 6, 1, Math.min(fl - 6, y1 - y - 6)); }
  }
  A(NIGHT, 0.45, a, y0, b - a, 3); A(NIGHT, 0.3, a, y0 + 3, b - a, 4);       // shade of the eaves
  for (let i = 0; i < 6; i++) A(NIGHT, 0.12, a - 1, y0 + (y1 - y0) * (0.3 + i * 0.12), b - a + 2, y1);
  A(NIGHT, 0.35, b - 5, y0, 6, y1 - y0);
}
function brick(p, a, b, y0, y1, r) {
  const { R, A } = p; R(LINE, a - 1, y0 - 1, b - a + 2, y1 - y0 + 1);
  for (let y = y0, j = 0; y < y1; y += 5, j++) for (let x = a - (j % 2) * 5; x < b; x += 10) { const x0 = Math.max(a, x), x1 = Math.min(b, x + 9); if (x1 > x0) { const c = ['#5d5a94', '#67639e', '#54508a', '#706aa6'][Math.floor(r() * 4)]; R(c, x0, y, x1 - x0, Math.min(4, y1 - y)); R(sh(c, 0.5), x0, y, x1 - x0, 1); } }
  R('#2c2858', a, y1 - 1, b - a, 1); R('#c4d4ff', a - 3, y0, b - a + 6, 2); R('#8f98d0', a - 3, y0 + 2, b - a + 6, 3); R(LINE, a - 4, y0 - 1, b - a + 8, 1); R(LINE, a - 4, y0 + 5, b - a + 8, 1); R(LINE, a - 4, y0, 1, 5); R(LINE, b + 3, y0, 1, 5);
  for (let x = a + 4; x < b - 4; x += 9) { R('#4a4684', x, y0 + 3, 5, 1); }
  for (let i = 0; i < 7; i++) A(NIGHT, 0.11, a - 1, y0 + (y1 - y0) * (0.2 + i * 0.11), b - a + 2, y1);
  A(NIGHT, 0.3, b - 10, y0 + 6, 11, y1 - y0);
}

export function landTex(S) {
  return canvasTex(S, 'star_land', WW, WH, p => {
    const { R, A, E, P } = p, r = rng(31), B = PLATS;
    // warm street light in the alleys, seen under the awnings
    for (let y = 236; y < WH; y++) A(mixc('#2a1c50', '#8a4058', (y - 236) / 114), Math.min(1, (y - 236) / 30), 0, y, WW, 1);
    for (const [a, b] of AWN) for (let i = 6; i > 0; i--) E('#ff9a4a', (a + b) / 2, 330, 8 + i * 6, 6 + i * 7, 0.07);
    // the three tall ones first: watch tower, palace hall, observatory
    const e13 = roofBase(B[13]), e14 = roofBase(B[14]);
    wall(p, 86, 140, e13, 300, r, { step: 18, floor: 26, lit: 0.45 }); wall(p, 286, 354, e14, 300, r, { step: 17, floor: 28, lit: 0.6, base: '#5a2444' });
    brick(p, 490, 578, B[15].y, 300, r); roof(p, B[13]); roof(p, B[14]);
    // arched door and a stair of light in the observatory
    for (const [x, y] of [[508, 166], [534, 166], [560, 166]]) { E(LINE, x, y, 7, 8); R(LINE, x - 7, y, 14, 14); E('#ffb45c', x, y, 5.5, 6.5); R('#ffb45c', x - 5, y, 11, 13); E('#ffe6a4', x, y + 1, 3, 4); R('#ffe6a4', x - 3, y + 2, 6, 11); R('#a8483c', x, y - 6, 1, 19); }
    // ---- the higher side buildings
    wall(p, 192, 252, roofBase(B[10]), 300, r, { step: 15, floor: 26, lit: 0.4 }); roof(p, B[10]); wall(p, 388, 446, roofBase(B[11]), 300, r, { step: 15, floor: 26, lit: 0.4 }); roof(p, B[11]);
    brick(p, 548, 622, B[12].y, 300, r); for (const x of [566, 588]) { E(LINE, x, 208, 6, 7); R(LINE, x - 6, 208, 12, 12); E('#ffb45c', x, 208, 4.5, 5.5); R('#ffb45c', x - 4, 208, 9, 11); }
    R(LINE, 607, 156, 5, 30); R('#d08a34', 608, 157, 3, 29); R('#fff0b0', 608, 157, 1, 29); R(LINE, 600, 154, 19, 4); R('#f6b84a', 601, 155, 17, 2);      // the gnomon: a pole that measures shadows
    // the white felt tent on its wooden stage
    R(LINE, 18, 222, 86, 5); for (const x of [22, 46, 74, 96]) { R(LINE, x - 1, 224, 6, 76); R('#5a3450', x, 224, 4, 76); R('#8d5560', x, 224, 1, 76); } dots(p, '#4a2a48', [[24, 298], [48, 228]], 1.4); dots(p, '#4a2a48', [[76, 298], [98, 228]], 1.4);
    R('#a8646a', 18, 222, 86, 1); R('#74445c', 18, 223, 86, 3);
    const g = B[9]; for (let x = g.a; x < g.b; x++) { const s = Math.round(surf(g, x)), u = (x - 61) / 47; R(LINE, x, s - 1, 1, 14); R(u < -0.3 ? '#ffffff' : u < 0.35 ? '#e8e6ff' : '#b7b6e6', x, s, 1, 12); R('#ffffff', x, s); if (((x - 1) % 13) === 0) R('#9e9cd4', x, s + 1, 1, 11); }
    for (let x = 18; x < 104; x++) { const u = (x - 61) / 43; R(LINE, x, 199, 1, 25); R(u < -0.5 ? '#dcdaf8' : u < 0.45 ? '#c6c4ee' : '#8f8dc8', x, 200, 1, 23); } R('#c8465a', 18, 200, 86, 4); for (let x = 20; x < 102; x += 6) { R('#ffd75e', x, 201, 3, 1); R('#ffd75e', x + 1, 202, 1, 1); } R('#c8465a', 18, 219, 86, 2);
    R(LINE, 51, 203, 20, 21); R('#d86a3a', 52, 204, 18, 20); R('#ffb45c', 54, 206, 6, 17); R('#ffb45c', 62, 206, 6, 17); R('#fff0b0', 55, 207, 3, 14); R('#fff0b0', 63, 207, 3, 14);
    // ---- the middle row
    wall(p, 92, 188, roofBase(B[4]), 306, r, { step: 19, lit: 0.6 }); roof(p, B[4]); wall(p, 270, 372, roofBase(B[5]), 306, r, { step: 20, lit: 0.75, base: '#62263e' }); roof(p, B[5]); wall(p, 454, 552, roofBase(B[6]), 306, r, { step: 19, lit: 0.6 }); roof(p, B[6]);
    for (const [a, b, y] of [[-4, 48, 233], [594, 644, 235]]) { wall(p, a, b - 4, y + 6, 300, r, { step: 16, lit: 0.6 }); R(LINE, a, y - 1, b - a, 8); R('#c08070', a, y, b - a, 1); R('#8d5560', a, y + 1, b - a, 3); R('#5a3450', a, y + 4, b - a, 2); }
    // ---- the front row
    for (const [i, a, b] of [[0, -12, 120], [1, 198, 290], [2, 366, 450], [3, 522, 652]]) { wall(p, a, b, roofBase(B[i]), WH, r, { step: 22, floor: 34, lit: 0.85, base: '#3c1f48' }); roof(p, B[i]); }
    A(NIGHT, 0.25, 0, 326, WW, 24);
  });
}
const roofBase = q => q.y + q.d + 7;

// ---------- the constellations: 96 x 60 each, drawn in light ----------
export const FIG_W = 100, FIG_H = 62;
const FIG = [['#4f8cff', '#9ed0ff', '#f0f8ff'], ['#ff8a4a', '#ffd06a', '#fff6cc'], ['#1fb88c', '#7df0c0', '#efffee']];
export const FIG_COL = [0x9ed0ff, 0xffc45a, 0x7df0c0];
// The stars of each figure, in the order they light up, and which of them are joined.
export const NODES = [
  { at: [[91, 17], [74, 8], [60, 24], [30, 25], [8, 17], [22, 55], [80, 48]], join: [[0, 1], [1, 2], [2, 3], [3, 4], [3, 5], [2, 6]] },
  { at: [[90, 16], [74, 20], [62, 36], [48, 42], [36, 27], [22, 22], [7, 38]], join: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6]] },
  { at: [[50, 5], [72, 19], [75, 43], [50, 57], [25, 43], [28, 19], [50, 34]], join: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 0], [6, 1], [6, 4]] },
];
const GAL = [   // four moments of a gallop: [knee, hoof] for near hind, far hind, near fore, far fore
  [[25, 41, 22, 54], [20, 42, 12, 53], [74, 37, 80, 48], [77, 32, 88, 41]], [[33, 42, 34, 55], [28, 42, 24, 54], [70, 40, 75, 51], [73, 38, 83, 46]],
  [[38, 42, 46, 50], [34, 43, 40, 53], [63, 42, 56, 50], [66, 42, 61, 53]], [[29, 42, 24, 52], [34, 41, 35, 54], [68, 40, 66, 52], [72, 36, 80, 42]]];
function horse(p, C, f) {
  const { E, P } = p, lift = [0, 1, 3, 1][f], g = GAL[f], y = v => v - lift;
  for (const i of [1, 3]) { const [a, b, c, d] = g[i]; dots(p, C[0], [[i < 2 ? 32 : 64, y(32)], [a, y(b)], [c, y(d)]], 1.9); }
  P(C[0], [[24, y(22)], [14, y(14 + f)], [3, y(13 + f * 2)], [8, y(19 + f)], [2, y(23 + f)], [14, y(25)], [22, y(29)]]);
  E(C[1], 33, y(28), 12, 9.5); E(C[1], 48, y(29), 17, 8.4); E(C[1], 62, y(27), 9.5, 9.6); P(C[1], [[56, y(20)], [70, y(6)], [79, y(12)], [70, y(30)]]);
  P(C[1], [[69, y(7)], [73, y(1)], [76, y(6)], [82, y(8)], [93, y(16)], [91, y(21)], [84, y(20)], [75, y(16)]]); E(C[2], 81, y(11), 1.3, 1.3); E(C[2], 44, y(24), 16, 3, 0.55); E(C[2], 72, y(9), 4, 2, 0.6);
  P(C[0], [[70, y(4)], [62, y(7 + f % 2)], [56, y(14)], [51, y(17 + f % 2)], [55, y(22)], [66, y(13)]]); P(C[2], [[68, y(6)], [60, y(10)], [57, y(16)], [66, y(11)]], 0.5);
  for (const i of [0, 2]) { const [a, b, c, d] = g[i]; dots(p, C[1], [[i < 2 ? 30 : 63, y(33)], [a, y(b)]], 2.8); dots(p, C[1], [[a, y(b)], [c, y(d)]], 1.7); E(C[2], c, y(d), 2, 1.6); }
}
function dragon(p, C, f) {
  const { E, P } = p, w = f / 4 * 6.28, at = t => [7 + t * 74, 30 - Math.sin(t * 7.2 + 2.3 + w * 0) * 10 + Math.sin(t * 7.2 + w) * 2.6 - t * 4], pts = []; for (let i = 0; i <= 60; i++) pts.push(at(i / 60));
  for (const t of [0.3, 0.44, 0.66, 0.8]) { const [x, y] = at(t); dots(p, C[0], [[x, y], [x - 5, y + 9], [x + 2 + Math.sin(w + t * 9) * 2, y + 13]], 1.6); }
  pts.forEach(([x, y], i) => { if (i % 4 === 0 && i > 3) P(C[0], [[x - 3, y - 3], [x - 2, y - 9 - (i > 30 ? 2 : 0)], [x + 3, y - 3]]); });
  pts.forEach(([x, y], i) => E(C[1], x, y, 1.4 + i / 60 * 4.6, 1.4 + i / 60 * 4.4)); pts.forEach(([x, y], i) => { if (i % 3 === 0) E(C[2], x, y - 1.5 - i / 60, 1.3, 1, 0.7); if (i % 3 === 1 && i > 8) E(C[0], x, y + 2 + i / 40, 1.2, 1, 0.7); });
  const [hx, hy] = at(1), y = hy - 5; P(C[0], [[hx - 6, y - 5], [hx - 13, y - 9], [hx - 7, y + 1], [hx - 14, y + 5], [hx - 4, y + 8]]);
  E(C[1], hx + 2, y + 1, 7.5, 6.4); P(C[1], [[hx + 4, y - 3], [hx + 16, y - 1], [hx + 17, y + 3], [hx + 6, y + 4]]); P(C[1], [[hx + 2, y + 5], [hx + 13, y + 7], [hx + 12, y + 9], [hx, y + 8]]); P(C[2], [[hx - 1, y - 4], [hx - 6, y - 14], [hx - 3, y - 14], [hx + 3, y - 5]]); P(C[2], [[hx + 3, y - 5], [hx + 1, y - 13], [hx + 4, y - 12], [hx + 6, y - 4]]);
  E('#201038', hx + 5, y - 0.5, 1.5, 1.5); E(C[2], hx + 15, y - 1, 1.5, 1.2); dots(p, C[2], [[hx + 14, y + 3], [hx + 17, y + 9 + Math.sin(w) * 2], [hx + 13, y + 14]], 0.7); P(C[0], [[7, at(0)[1]], [0, at(0)[1] - 6], [3, at(0)[1]], [0, at(0)[1] + 6]]);
}
function astrolabe(p, C, f) {
  const { E, c } = p, hole = (x, y, a) => { c.globalCompositeOperation = 'destination-out'; E('#000', x, y, a, a); c.globalCompositeOperation = 'source-over'; }, w = f / 4 * Math.PI / 3, at = (a, d) => [50 + Math.cos(a) * d, 33 + Math.sin(a) * d];
  E(C[1], 50, 4, 4, 4); hole(50, 4, 2); E(C[1], 50, 33, 27, 27); hole(50, 33, 22.5); E(C[0], 50, 33, 22.5, 22.5, 0.4);
  for (let i = 0; i < 24; i++) { const a = i / 24 * 6.283; dots(p, C[0], [at(a, 23.5), at(a, 25.8)], 0.8); }
  const ring = (x, y, d, t, col, a = 1) => { for (let i = 0; i < 90; i++) { const q = i / 90 * 6.283; E(col, x + Math.cos(q) * d, y + Math.sin(q) * d, t, t, a); } };
  ring(50, 33, 15, 0.7, C[0]); ring(...at(w * 3 - 1.2, 7), 11, 1.1, C[2], 0.9);
  for (let i = 0; i < 6; i++) { const a = w + i * 1.047, [x, y] = at(a, 18), [u, v] = at(a + 0.3, 13); dots(p, C[1], [[u, v], [x, y]], 1.2); E(C[2], x, y, 1.7, 1.7); }
  dots(p, C[2], [at(-0.75 + w * 1.5, 24), at(-0.75 + w * 1.5 + Math.PI, 24)], 1.4); E(C[1], 50, 33, 3.4, 3.4); E('#103038', 50, 33, 1.4, 1.4);
}
export function figTex(S, i, f) { return canvasTex(S, `star_fig_${i}_${f}`, FIG_W, FIG_H, p => [horse, dragon, astrolabe][i](p, FIG[i], f)); }
// the lines between the stars of a figure
export const lineTex = (S, i) => canvasTex(S, 'star_lines_' + i, FIG_W, FIG_H, p => { const N = NODES[i]; for (const [a, b] of N.join) { const [x, y] = N.at[a], [u, v] = N.at[b], n = Math.ceil(Math.hypot(u - x, v - y)); for (let k = 4; k < n - 3; k++) if (k % 4 < 3) p.R(FIG[i][1], x + (u - x) * k / n, y + (v - y) * k / n); } });

// ---------- things that move ----------
export function propTex(S) {
  const star = (key, a) => canvasTex(S, key, 19, 19, p => { const pt = (R1, R2) => Array.from({ length: 10 }, (_, i) => { const q = -Math.PI / 2 + i * Math.PI / 5, d = i % 2 ? R2 : R1; return [9.5 + Math.cos(q) * d, 10 + Math.sin(q) * d]; }); p.P(LINE, pt(9.8, 5)); p.P(a[0], pt(8.2, 4)); p.P(a[1], pt(6.6, 3.2)); p.E(a[2], 8.5, 8.6, 2.6, 2.4); p.R('#ffffff', 7, 6, 2, 2); });
  star('star_s0', ['#5aa8f0', '#c4ecff', '#ffffff']); star('star_s1', ['#f0882a', '#ffd75e', '#fff8d0']);
  const glow = (key, w, h, col, k) => canvasTex(S, key, w, h, p => { for (let i = 18; i > 0; i--) p.E(col, w / 2, h / 2, w / 2 * i / 18, h / 2 * i / 18, k * (1.25 - i / 18)); });
  glow('star_glow', 54, 54, '#9ed0ff', 0.042); glow('star_glow1', 62, 62, '#ffcf6a', 0.05); glow('star_lamp', 70, 60, '#ff9a4a', 0.042); glow('star_aim', 128, 84, '#ffffff', 0.026);
  canvasTex(S, 'star_tail', 9, 56, p => { for (let y = 0; y < 56; y++) p.E('#d8f0ff', 4.5, y, 0.6 + y / 56 * 3.2, 1, y / 56 * 0.5); });
  canvasTex(S, 'star_node', 9, 9, p => { p.P('#ffffff', [[4.5, 0], [5.7, 3.3], [9, 4.5], [5.7, 5.7], [4.5, 9], [3.3, 5.7], [0, 4.5], [3.3, 3.3]]); p.E('#ffffff', 4.5, 4.5, 2.4, 2.4); });
  canvasTex(S, 'star_dim', 5, 5, p => { p.E('#aab4f0', 2.5, 2.5, 1.6, 1.6); });
  // lanterns: small ones on strings, big ones to jump on
  const lamp = (key, w, h, on) => canvasTex(S, key, w + 2, h + 14, p => {
    const { E, R } = p, x = w / 2 + 1, y = h / 2 + 5; R(LINE, x - 1, 0, 1, 6); E(LINE, x, y, w / 2 + 1, h / 2 + 1); E('#c02c3c', x, y, w / 2, h / 2); E('#ff6a3a', x - w * 0.05, y, w * 0.38, h * 0.46); E(on ? '#fff0b0' : '#ffb45a', x - w * 0.08, y, w * 0.22, h * 0.36);
    for (const k of [-0.32, 0, 0.32]) for (let j = -h / 2 + 1; j < h / 2; j++) R('#a02438', x + k * w * Math.sqrt(1 - (j / (h / 2)) ** 2), y + j, 1, 1);
    R(LINE, x - w * 0.28, 3, w * 0.56, 4); R('#ffd75e', x - w * 0.24, 4, w * 0.48, 2); R(LINE, x - w * 0.28, 3 + h, w * 0.56, 4); R('#ffd75e', x - w * 0.24, 4 + h, w * 0.48, 2); R('#ffd75e', x - 1, 7 + h, 2, 6); R('#c02c3c', x, 9 + h, 1, 4);
  });
  lamp('star_lamp_s', 11, 11); lamp('star_lamp_b0', 32, 24); lamp('star_lamp_b1', 32, 24, true);
  canvasTex(S, 'star_awn0', 58, 22, p => awning(p, 58, ['#d8405a', '#fff0d0', '#8a2450'])); canvasTex(S, 'star_awn1', 58, 22, p => awning(p, 58, ['#2f9a9a', '#fff0d0', '#1a5470'])); canvasTex(S, 'star_awn2', 58, 22, p => awning(p, 58, ['#e09a34', '#fff0d0', '#8a4a3c']));
  // the bronze armillary sphere: rings inside rings, turning
  for (let f = 0; f < 6; f++) canvasTex(S, 'star_arm_' + f, 50, 56, p => {
    const { R, E, P } = p, ring = (a, b, tilt, col, t, half) => { for (let i = 0; i < 120; i++) { const q = i / 120 * 6.283; if (half && Math.sin(q) * half < 0) continue; const u = Math.cos(q) * a, v = Math.sin(q) * b, x = 25 + u * Math.cos(tilt) - v * Math.sin(tilt), y = 22 + u * Math.sin(tilt) + v * Math.cos(tilt); E(col, x, y, t, t); } };
    P(LINE, [[17, 40], [33, 40], [38, 52], [44, 52], [44, 56], [6, 56], [6, 52], [12, 52]]); P('#8a5430', [[18, 41], [32, 41], [37, 53], [43, 53], [43, 55], [7, 55], [7, 53], [13, 53]]); R('#f6b84a', 18, 41, 14, 1); R('#c87a34', 14, 50, 22, 2); R('#ffe39a', 8, 53, 34, 1); R(LINE, 23, 38, 5, 12); R('#d08a34', 24, 38, 3, 12);
    dots(p, LINE, [[5, 30], [12, 52]], 2.4); dots(p, LINE, [[45, 30], [38, 52]], 2.4); dots(p, '#c87a34', [[5, 30], [12, 52]], 1.3); dots(p, '#a8623a', [[45, 30], [38, 52]], 1.3);
    const w = f / 6 * Math.PI, sp = Math.cos(w) * 16;
    ring(20.5, 20.5, 0, LINE, 2.2); ring(Math.abs(sp) + 0.5, 17, 0.4, '#985a34', 1); ring(18, 5.5, -0.4, '#a8623a', 1.1, -1); ring(20.5, 20.5, 0, '#d08a34', 1.4); ring(20.8, 20.8, 0, '#ffe39a', 0.6, -1); E('#6fb8e8', 25, 22, 3.2, 3.2); E('#e0f8ff', 24, 21, 1.4, 1.4); ring(18, 5.5, -0.4, '#ffd75e', 1.2, 1); dots(p, '#fff0b0', [[25 - Math.cos(w) * 15, 22 + Math.sin(w) * 9], [25 + Math.cos(w) * 15, 22 - Math.sin(w) * 9]], 0.7);
  });
  // banners
  for (let f = 0; f < 4; f++) canvasTex(S, 'star_flag_' + f, 30, 44, p => { const { R } = p; R(LINE, 1, 0, 4, 44); R('#f6b84a', 2, 1, 2, 43); R('#fff0b0', 2, 1, 1, 43); for (let x = 0; x < 23; x++) { const y = 4 + Math.sin(x / 4 - f * 1.57) * x * 0.09, h = 17 - x * 0.28; R(LINE, 5 + x, y - 1, 1, h + 2); R(Math.sin(x / 4 - f * 1.57) > 0.2 ? '#7db4ff' : '#4a78d8', 5 + x, y, 1, h); if (x > 5 && x < 14) R('#ffffff', 5 + x, y + 5 + Math.abs(x - 9.5) * 0.4, 1, 4 - Math.abs(x - 9.5) * 0.6); } });
  // the fire dragon of the festival: a paper head, lantern rings, a burning tail
  for (let f = 0; f < 2; f++) canvasTex(S, 'star_drag_h' + f, 58, 52, p => {
    const { E, P, R } = p, j = f * 3;
    P('#ff7a2a', [[24, 10], [4, 0], [12, 14], [0, 18], [11, 24], [0, 32], [12, 34], [6, 46], [26, 38]]); P('#ffd75e', [[24, 13], [10, 6], [16, 17], [6, 20], [16, 26], [7, 32], [17, 33], [13, 41], [26, 35]]);
    // the open mouth: a glowing throat between two jaws
    P(LINE, [[22, 24], [44, 32 + j], [51, 35 + j], [48, 42 + j], [24, 42]]); P('#d8303c', [[23, 27], [43, 34 + j], [49, 36 + j], [47, 40 + j], [25, 40]]); P('#ffd75e', [[26, 38], [45, 38 + j], [46, 40 + j], [27, 40]]); P('#ffb03a', [[28, 26], [48, 25], [44, 33 + j], [30, 32]]); P('#fff0a0', [[30, 27], [42, 26], [38, 30 + j], [31, 30]]);
    E(LINE, 25, 23, 14.5, 13.6); P(LINE, [[26, 10], [40, 13], [52, 11], [57, 17], [55, 25], [46, 28], [26, 29]]);
    E('#d8303c', 25, 23, 13, 12.2); P('#d8303c', [[27, 12], [40, 15], [51, 13], [55, 18], [53, 24], [45, 26], [27, 27]]); E('#ff6a4a', 23, 17, 8, 5); P('#ff8a5a', [[32, 14], [40, 16], [50, 14], [53, 17], [40, 19], [32, 18]]); P('#ffd75e', [[30, 23], [52, 22], [52, 24], [45, 26], [30, 26]]);
    for (const x of [35, 41, 47]) P('#ffffff', [[x, 25], [x + 4, 25], [x + 2, 30]]); for (const x of [38, 44]) P('#ffffff', [[x, 35 + j], [x + 3, 35 + j], [x + 1.5, 31 + j]]);
    E(LINE, 32, 15, 5.4, 5.4); E('#ffffff', 32, 15, 4.2, 4.2); E('#201038', 33.5, 15.5, 2, 2.3); R('#ffffff', 33, 14, 1, 1); P('#ffd75e', [[26, 10], [38, 9], [39, 12], [27, 13]]); E(LINE, 52, 16, 1.6, 1.4);
    for (const x of [18, 26]) { P(LINE, [[x - 3, 13], [x - 13, 1], [x - 5, 0], [x + 5, 11]]); P('#ffe39a', [[x - 1, 12], [x - 9, 2], [x - 6, 1], [x + 3, 11]]); }
    dots(p, '#ffe39a', [[52, 20], [56, 28], [53, 34 + j]], 0.7); P('#ffd75e', [[28, 41], [34, 41], [29, 49 - j]]); E('#c02c3c', 21, 29, 3, 2.4);
  });
  canvasTex(S, 'star_drag_b', 26, 32, p => { const { E, P, R } = p; P(LINE, [[6, 9], [13, 0], [20, 9]]); P('#ffd75e', [[8, 9], [13, 2], [18, 9]]); E(LINE, 13, 18, 13, 12); E('#d8303c', 13, 18, 11.8, 10.8); E('#ff7a3a', 12, 16, 8.6, 7.6); E('#ffe39a', 11, 15, 4.6, 4.2); for (const [x, y] of [[4, 18], [9, 23], [16, 24], [21, 19], [19, 12]]) { R('#a02040', x, y, 3, 1); R('#a02040', x + 1, y + 1, 1, 1); } R('#ffd75e', 7, 27, 12, 2); });
  canvasTex(S, 'star_drag_t', 34, 24, p => { const { P } = p; P('#ff7a2a', [[34, 6], [14, 0], [20, 8], [0, 10], [18, 14], [8, 23], [34, 18]]); P('#ffd75e', [[34, 9], [20, 5], [24, 10], [10, 11], [24, 14], [18, 19], [34, 15]]); });
  canvasTex(S, 'star_lane', 32, 36, p => { p.A('#ff4a3a', 0.34, 0, 0, 32, 36); p.A('#ffb45a', 0.75, 0, 0, 32, 1); p.A('#ffb45a', 0.75, 0, 35, 32, 1); p.P('#ffd75e', [[8, 10], [14, 10], [22, 18], [14, 26], [8, 26], [16, 18]], 0.9); });
  // a cat, asleep and awake
  for (let f = 0; f < 2; f++) canvasTex(S, 'star_cat_' + f, 22, 16, p => { const { E, P, R } = p; dots(p, '#2a2348', [[4, 13], [1, 9 - f * 2], [3, 5 - f * 3]], 1.2); E('#2a2348', 10, 12, 7, 4); E('#2a2348', 16, 8 + (f ? 0 : 3), 4, 3.6); P('#2a2348', [[13, 6 + (f ? 0 : 3)], [13, 1 + (f ? 0 : 3)], [16, 5 + (f ? 0 : 3)]]); P('#2a2348', [[16, 5 + (f ? 0 : 3)], [19, 1 + (f ? 0 : 3)], [20, 7 + (f ? 0 : 3)]]); E('#5a5290', 9, 9.5, 5, 1); if (f) { R('#ffe06a', 15, 7); R('#ffe06a', 18, 7); } });
  // people who live here
  makePerson(S, 'star_p0', { skin: 'tan', robe: '#2f8a6a', sash: '#ffd75e', hat: 'turban', hatCol: '#fff4dc', beard: '#2a1c28' });
  makePerson(S, 'star_p1', { skin: 'fair', robe: '#c8465a', sash: '#ffd75e', hair: '#1c1428', hat: 'none', tresses: '#1c1428' });
  makePerson(S, 'star_p2', { skin: 'tan', tunic: '#4a78d8', hat: 'band', hatCol: '#ffd75e', legs: '#4a3048', beard: '#1c1428' });
  makePerson(S, 'star_p3', { skin: 'fair', tunic: '#e09a34', kid: true, hair: '#1c1428', legs: '#4a3048' });
}
function awning(p, w, C) {
  const { R } = p; for (let x = 0; x < w; x++) { const s = Math.sin(x / (w - 1) * Math.PI), y = 2 + s * 6, c = Math.floor(x / 7) % 2 ? C[1] : C[0], e = x % 7 === 0 || x % 7 === 6 ? 2 : 4; R(LINE, x, y - 1, 1, 14); R(c, x, y, 1, 8); R(mixc(c, '#ffffff', 0.45), x, y, 1, 1); R(mixc(c, C[2], 0.55), x, y + 6, 1, 1); R(mixc(c, C[2], 0.3), x, y + 7, 1, e); R(LINE, x, y + 7 + e, 1, 1); }
}

// STAMP: a person hands you a paper across a desk. The open book shows the truth.
// RIGHT stamps the paper, LEFT waves it away. Nothing else to learn.
//
// The spec (quick/chN.js) gives:
//   items   [{ book, good, bad, why, pic }]   book: the fact on the open page (under 13 words). good: a paper that agrees
//           with it. bad: a paper that gets it wrong. why: one line shown after. The game picks good or bad by itself,
//           two or three good ones in every four. pic(p): a 72x58 ink drawing for the left page.
//   scene   { key,               a short name for the textures of this place
//             lamp(p, part, f, { sh }),   your own lamp, 40x72, its light at (20,27); f is 0 or 1 for the flicker. Leave out for the oil lamp
//             back(p),           paints the room, 480x270 (seen above y 140, the far edge of the desk)
//             people: [..4+],    see bust() below: skin, hair, robe, trim, hat, beard, brow
//             reward: {robe, trim, hat, badge},   what the passed people wear at the end (leave out: their own clothes)
//             desk, cover, sleeve, cuff, seal, ink   colors, all optional
//             word: 'PASS' (5 letters or fewer), yes: 'Stamp it', no: 'Send it back',
//             and, all optional, to make the place its own (each painter below gets (p, part, { sh, rng, o })):
//             light: { x, y, back, desk }   where the light comes from; back and desk: steps [[radius, r, g, b], ..., [999, r, g, b]]
//             lamp: false for no lamp       lampAt: { x, y } if the lamp is not at light
//             deskArt  480x130, top at row 0, front edge from row 95    page  198x86: left picture 72x58 at (11, 9), words 78x65 around (145, 39)
//             turn: 'slide'   a new sheet is slid in, instead of turning a page         paper  166x82, also gets folded: true = seen before you may read it
//             sealArt  58x44, foot on the last row, middle 29     padArt  74x22        armArt  220x190, wrist near (10, 25)       gift  60x20, handed out at the end }
//             calm: true   a quiet nod instead of a big grin, and only a small smile at the end, for serious subjects
//             A person may also have drop: pixels lower behind the desk (shorter, or a child)
import { W, H } from '../../config.js';
import { sfx } from '../../core/sfx.js';
import { shuffle, clamp } from '../../core/util.js';
import { canvasTex, painter, sh, rng, num } from '../../fight/paint.js';

const LINE = '#150c18', DESK = 140;            // DESK: the row where the desk begins
const PAPER = { x: 218, y: 151, w: 166, h: 82 }, BOOK = { x: 12, y: 151 }, PAD = { x: 428, y: 222 };
const LAMP = { x: 40, y: 104 };                // the flame: all light comes from here
const PERSON_X = 301;

// ---------- painting helpers ----------
// One solid part: paint(q, cut). After cut() paint only lands on what is already there, so shading never leaves the shape.
export function part(p, w, h, paint, line = LINE) {
  const o = document.createElement('canvas'); o.width = w; o.height = h;
  const c = o.getContext('2d'), q = painter(c);
  paint(q, () => { c.globalCompositeOperation = 'source-atop'; });
  c.globalCompositeOperation = 'source-over';
  if (line) {
    const d = c.getImageData(0, 0, w, h).data, on = (x, y) => x >= 0 && y >= 0 && x < w && y < h && d[(y * w + x) * 4 + 3] > 0;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (!on(x, y) && (on(x - 1, y) || on(x + 1, y) || on(x, y - 1) || on(x, y + 1))) q.R(line, x, y);
  }
  p.c.drawImage(o, 0, 0);
}
// Lamp light in hard steps over a finished painting: near is warm, far is dim and blue.
function lamplight(c, w, h, y0, steps, at = LAMP) {
  const im = c.getImageData(0, 0, w, h), d = im.data;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = (y * w + x) * 4; if (!d[i + 3]) continue;
    const r = Math.hypot(x - at.x, (y + y0 - at.y) * 1.25), s = steps.find(t => r < t[0]) || steps[steps.length - 1];
    d[i] = Math.min(255, d[i] * s[1]); d[i + 1] = Math.min(255, d[i + 1] * s[2]); d[i + 2] = Math.min(255, d[i + 2] * s[3]);
  }
  c.putImageData(im, 0, 0);
}

// ---------- people: a bust behind the desk, light from the left ----------
const HX = 44;                                 // middle of the head picture (88 x 56, chin on row 50)
function bodyPaint(p, o, salute) {
  if (typeof o.body === 'function') return void o.body(p, part, { sh, o, low: salute });      // a chapter's own clothes, painted in its scene file (96x66; low: the second pose)
  const { skin, robe, trim } = o, d1 = sh(robe, -0.9), d2 = sh(robe, -1.7), l1 = sh(robe, 0.55), t2 = sh(trim, -1);
  part(p, 96, 66, ({ R, P }, cut) => {          // chest, neck, crossed collar
    P(robe, [[37, 8], [59, 8], [74, 13], [85, 21], [89, 40], [90, 66], [6, 66], [7, 40], [11, 21], [22, 13]]); cut();
    P(l1, [[37, 8], [22, 13], [11, 21], [9, 30], [16, 22], [30, 15], [40, 12]]);
    P(d1, [[60, 9], [90, 20], [90, 66], [62, 66], [66, 40]]);
    R(sh(skin, -0.6), 40, 0, 16, 16); R(sh(skin, -1.4), 48, 0, 8, 16);
    P('#d9d0c0', [[37, 5], [41, 5], [49, 24], [56, 5], [60, 6], [50, 34], [46, 34]]); P('#a49aa0', [[56, 5], [60, 6], [50, 34], [48, 28]]);
    P('#a49aa0', [[41, 16], [56, 16], [49, 32]]); P(sh(skin, -1.4), [[43, 14], [55, 14], [49, 25]]);
    P('#d9d0c0', [[37, 5], [41, 5], [50, 26], [50, 34], [46, 34]]);
    P(trim, [[33, 6], [38, 6], [52, 36], [46, 40]]);                      // the lapel underneath
    P(t2, [[59, 6], [64, 8], [44, 66], [34, 66], [47, 34]]); P(trim, [[59, 6], [62, 7], [43, 58], [38, 62], [48, 34]]);
  });
  const arm = flip => {
    const m = pts => flip ? pts.map(([x, y]) => [96 - x, y]) : pts;
    part(p, 96, 66, ({ P, R }, cut) => {
      const base = flip ? d1 : robe, dark = flip ? d2 : d1;
      if (salute) {                               // sleeves joined and lifted: the polite bow
        P(base, m([[11, 24], [22, 20], [34, 26], [48, 22], [48, 44], [40, 48], [36, 60], [30, 66], [2, 66], [3, 44]])); cut();
        P(dark, m([[26, 34], [48, 40], [48, 46], [36, 62], [30, 66], [20, 66], [28, 48]]));
        P(dark, m([[14, 40], [24, 50], [22, 53], [12, 44]]));
        if (!flip) P(l1, [[11, 24], [22, 20], [34, 26], [46, 23], [46, 25], [34, 29], [22, 23], [10, 30], [5, 44], [3, 44]]);
        P(flip ? t2 : trim, m([[43, 20], [48, 20], [48, 48], [43, 48]]));
      } else {                                    // hands tucked into the sleeves
        P(base, m([[11, 22], [21, 24], [28, 41], [48, 43], [48, 62], [40, 66], [2, 66], [4, 40]])); cut();
        P(dark, m([[22, 52], [48, 55], [48, 66], [16, 66]]));
        P(dark, m([[16, 32], [27, 43], [36, 47], [24, 47], [15, 38]]));
        if (!flip) P(l1, [[11, 22], [13, 23], [7, 40], [6, 58], [3, 60], [4, 40]]);
        if (!flip) P(l1, [[28, 41], [44, 43], [44, 45], [30, 44]]);
        P(flip ? t2 : trim, m([[43, 41], [48, 41], [48, 66], [43, 66]]));
      }
    });
  };
  arm(true); arm(false);
  if (o.badge && !salute) { p.R(LINE, 37, 22, 22, 18); p.R(sh(trim, -0.8), 38, 23, 20, 16); p.R(trim, 39, 24, 18, 14); p.R(sh(robe, -1.4), 41, 26, 14, 10); p.R(trim, 45, 28, 5, 6); p.R('#e8dfc8', 46, 28, 3, 3); }
}
function headPaint(p, o, mood) {
  const { skin } = o, hair = o.hair || '#241a22', s1 = sh(skin, -0.75), s2 = sh(skin, -1.5), lt = sh(skin, 0.6), ink = '#1d1118';
  const X = HX - 24, m = pts => pts.map(([x, y]) => [x + X, y]), w = o.wide ? 1 : 0;
  part(p, 88, 56, ({ R, P }, cut) => {           // ears and face
    R(s1, X + 9 - w, 29, 3, 8); R(s2, X + 36 + w, 29, 3, 8); R(skin, X + 9 - w, 30, 1, 5);
    P(skin, m([[12 - w, 16], [36 + w, 16], [37 + w, 31], [35 + w, 40], [30, 47], [27, 50], [21, 50], [18, 47], [13 - w, 40], [11 - w, 31]])); cut();
    P(s1, m([[31, 18], [40, 18], [40, 52], [23, 52], [28, 45], [31, 38], [33, 31]]));
    P(s2, m([[35, 22], [40, 22], [40, 50], [28, 50], [33, 42], [35, 34]]));
    P(lt, m([[12 - w, 24], [15, 22], [15, 28], [13, 37], [11 - w, 32]]));
    R(s1, X + 10, 18, 28, 3);                    // shadow of the cap
    if (o.old) { R(s1, X + 14, 37, 1, 4); R(s1, X + 17, 36, 2, 1); R(s2, X + 31, 36, 1, 5); R(s1, X + 18, 22, 12, 1); }
  });
  const { R } = p, r = (c, x, y, a = 1, b = 1) => R(c, X + x, y, a, b), bc = o.browC || (o.old ? '#b9b2b4' : hair);
  // brows and eyes: worry (inner ends up), glad (closed, curved), sad (looking down)
  const calm = o.calm && mood === 'glad';
  if (calm) {
    r(bc, 14, 25, 7, 1); r(bc, 27, 25, 7, 1); [15, 28].forEach(x => { r(ink, x, 28, 5, 1); r('#e6dccf', x, 29, 5, 2); r(ink, x + 2, 29, 2, 2); r(s2, x, 31, 5, 1); });
  } else if (mood === 'glad') {
    r(bc, 15, 24, 5, 1); r(bc, 14, 25, 2, 1); r(bc, 28, 24, 5, 1); r(bc, 32, 25, 2, 1);
    r(ink, 16, 29, 3, 1); r(ink, 15, 30, 1, 1); r(ink, 19, 30, 1, 1); r(ink, 29, 29, 3, 1); r(ink, 28, 30, 1, 1); r(ink, 32, 30, 1, 1);
  } else {
    r(bc, 14, 26, 2, 1); r(bc, 15, 25, 3, 1); r(bc, 18, 24, 3, 1); r(bc, 32, 26, 2, 1); r(bc, 30, 25, 3, 1); r(bc, 27, 24, 3, 1);
    if (mood === 'sad') { r(s1, 15, 28, 5, 2); r(s2, 28, 28, 5, 2); r(ink, 15, 30, 5, 1); r(ink, 28, 30, 5, 1); r(s2, 16, 32, 3, 1); r(s2, 29, 32, 3, 1); }
    else [15, 28].forEach(x => { r(ink, x, 28, 5, 1); r('#e6dccf', x, 29, 5, 2); r(ink, x + 2, 29, 2, 2); r(s2, x, 31, 5, 1); });
  }
  r(s1, 25, 27, 1, 7); r(lt, 23, 29, 1, 5); r(s1, 22, 35, 2, 1); r(s2, 24, 35, 3, 1); r(s2, 26, 34, 1, 1);   // nose
  const lip = sh('#a8544c', -0.4);
  if (calm) { r(ink, 20, 40, 8, 1); if (o.calm !== 'grave') { r(ink, 19, 39, 1, 1); r(ink, 28, 39, 1, 1); } r(lip, 21, 41, 6, 1); r(s1, 22, 43, 4, 1); }
  else if (mood === 'glad') { r(ink, 19, 39, 10, 1); r('#e6dccf', 20, 40, 8, 1); r(lip, 20, 41, 8, 1); r(lip, 22, 42, 4, 1); r(s1, 17, 38, 1, 2); r(s2, 30, 38, 1, 2); }
  else if (mood === 'sad') { r(lip, 21, 40, 6, 1); r(ink, 20, 41, 1, 1); r(ink, 27, 41, 1, 1); r(s1, 21, 42, 6, 1); }
  else { r(lip, 20, 40, 8, 1); r(ink, 21, 40, 5, 1); r(s1, 21, 42, 6, 1); }
  const b = o.beardC || hair, b2 = sh(b, -0.8), b1 = sh(b, 0.5);
  if (o.beard) { r(b, 18, 38, 4, 1); r(b, 26, 38, 4, 1); r(b, 17, 39, 1, mood === 'glad' ? 3 : 4); r(b2, 30, 39, 1, mood === 'glad' ? 3 : 4); }
  if (o.beard === 'goatee') part(p, 88, 56, ({ P: Q }, cut) => { Q(b, m([[21, 44], [27, 44], [28, 49], [25, 55], [23, 55], [20, 49]])); cut(); Q(b2, m([[25, 44], [30, 44], [30, 56], [24, 56]])); }, null);
  if (o.beard === 'long') part(p, 88, 56, ({ P: Q, R: q }, cut) => {
    Q(b, m([[13, 39], [16, 42], [20, 44], [28, 44], [32, 42], [35, 39], [34, 47], [29, 56], [19, 56], [14, 47]])); cut();
    Q(b2, m([[28, 44], [36, 38], [36, 56], [26, 56]])); q(b1, X + 17, 45, 1, 8); q(b1, X + 21, 46, 1, 10); q(b2, X + 24, 46, 1, 10);
  }, null);
  const hat = o.hat || 'square', hc = o.hatC || '#2a2330', h1 = sh(hc, 0.75), h2 = sh(hc, -1);
  if (typeof hat === 'function') hat(p, part, { hc, h1, h2, sh, o });      // a chapter's own hair or hat, painted in its scene file (88x56, same place as the ones below)
  if (hat === 'square') part(p, 88, 56, ({ R: q, P: Q }, cut) => {   // a tall square cloth cap
    Q(hc, m([[10, 20], [38, 20], [38, 4], [34, 2], [14, 2], [10, 4]])); cut();
    Q(h2, m([[29, 0], [40, 0], [40, 22], [31, 22]])); Q(h1, m([[10, 4], [14, 2], [14, 16], [10, 16]])); q(h1, X + 14, 2, 15, 1); q(h2, X + 21, 3, 1, 13); q(h1, X + 22, 3, 1, 13); q(h2, X + 10, 16, 28, 1); q(h1, X + 10, 17, 20, 1);
  });
  if (hat === 'soft') part(p, 88, 56, ({ R: q, P: Q }, cut) => {     // a soft wrapped cap with two tails
    q(h2, X + 38, 18, 4, 16); q(hc, X + 38, 18, 2, 14);
    Q(hc, m([[10, 21], [38, 21], [38, 13], [34, 6], [26, 3], [17, 4], [11, 10]])); cut();
    Q(h2, m([[31, 4], [40, 8], [40, 22], [30, 22], [33, 14]])); Q(h1, m([[11, 11], [17, 5], [24, 4], [18, 8], [13, 15]])); q(h2, X + 10, 16, 28, 1); q(h1, X + 11, 17, 18, 1);
  });
  if (hat === 'knot') part(p, 88, 56, ({ R: q, P: Q }, cut) => {     // own hair, tied up in cloth
    Q(hair, m([[10, 27], [12, 21], [17, 19], [31, 19], [36, 21], [38, 27], [38, 17], [33, 11], [15, 11], [10, 17]]));
    Q(hc, m([[18, 12], [30, 12], [29, 4], [26, 2], [21, 2], [19, 4]])); cut();
    q(sh(hair, 0.7), X + 14, 13, 8, 1); q(sh(hair, 0.7), X + 12, 15, 5, 1); Q(h2, m([[26, 0], [32, 0], [32, 11], [26, 11]])); q(h1, X + 20, 4, 1, 6); q(o.trim, X + 18, 10, 12, 2);
  });
  if (hat === 'official') part(p, 88, 56, ({ R: q, P: Q }, cut) => { // black gauze with a stiff wing on each side
    q(hc, X - 14, 14, 24, 4); q(hc, X + 38, 14, 24, 4); q(hc, X - 15, 15, 1, 2); q(hc, X + 62, 15, 1, 2);
    Q(hc, m([[10, 21], [38, 21], [38, 11], [34, 10], [33, 4], [29, 1], [19, 1], [15, 4], [14, 10], [10, 11]])); cut();
    q(h1, X - 14, 14, 24, 1); q(h1, X + 38, 14, 24, 1); Q(h2, m([[29, 0], [36, 0], [39, 10], [39, 22], [31, 22]])); q(h1, X + 14, 10, 17, 1); q(h1, X + 17, 3, 2, 6); q(h2, X + 10, 19, 28, 1); q(sh(o.trim, 0), X + 22, 13, 5, 4); q(sh(o.trim, 0.8), X + 22, 13, 2, 2);
  });
}
function makeBust(S, key, o) {
  canvasTex(S, key + '_b0', 96, 66, p => bodyPaint(p, o, false));
  canvasTex(S, key + '_b1', 96, 66, p => bodyPaint(p, o, true));
  ['worry', 'glad', 'sad'].forEach(m => canvasTex(S, `${key}_${m}`, 88, 56, p => headPaint(p, o, m)));
}
class Bust {
  constructor(Q, key, x, o = {}) {
    this.box = Q.S.add.container(x, DESK + (o.drop || 0)); this.key = key;
    this.box.add(this.body = Q.S.add.image(0, 5, key + '_b0').setOrigin(0.5, 1));
    this.box.add(this.head = Q.S.add.image(0, -105, key + '_worry').setOrigin(0.5, 0));
  }
  look(mood, salute = false) { this.head.setTexture(`${this.key}_${mood}`); this.body.setTexture(this.key + (salute ? '_b1' : '_b0')); return this; }
  low(body, head = body) { this.body.y = Math.round(body) + 5; this.head.y = Math.round(head) - 105; }

}

// ---------- the desk and what lies on it ----------
const DESK_LIGHT = [[70, 1.14, 1.04, 0.87], [120, 1.06, 0.98, 0.86], [175, 0.97, 0.92, 0.85], [230, 0.89, 0.84, 0.82], [290, 0.81, 0.77, 0.79], [350, 0.74, 0.71, 0.76], [410, 0.68, 0.65, 0.73], [999, 0.62, 0.6, 0.7]];
const BACK_LIGHT = [[22, 1.6, 1.42, 1.08], [44, 1.42, 1.25, 1], [70, 1.26, 1.13, 0.97], [100, 1.13, 1.04, 0.95], [135, 1.02, 0.96, 0.93], [175, 0.93, 0.89, 0.91], [215, 0.85, 0.83, 0.89], [255, 0.78, 0.77, 0.87], [300, 0.72, 0.72, 0.85], [350, 0.67, 0.67, 0.83], [999, 0.62, 0.62, 0.81]];
function deskPaint(p, o) {
  if (o.deskArt) { o.deskArt(p, part, { sh, rng, o }); lamplight(p.c, W, 130, DESK, (o.light && o.light.desk) || DESK_LIGHT, o.light); return; }
  const { R, c } = p, col = o.desk || '#6a3a2a', rnd = rng(7), d1 = sh(col, -0.7), d2 = sh(col, -1.5), l1 = sh(col, 0.5);
  R(col, 0, 0, W, 100);
  [0, 26, 52, 77].forEach((y, k) => {
    R(k % 2 ? col : sh(col, 0.16), 0, y, W, 26); R(d2, 0, y, W, 1); R(l1, 0, y + 1, W, 1);
    for (let i = 0; i < 26; i++) { const x = rnd() * W, n = 14 + rnd() * 46, yy = y + 4 + Math.floor(rnd() * 20); R(d1, x, yy, n, 1); if (i % 4 === 0) R(d1, x + n - 2, yy + 1, 10, 1); }
  });
  R(l1, 0, 0, W, 2); R(sh(col, 1.1), 0, 0, W, 1);
  // front edge
  R(d2, 0, 96, W, 34); R(l1, 0, 95, W, 2); R(d1, 0, 97, W, 5); R(LINE, 0, 102, W, 1);
  // shadows under the things, falling away from the lamp
  const A = (x, y, w, h) => { c.globalAlpha = 0.42; R('#1a0c1c', x, y, w, h); c.globalAlpha = 1; };
  if (o.lamp !== false) A((o.lampAt || o.light || LAMP).x - 12, 9, 34, 5);
  lamplight(c, W, 130, DESK, (o.light && o.light.desk) || DESK_LIGHT, o.light);
}
const PG = '#dcc793', PG1 = '#c5ab78', PG2 = '#a1865f', PGL = '#ebdcae';
function bookPaint(p, o) {
  if (o.page) return void o.page(p, part, { sh, rng, o });
 
  const { R, P } = p, cov = o.cover || '#2f3f58';
  R(LINE, 0, 2, 196, 82); R(cov, 1, 3, 194, 80); R(sh(cov, 0.7), 1, 3, 194, 1); R(sh(cov, -1), 1, 80, 194, 3);
  [0, 1].forEach(s => {
    const x = s ? 98 : 4, w = 94;
    R(PG2, x, 2, w, 78); for (let i = 0; i < 3; i++) R(i % 2 ? PG2 : PG1, x + (s ? 0 : i), 77 + i - 1, w - i, 1);
    R(PG, x + (s ? 0 : 2), 1, w - 2, 75); R(PGL, x + (s ? 0 : 2), 1, w - 2, 1);
    if (s) { R(PG2, x, 1, 2, 75); R(PG1, x + 2, 1, 5, 75); R(PG1, x + w - 3, 1, 1, 75); } else { R(PG1, x + w - 8, 1, 6, 75); R(PG2, x + w - 2, 1, 2, 75); R(PGL, x + 2, 1, 1, 75); }
    const a = x + (s ? 6 : 6), b = 82;                                    // the printed frame of the page
    R('#8a5a48', a, 5, b, 1); R('#8a5a48', a, 71, b, 1); R('#8a5a48', a, 5, 1, 67); R('#8a5a48', a + b - 1, 5, 1, 67);
  });
}
function sheet(p, lines) {
  const { R } = p, { w, h } = PAPER, a = '#e6d8b4';
  R('#8d7a62', 0, 1, w, h - 1); R(a, 0, 0, w - 1, h - 2); R('#f3e8c8', 0, 0, w - 1, 1); R('#f3e8c8', 0, 0, 1, h - 2); R('#cfbd94', 1, h - 4, w - 2, 2); R('#cfbd94', w - 3, 1, 2, h - 3);
  R('#d8c8a0', Math.round(w / 3), 1, 1, h - 5); R('#efe3c2', Math.round(w / 3) + 1, 1, 1, h - 5); R('#d8c8a0', Math.round(w * 2 / 3), 1, 1, h - 5); R('#efe3c2', Math.round(w * 2 / 3) + 1, 1, 1, h - 5);
  if (lines) [[24, 118], [18, 130], [40, 86]].forEach(([x, n], i) => { const r = rng(i + 3); for (let q = x; q < x + n;) { const k = 5 + Math.floor(r() * 14); R('#4a3a3c', q, 16 + i * 14, k, 2); q += k + 4; } });
}
function lampPaint(p, f) {                       // an oil lamp on a bronze stand, 40 x 72, flame at (20, 27)
  part(p, 40, 72, ({ R, P, E }, cut) => {
    E('#7a5a34', 20, 66, 13, 4.5); R('#7a5a34', 18, 38, 4, 28); E('#7a5a34', 20, 50, 4, 3); P('#7a5a34', [[6, 32], [34, 32], [29, 39], [11, 39]]); cut();
    R('#b8904c', 6, 32, 28, 1); R('#b8904c', 18, 38, 1, 26); R('#b8904c', 9, 64, 14, 1); R('#4c3428', 21, 39, 2, 26); P('#4c3428', [[24, 34], [36, 32], [28, 40], [18, 40]]); R('#e6c878', 12, 33, 8, 1); R('#4c3428', 20, 66, 14, 5);
  });
  const { R } = p, k = f ? 1 : 0;
  R('#c8642c', 17, 24, 6, 7); R('#c8642c', 18, 20, 4, 4); R('#c8642c', 19 + k, 16 + k, 2, 5); R('#f2a640', 18, 23, 4, 7); R('#f2a640', 19 + k, 19, 2, 5); R('#ffe9a8', 19, 25, 2, 5);
}
const SW = 52, SH = 24;                          // the stamp mark
function markPaint(p, word, ink) {
  const { R, c } = p, rnd = rng(11), t = document.createElement('canvas'); t.width = SW; t.height = SH;
  const q = t.getContext('2d'); R(ink, 1, 0, SW - 2, SH); R(ink, 0, 1, SW, SH - 2);
  const hole = (x, y, w = 1, h = 1) => c.clearRect(x, y, w, h);
  hole(3, 3, SW - 6, 1); hole(3, SH - 4, SW - 6, 1); hole(3, 3, 1, SH - 6); hole(SW - 4, 3, 1, SH - 6);
  q.font = '8px "Press Start 2P"'; q.textBaseline = 'top'; q.textAlign = 'left'; q.fillStyle = '#fff'; q.fillText(word, 0, 0);
  const d = q.getImageData(0, 0, SW, SH).data; let x1 = 0; for (let y = 0; y < SH; y++) for (let x = 0; x < SW; x++) if (d[(y * SW + x) * 4 + 3] > 110) x1 = Math.max(x1, x);
  const ox = Math.round((SW - x1 - 1) / 2); for (let y = 0; y < 10; y++) for (let x = 0; x <= x1; x++) if (d[(y * SW + x) * 4 + 3] > 110) hole(ox + x, 8 + y);
  for (let i = 0; i < 26; i++) hole(rnd() * SW | 0, rnd() * SH | 0, rnd() < 0.3 ? 2 : 1, 1);      // where the ink did not take
}
function sealPaint(p, o) {
  if (o.sealArt) return void o.sealArt(p, part, { sh, rng, o });
                        // a carved stone block with a rounded grip, 58 x 44
  const s = o.seal || '#6f8a78', a = sh(s, 0.9), b = sh(s, -0.9), d = sh(s, -1.7);
  part(p, 58, 44, ({ R, P }, cut) => {
    P(s, [[20, 1], [38, 1], [41, 6], [38, 16], [20, 16], [17, 6]]); R(s, 4, 16, 50, 24); cut();
    R(a, 20, 1, 14, 1); R(a, 18, 4, 2, 8); P(b, [[32, 1], [44, 1], [44, 16], [32, 16]]); R(d, 17, 14, 26, 2);
    R(a, 4, 16, 50, 2); R(a, 4, 16, 2, 20); R(b, 38, 18, 16, 22); R(d, 48, 18, 6, 22); R(b, 4, 27, 50, 1); R(a, 4, 28, 34, 1);
    R(o.ink || '#a8242a', 4, 37, 50, 3); R(sh(o.ink || '#a8242a', -1), 38, 37, 16, 3);
  });
}
function padPaint(p, o) {
  if (o.padArt) return void o.padArt(p, part, { sh, rng, o });
                         // the dish of red ink
  part(p, 74, 22, ({ R, E }, cut) => { E('#8a8f96', 37, 13, 36, 8); E('#8a8f96', 37, 10, 36, 9); cut(); E('#c3c6c4', 34, 9, 33, 8); E('#565b68', 37, 10, 32, 7); E(o.ink || '#a8242a', 37, 11, 30, 6); E(sh(o.ink || '#a8242a', 0.6), 28, 9, 12, 2); });
}
function sleevePaint(p, o) {
  if (o.armArt) return void o.armArt(p, part, { sh, rng, o });
                      // your own arm: a wide sleeve that covers the hand
  const s = o.sleeve || '#34405e', a = sh(s, 0.6), b = sh(s, -0.8), d = sh(s, -1.6), k = o.cuff || '#b9ad98';
  part(p, 220, 190, ({ R, P }, cut) => {
    P(s, [[5, 6], [36, 1], [70, 10], [120, 38], [220, 80], [220, 190], [84, 190], [52, 110], [22, 52], [3, 30]]); cut();
    P(a, [[36, 1], [70, 10], [120, 38], [220, 80], [220, 86], [118, 44], [68, 15], [36, 6]]);
    P(b, [[20, 44], [60, 62], [110, 110], [140, 190], [84, 190], [52, 110]]); P(d, [[24, 56], [50, 74], [84, 130], [100, 190], [84, 190], [52, 110]]);
    P(b, [[44, 18], [86, 42], [130, 84], [126, 88], [80, 48], [44, 26]]); P(b, [[60, 14], [110, 44], [170, 78], [170, 82], [104, 48]]); P(d, [[110, 74], [150, 120], [168, 190], [158, 190], [140, 124]]);
    P(k, [[5, 6], [36, 1], [40, 4], [27, 54], [22, 52], [3, 30]]); P(sh(k, -0.9), [[24, 30], [34, 26], [27, 54], [22, 52], [10, 38]]); R(sh(k, 0.6), 8, 5, 26, 1); P('#1c1424', [[5, 7], [10, 6], [9, 28], [25, 50], [22, 53], [3, 30]]); P(sh(k, -1.6), [[36, 1], [40, 3], [27, 54], [25, 53]]);
  });
}

// ---------- small movement helper: dies with the quick moment, so closing early is always safe ----------
const out = k => 1 - (1 - k) * (1 - k), inn = k => k * k, soft = k => k * k * (3 - 2 * k);
const go = (Q, sec, fn, end, wait = 0) => { Q.k.moves.push({ t: -wait, sec, fn, end }); };

const REST = { x: PAD.x, y: PAD.y - 4 };         // the seal's foot when it rests in the ink
const HIT = { x: PAPER.x + PAPER.w - 38, y: PAPER.y + PAPER.h - 6 };
const hand = (k, x, y) => { k.armAt = [x, y]; k.arm.setPosition(Math.round(x) - 10, Math.round(y) - 52); };
const seal = (k, x, y) => { k.sealAt = [x, y]; k.seal.setPosition(Math.round(x), Math.round(y)); };
const both = (k, x, y) => { seal(k, x, y); hand(k, x, y); };

// slide the paper; what is past the far edge of the desk is cut away, as if it hung over the edge
function paperAt(k, y, x = 0) {
  k.sheet.setPosition(Math.round(x), Math.round(y)); const over = clamp(DESK - PAPER.y - Math.round(y), 0, PAPER.h);
  k.bare.setCrop(0, over, PAPER.w, PAPER.h - over); k.bare.setVisible(over < PAPER.h);
}

export const KIND = {
  start(Q) {
    const { S, spec } = Q, o = spec.scene, key = 'qs_' + o.key, k = Q.k = { o, key, moves: [], open: false, shake: 0, passed: [] };
    const n = Q.queue.length, good = n < 4 ? Math.ceil(n / 2) : Math.floor(n / 2) + (Math.random() < 0.5 ? 0 : 1);
    const flags = shuffle(Q.queue.map((_, i) => i < good)), cast = shuffle(o.people.map((_, i) => i));
    Q.queue.forEach((it, i) => { it.good_ = flags[i]; it.who = cast[i % cast.length]; if (it.good_) k.passed.push(it.who); });
    canvasTex(S, key + '_back', W, H, p => { o.back(p); lamplight(p.c, W, H, 0, (o.light && o.light.back) || BACK_LIGHT, o.light); });
    canvasTex(S, key + '_desk', W, 130, p => deskPaint(p, o)); canvasTex(S, key + '_book', 198, 86, p => bookPaint(p, o));
    k.paper = o.paper ? key + '_paper' : 'qs_paper';      // add 1 for the folded one
    canvasTex(S, k.paper, PAPER.w, PAPER.h, p => o.paper ? o.paper(p, part, { sh, rng, o, folded: false }) : sheet(p)); canvasTex(S, k.paper + '1', PAPER.w, PAPER.h, p => o.paper ? o.paper(p, part, { sh, rng, o, folded: true }) : sheet(p, true));
    canvasTex(S, 'qs_lamp0', 40, 72, p => lampPaint(p, 0)); canvasTex(S, 'qs_lamp1', 40, 72, p => lampPaint(p, 1));
    k.lampKey = o.lamp ? key + '_lamp' : 'qs_lamp'; if (o.lamp) [0, 1].forEach(f => canvasTex(S, k.lampKey + f, 40, 72, p => o.lamp(p, part, f, { sh })));
    canvasTex(S, key + '_mark', SW, SH, p => markPaint(p, o.word || 'PASS', o.ink || '#a8242a')); canvasTex(S, key + '_seal', 58, 44, p => sealPaint(p, o)); canvasTex(S, key + '_pad', 74, 22, p => padPaint(p, o)); canvasTex(S, key + '_arm', 220, 190, p => sleevePaint(p, o));
    [30, 60, 30].forEach((w, i) => canvasTex(S, 'qs_leaf' + i, 62, 84, ({ R, P }) => { const l = i === 2, a = l ? 62 : 0, b = l ? 62 - w : w; P(PG2, [[a, 6], [b, 0], [b, 74], [a, 80]]); P(l ? PG : PGL, [[a, 7], [b + (l ? 1 : -1), 1], [b + (l ? 1 : -1), 72], [a, 78]]); }));
    Q.queue.forEach(it => makeBust(S, `${key}_p${it.who}`, { ...o.people[it.who], calm: o.calm && 'grave' }));
    spec.items.forEach((it, i) => { if (it.pic) canvasTex(S, `${key}_pic${i}`, 72, 58, it.pic); }); Q.queue.forEach(it => { it.pic_ = spec.items.findIndex(z => z.book === it.book); });

    const V = Q.view, im = (x, y, t) => { const i = S.add.image(x, y, t).setOrigin(0); return i; };
    V.add(im(0, 0, key + '_back')); V.add(k.people = S.add.container(0, 0));
    V.add(k.desk = S.add.container(0, 0)); k.desk.add(im(0, DESK, key + '_desk'));
    // paper
    k.desk.add(k.sheet = S.add.container(0, 0)); k.sheet.add(k.shade = S.add.rectangle(PAPER.x + 4, PAPER.y + 5, PAPER.w, PAPER.h, 0x1a0c1c, 0.4).setOrigin(0));
    k.sheet.add(k.bare = im(PAPER.x, PAPER.y, k.paper + '1')); k.sheet.add(k.words = Q.text(PAPER.x + PAPER.w / 2, PAPER.y + 27, '', 15, '#2a1820')); k.sheet.add(k.mark = im(HIT.x - SW / 2, HIT.y - SH, key + '_mark')); k.sheet.setVisible(false);
    // book
    k.desk.add(k.book = S.add.container(BOOK.x, BOOK.y)); k.book.add(S.add.rectangle(4, 6, 197, 83, 0x1a0c1c, 0.42).setOrigin(0)); k.book.add(im(0, 0, key + '_book')); k.book.add(k.pic = im(11, 9, key + '_pic0').setVisible(false));
    k.book.add(k.fact = Q.text(145, 39, '', 14, '#2a1820')); k.book.add(k.tell = S.add.rectangle(145, 38, 82, 67).setStrokeStyle(2, 0xa8242a).setVisible(false)); k.book.add(k.leaf = S.add.image(98, 0, 'qs_leaf0').setVisible(false));
    const at = o.lampAt || o.light || LAMP; k.desk.add(k.lamp = im(at.x - 20, at.y - 27 - 2, k.lampKey + 0).setVisible(o.lamp !== false));
    k.desk.add(k.pad = im(PAD.x - 37, PAD.y - 13, key + '_pad'));
    // the two choices, on the front edge of the desk
    const cap = (x, right, s) => { const c = S.add.container(x, 253); c.add(S.add.rectangle(0, 0, 19, 17, 0xd9cdb0).setStrokeStyle(1, num(LINE))); c.add(S.add.rectangle(0, 8, 17, 2, 0x9c8c74)); c.add(S.add.triangle(0, -1, right ? 0 : 6, 0, right ? 0 : 6, 8, right ? 6 : 0, 4, 0x2a1820)); c.add(Q.text(right ? -16 : 16, 0, s, 16, '#f0e4c8', { ox: right ? 1 : 0 })); return c; };
    k.desk.add(k.hint = S.add.container(0, 0)); k.hint.add(cap(118, false, o.no || 'Send it back')); k.hint.add(cap(354, true, o.yes || 'Stamp it')); k.hint.setAlpha(0.35);
    k.desk.add(k.dust = S.add.container(0, 0)); k.desk.add(k.seal = S.add.image(0, 0, key + '_seal').setOrigin(0.5, 1)); k.desk.add(k.arm = im(0, 0, key + '_arm'));
    both(k, REST.x, REST.y);
  },

  show(Q, it) {
    const k = Q.k, first = !k.man; k.open = false; k.hint.setAlpha(0.35);
    Q.say(it.back ? 'They came back with the same paper. Look again.' : Q.spec.goal);
    if (k.man) this.leave(Q);
    k.tell.setVisible(false);
    // the book turns to the right page
    const fill = () => { k.pic.setTexture(it.pic ? `${k.key}_pic${it.pic_}` : '__DEFAULT').setVisible(!!it.pic); Q.fit(k.fact.setText(it.book), 78, 65, 14); };
    if (first) fill(); else if (k.o.turn === 'slide') {
      sfx.play('whoosh'); go(Q, 0.2, t => { k.book.x = BOOK.x - Math.round(230 * inn(t)); }, () => { fill(); go(Q, 0.26, t => { k.book.x = BOOK.x - Math.round(230 * (1 - out(t))); }); }, 0.05);
    } else {
      sfx.play('whoosh'); k.fact.setText(''); k.leaf.setVisible(true);
      go(Q, 0.34, t => { const f = Math.min(2, Math.floor(t * 3)); k.leaf.setTexture('qs_leaf' + f).setOrigin(f === 2 ? 1 : 0, 0); if (f === 2) k.fact.setText(''); }, () => { k.leaf.setVisible(false); fill(); }, 0.1);
    }
    // the next person steps up from the right
    const m = k.man = new Bust(Q, `${k.key}_p${it.who}`, 540, k.o.people[it.who]); k.people.add(m.box);
    go(Q, 0.62, t => { m.box.x = Math.round(540 + (PERSON_X - 540) * out(t)); const b = Math.abs(Math.sin(t * Math.PI * 3)) * -2; m.low(b, b); }, () => {
      m.low(0); sfx.play('talk'); k.mark.setVisible(false); k.words.setVisible(false); k.bare.setTexture(k.paper + '1'); k.sheet.setVisible(true); k.shade.setVisible(false); paperAt(k, -90);
      go(Q, 0.32, t => { paperAt(k, -90 + 90 * out(t)); m.low(0, t < 0.8 ? 3 : 1); }, () => {
        paperAt(k, 0); m.low(0); k.shade.setVisible(true); k.bare.setTexture(k.paper); Q.fit(k.words.setText(it.good_ ? it.good : it.bad), PAPER.w - 16, 48, 16); k.words.setVisible(true);
        k.open = true; k.openAt = Q.t; k.hint.setAlpha(1);
      });
    }, first ? 0.25 : 0.2);
  },

  key(Q, code) {
    const k = Q.k; if (!k.open || Q.t - k.openAt < 0.35) return;
    if (code === 'ArrowRight') this.stamp(Q); else if (code === 'ArrowLeft') this.wave(Q);
  },

  stamp(Q) {
    const k = Q.k, it = Q.item, m = k.man, top = [HIT.x + 6, HIT.y - 46]; k.open = false; k.hint.setAlpha(0.35);
    sfx.play('whoosh');
    go(Q, 0.2, t => both(k, REST.x + (top[0] - REST.x) * soft(t), REST.y + (top[1] - REST.y) * out(t)), () => {
      go(Q, 0.1, t => both(k, top[0], top[1] - 3 * t), () => {
        go(Q, 0.07, t => both(k, top[0] + (HIT.x - top[0]) * t, top[1] - 3 + (HIT.y - top[1] + 3) * inn(t)), () => {
          both(k, HIT.x, HIT.y); sfx.play('boom'); sfx.play('drum'); k.mark.setVisible(true); k.shake = 0.26; this.puff(Q);
          m.low(-3, -4); go(Q, 0.16, () => {}, () => m.low(0));
          go(Q, 0.24, () => {}, () => {
            const ok = it.good_; Q.answer(ok, it.why); if (!ok) k.tell.setVisible(true);
            m.look('glad', true); if (k.o.calm) go(Q, 0.7, t => m.low(0, 4 * Math.sin(t * Math.PI)), () => m.low(0)); else go(Q, 0.7, t => { const b = -Math.abs(Math.sin(t * Math.PI * 2)) * 5; m.low(b, b); }, () => m.low(0));
            go(Q, 0.3, t => both(k, HIT.x + (REST.x - HIT.x) * soft(t), HIT.y + (REST.y - HIT.y) * t - Math.sin(t * Math.PI) * 30), () => { both(k, REST.x, REST.y); sfx.play('tick'); });
          });
        });
      });
    });
  },

  wave(Q) {
    const k = Q.k, it = Q.item, m = k.man; k.open = false; k.hint.setAlpha(0.35);
    const a = [REST.x, REST.y], b = [PAPER.x + 118, PAPER.y + 72]; sfx.play('whoosh');
    go(Q, 0.2, t => hand(k, a[0] + (b[0] - a[0]) * out(t), a[1] + (b[1] - a[1]) * out(t) + 10), () => {
      sfx.play('pass');
      go(Q, 0.2, t => { hand(k, b[0] - 26 * out(t), b[1] + 10 - 16 * out(t)); k.sheet.setPosition(-Math.round(6 * out(t)), -Math.round(8 * out(t))); }, () => {
        const ok = !it.good_; Q.answer(ok, it.why); if (!ok) k.tell.setVisible(true);
        m.look('sad'); go(Q, 0.6, t => m.low(3 * out(t), 7 * out(t)));
        go(Q, 0.35, t => hand(k, b[0] - 26 + (a[0] - b[0] + 26) * soft(t), b[1] - 6 + (a[1] - b[1] + 6) * soft(t)), () => hand(k, ...a));
      });
    });
  },

  // the last person goes: with a stamp the paper joins the pile, without one they take it back
  leave(Q) {
    const k = Q.k, m = k.man, stamped = k.mark.visible, x0 = m.box.x, y0 = k.sheet.y, sx = k.sheet.x; k.moves.length = 0; k.man = null; both(k, REST.x, REST.y); k.words.setVisible(stamped);
    if (stamped) go(Q, 0.28, t => k.sheet.setPosition(Math.round(sx + 270 * inn(t)), y0), () => k.sheet.setVisible(false));
    else { k.shade.setVisible(false); k.bare.setTexture(k.paper + '1'); go(Q, 0.28, t => paperAt(k, y0 + (-90 - y0) * inn(t), sx), () => k.sheet.setVisible(false)); }
    go(Q, 0.8, t => { m.box.x = Math.round(x0 - 400 * inn(t)); const b = Math.abs(Math.sin(t * Math.PI * 3)) * -2, s = stamped ? 0 : 3; m.low(b + s, b + (stamped ? 0 : 7)); }, () => m.box.destroy());
  },

  puff(Q) {
    const k = Q.k, S = Q.S, bits = []; for (let i = 0; i < 12; i++) { const s = i % 2 ? 1 : -1, b = S.add.rectangle(HIT.x + s * (26 + i), HIT.y - 2, i % 3 ? 1 : 2, i % 3 ? 1 : 2, i % 4 ? 0xcdb68c : 0xa8242a); k.dust.add(b); bits.push([b, b.x, s * (8 + Math.random() * 16), 4 + Math.random() * 9]); }
    go(Q, 0.4, t => bits.forEach(([b, x, dx, up]) => b.setPosition(Math.round(x + dx * out(t)), Math.round(HIT.y - 2 - Math.sin(t * Math.PI) * up))), () => bits.forEach(b => b[0].destroy()));
  },

  tick(Q, dt) {
    const k = Q.k; if (!k) return;
    for (const m of [...k.moves]) { if (!k.moves.includes(m)) continue; m.t += dt; if (m.t < 0) continue; const t = Math.min(1, m.t / m.sec); m.fn(t); if (t >= 1) { k.moves.splice(k.moves.indexOf(m), 1); if (m.end) m.end(); } }
    if (k.shake > 0) { k.shake -= dt; k.desk.y = k.shake > 0.2 ? 3 : k.shake > 0.13 ? -2 : k.shake > 0.06 ? 1 : 0; }
    k.lamp.setTexture((Q.t * 5 | 0) % 7 === 3 || k.shake > 0 ? k.lampKey + 1 : k.lampKey + 0);
    if (k.open && k.man) k.man.low(0, Q.t % 2.6 > 2.3 ? 1 : 0);   // a nervous swallow
  },

  // everyone whose paper was right comes back in new clothes and bows
  done(Q) {
    const { S } = Q, k = Q.k, o = k.o; if (k.man) this.leave(Q);
    k.hint.setVisible(false); k.tell.setVisible(false);
    const who = [...new Set(k.passed)].slice(0, 3);
    go(Q, 0.5, t => { both(k, REST.x + 170 * inn(t), REST.y); k.pad.x = PAD.x - 37 + Math.round(170 * inn(t)); k.book.x = BOOK.x - Math.round(230 * inn(t)); }, null, 0.3);
    who.forEach((w, i) => {
      const key = `${k.key}_r${w}`; makeBust(S, key, { ...o.people[w], ...(o.reward || {}), calm: o.calm });
      const x = [[300], [232, 352], [178, 292, 406]][who.length - 1][i], m = new Bust(Q, key, 560, o.people[w]); k.people.add(m.box); m.look('glad');
      const roll = S.add.image(x, DESK + 40, '__DEFAULT').setVisible(false); canvasTex(S, o.gift ? k.key + '_gift' : 'qs_roll', 60, 20, p => o.gift ? o.gift(p, part, { sh, rng, o }) : part(p, 60, 20, ({ R }, cut) => { R('#e6d8b4', 2, 3, 56, 14); cut(); R('#f3e8c8', 2, 3, 56, 3); R('#c5ab78', 2, 12, 56, 5); R('#a1865f', 2, 3, 3, 14); R('#a1865f', 55, 3, 3, 14); R(o.ink || '#a8242a', 25, 3, 10, 14); R(sh(o.ink || '#a8242a', -1), 25, 13, 10, 4); }));
      roll.setTexture(o.gift ? k.key + '_gift' : 'qs_roll'); k.desk.add(roll);
      go(Q, 0.8, t => { m.box.x = Math.round(560 + (x - 560) * out(t)); const b = Math.abs(Math.sin(t * Math.PI * 3)) * -2; m.low(b, b); }, () => {
        m.low(0); roll.setVisible(true); sfx.play('tick');
        const bow = () => { m.look('glad', true); go(Q, 1.1, t => { const b = Math.sin(t * Math.PI); m.low(6 * b, 13 * b); }, () => m.low(0)); };
        go(Q, 0.1, () => {}, bow, 0.5 + (who.length - 1 - i) * 0.12);
      }, 0.6 + i * 0.22);
    });
  },

  robot(Q, want) { const k = Q.k; return !k || !k.open || Q.t - k.openAt < 0.5 ? null : Q.item.good_ === want ? 'ArrowRight' : 'ArrowLeft'; },
};

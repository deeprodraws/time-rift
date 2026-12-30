// Quick moment, the PLACE kind: a map table at night. Somebody hands you one heavy piece at a time, you push it with the arrows
// to the part of the table where it belongs and set it down with SPACE. Nobody can lose.
// What a chapter gives (see ch22.js for a whole one):
//   map: { key, view: [west, east, top, bottom], lon0, land, water, lines, hills, zones: { id: [polygon, ...] } }   all in [longitude, latitude].
//        view is in the units of project(): work out project(map, lon, lat) for the corners you want to see
//   spots: 2 to 4 of { name, sub, col: [dark, mid, light, edge] }. Two spots become the two ends of the table. For more, or for spots on
//        the map itself, give each one box: [x, y, w, h], label: [x, y] and slots: [[x, y], ...] (where pieces stand, their feet)
//   pieces: { id: { name, flag, hat, hatCol, coat, legs, at: [lon, lat], zone } }, or paint(p) in place of the soldier (36 x 38, on the block's top at y 28)
//   known: [[piece id, spot number], ...]   already on the table when it opens, so there is something to reason from
//   items: [{ piece, spot, clue, why }]     ask: piece => the question in the top bar     nudge: said when SPACE is pressed too early
//
// ANOTHER PLACE, PERSON OR LIGHT: all optional. Leave one out and you get the diplomat's night office of chapter 22. Every key must be new.
//   room: { key, paint(p), light(p), lamp }
//        paint  the whole 480 x 270 under the map: the wall and its window (y 34 to 94) and the table (y 94 down). paintTable(p, {...}) does the table.
//        light  painted over everything that stands on the table, 520 x 290 (a spot x, y on the screen is x + 20, y + 10). Leave out: no dark at all, daylight.
//        lamp   { key, w, h, at: [x, y], paint(p) } a lamp that swings when a piece lands. Leave out: none.
//   man:  { key, at: [x, y], w, h, paint(p, mood) }   the person behind the table, 84 x 60 unless w and h say more; at y + h is 94, the table's edge.
//        mood is calm, blink, talk, glad or stern. paintBust(p, {...}, mood) paints a simple flat bust like the exam scholars: use it for new people.
//   board: { key, paint(p) }   in place of the map: any painting, 480 x 270, inside PAPER (corners about 118,100  362,100  378,231  102,231)
//   weights: false             no brass weights on the corners
//   map.box: [west, east, south, north] with map.flat: the latitude in the middle.   A plain map, better than view and lon0 near the equator.
//   map.ink: { land, own, coast, edge, sea, near, line }   other colors.   map.extra(p, at): draw more on the map (towns, rivers); at(lon, lat) gives [x, y]
//   washes: [[zone, color], ...]   zones colored from the start. A color is a spot's number or [dark, mid, light, edge].
//        An item may have wash too (put on when it is shown), and a piece may have wash (put on when it is set down right) in place of zone.
//   spots on the map: give box, label and slots.   plate: true  the name stands on a small paper label.   zone: 'id'  that zone lights up under a piece
//        (without it the box gets a golden edge).   tags: false  no name beside the pieces that stand there.
//   pieces: bare: true  no wooden block under paint(p).   stand: [x, y]  where it goes at the happy ending, in place of at.
//        pin: [x, y]  with plate: a red thread from the label to a pin on the map, so the label can lie beside the map and hide nothing
//   signs: [{ name, sub, label, pin }]   the same small paper labels for places where nothing can be put
//   grave: true  on an item, or on the whole spec for the ending: the person does not smile, because the reason is a sad one
//   names: [[text, x, y, color], ...]   plain words on the map: seas, towns. They lie under the pieces.
//   startAt: [x, y] where a new piece waits.   hand: [x, y] where it comes from.   reach: [left, right, top, bottom] how far it can be pushed (16, 456, 136, 228)
import { canvasTex, painter, mixc, sh, rng, LINE } from '../../fight/paint.js';
import { sfx } from '../../core/sfx.js';

// ---------- the map: a flat paper lying on the table, seen from one side ----------
const PAPER = { t: 100, b: 231, ht: 122, hb: 138 }, MX = 100, MY = 98, MW = 280, MH = 136;
const RAD = Math.PI / 180;
// an even map projection (equidistant cone), so Europe has its usual shape
export function project(m, lon, lat) {
  if (m.flat !== undefined) return [lon * Math.cos(m.flat * RAD), -lat];
  const r = 1.7174 - lat * RAD, a = 0.7515 * (lon - m.lon0) * RAD; return [r * Math.sin(a), r * Math.cos(a)];
}
// longitude, latitude to a spot on the screen
export function onTable(m, lon, lat) {
  if (!m.view) { const [W, E, So, N] = m.box; m.view = [project(m, W, 0)[0], project(m, E, 0)[0], -N, -So]; }
  const [x, y] = project(m, lon, lat), [w, e, t, b] = m.view, u = (x - w) / (e - w), v = (y - t) / (b - t), s = PAPER.ht / PAPER.hb;
  const q = v * s / (1 - v * (1 - s)), half = PAPER.ht + (PAPER.hb - PAPER.ht) * q;
  return [240 + (u * 2 - 1) * half, PAPER.t + q * (PAPER.b - PAPER.t)];
}
// fills a shape into a grid of numbers, row by row, so that edges stay hard
function fill(grid, pts, val) {
  let y0 = 1e9, y1 = -1e9; for (const p of pts) { y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); }
  for (let y = Math.max(0, Math.floor(y0)); y < Math.min(MH, Math.ceil(y1)); y++) {
    const yy = y + 0.5, xs = [];
    for (let i = 0; i < pts.length; i++) {
      const [ax, ay] = pts[i], [bx, by] = pts[(i + 1) % pts.length];
      if ((ay <= yy) !== (by <= yy)) xs.push(ax + (yy - ay) / (by - ay) * (bx - ax));
    }
    xs.sort((a, b) => a - b);
    for (let i = 0; i + 1 < xs.length; i += 2) for (let x = Math.max(0, Math.round(xs[i])); x < Math.min(MW, Math.round(xs[i + 1])); x++) grid[y * MW + x] = val;
  }
}
const cache = {};
function chart(m) {
  if (cache[m.key]) return cache[m.key];
  const land = new Uint8Array(MW * MH), own = new Uint8Array(MW * MH), ids = Object.keys(m.zones);
  const px = l => l.map(([a, b]) => { const [x, y] = onTable(m, a, b); return [x - MX, y - MY]; });
  m.land.forEach(l => fill(land, px(l), 1)); (m.water || []).forEach(l => fill(land, px(l), 0));
  ids.forEach((id, i) => m.zones[id].forEach(l => fill(own, px(l), i + 1)));
  for (let k = 0; k < own.length; k++) if (!land[k]) own[k] = 0;
  return cache[m.key] = { land, own, ids, px };
}
const halfAt = Y => PAPER.ht + (PAPER.hb - PAPER.ht) * (Y - PAPER.t) / (PAPER.b - PAPER.t);
const inPaper = (x, y, k = 0) => { const Y = y + MY; return Y >= PAPER.t + k * 0.8 && Y < PAPER.b - k * 0.8 && Math.abs(x + MX + 0.5 - 240) < halfAt(Y) - k; };
const peek = (g, x, y) => (x < 0 || y < 0 || x >= MW || y >= MH ? 0 : g[y * MW + x]);
const NEAR = [[1, 0], [-1, 0], [0, 1], [0, -1]];

function paintMap(p, m) {
  const { R, A } = p, { land, own, px } = chart(m), ink = { land: '#b69a6c', own: '#cfb27c', coast: '#4a3830', edge: '#7c5c44', sea: '#9aa892', near: '#6f8580', line: '#87998c', ...m.ink };
  // how far each bit of sea is from land, up to 7: old maps draw lines along the coast
  const far = new Uint8Array(MW * MH).fill(9);
  for (let k = 0; k < land.length; k++) if (land[k]) far[k] = 0;
  for (let s = 1; s < 8; s++) for (let y = 0; y < MH; y++) for (let x = 0; x < MW; x++) {
    if (far[y * MW + x] === 9 && NEAR.some(([a, b]) => x + a >= 0 && x + a < MW && y + b >= 0 && y + b < MH && far[(y + b) * MW + x + a] === s - 1)) far[y * MW + x] = s;
  }
  for (let y = 0; y < MH; y++) for (let x = 0; x < MW; x++) {
    if (!inPaper(x, y)) continue;
    const X = x + MX, Y = y + MY, k = y * MW + x;
    if (!inPaper(x, y, 1)) R('#e2cd9c', X, Y);
    else if (!inPaper(x, y, 5)) R(inPaper(x, y, 4) || !inPaper(x, y, 3) ? '#cdb482' : '#5c4636', X, Y);
    else if (land[k]) {
      const o = own[k], coast = NEAR.some(([a, b]) => !peek(land, x + a, y + b));
      const edge = (peek(land, x + 1, y) && peek(own, x + 1, y) !== o) || (peek(land, x, y + 1) && peek(own, x, y + 1) !== o);
      R(coast ? ink.coast : edge ? ink.edge : o ? ink.own : ink.land, X, Y);
    } else { const d = far[k]; R(d === 1 ? ink.near : d === 3 || d === 6 ? ink.line : ink.sea, X, Y); }
  }
  for (const l of m.lines || []) {
    const q = px(l);
    for (let i = 0; i + 1 < q.length; i++) {
      const [a, b] = q[i], [c, d] = q[i + 1], n = Math.ceil(Math.max(Math.abs(c - a), Math.abs(d - b), 1));
      for (let j = 0; j <= n; j++) { const x = Math.round(a + (c - a) * j / n), y = Math.round(b + (d - b) * j / n); if (peek(land, x, y) && inPaper(x, y, 6)) R('#8c6e50', x + MX, y + MY); }
    }
  }
  for (const h of m.hills || []) {
    const [x, y] = onTable(m, ...h).map(Math.round);
    for (let i = 0; i < 4; i++) { R('#e8d6a4', x - i, y - 3 + i, i + 1); R('#94724e', x + 1, y - 3 + i, i + 1); R('#5c4236', x - i - 1, y - 3 + i); R('#5c4236', x + i + 2, y - 3 + i); } R('#5c4236', x, y - 4, 2);
  }
  if (m.extra) m.extra(p, (a, b) => onTable(m, a, b).map(Math.round));
  // the folds in the paper
  for (const u of [-0.5, 0, 0.5]) for (let Y = PAPER.t; Y < PAPER.b; Y++) { const x = Math.round(240 + u * halfAt(Y)); A('#5a4030', 0.28, x, Y); A('#fff0c8', 0.25, x + 1, Y); }
  A('#5a4030', 0.28, 111, 162, 258, 1); A('#fff0c8', 0.25, 111, 163, 258, 1);
}
// one country in color: a flat wash with a bright line just inside its border
function paintZone(p, m, id, wash, a, edge) {
  const { own, ids } = chart(m), me = ids.indexOf(id) + 1;
  for (let y = 0; y < MH; y++) for (let x = 0; x < MW; x++) {
    if (peek(own, x, y) !== me || !inPaper(x, y, 6)) continue;
    if (NEAR.some(([i, j]) => peek(own, x + i, y + j) !== me)) p.R(edge, x, y); else p.A(wash, a, x, y);
  }
}

// ---------- the room ----------
export const WOOD = ['#a87248', '#855234', '#683e2c', '#4c2c26', '#321e20', '#1e1418'], WALL = ['#5c4a3c', '#46382f', '#342a2a', '#262026', '#1a1620'], BRASS = ['#ffe6a0', '#d8a850', '#96683a', '#5a3c2c'];
// paints rows as long strips of one color: much faster than pixel by pixel
export function strips(x0, x1, y0, y1, pick, put) {
  for (let y = y0; y < y1; y++) for (let x = x0, a = x0, c = pick(x0, y); x < x1; ) { const n = ++x < x1 ? pick(x, y) : null; if (n !== c) { if (c) put(c, a, y, x - a); a = x; c = n; } }
}
// a plain table for another room. wood: 6 shades, light to dark; near(x, y): 0 in full light to 3 in the dark; edge: its far rim
export function paintTable(p, { wood = WOOD, near = () => 1, edge = BRASS[2], seed = 5, board = 37 } = {}) {
  const { R, A } = p, r = rng(seed);
  R(LINE, 0, 93, 480, 1);
  strips(0, 480, 94, 270, (x, y) => {
    const u = (x - 240) / (1 + (y - 94) * 0.0011) / board + 40, n = Math.floor(u); let i = near(x, y);
    if (u - n < 0.03) i += 2; else if ((n * seed) % 3 === 0) i += 1;
    return wood[Math.min(5, i)];
  }, R);
  for (let i = 0; i < 260; i++) A(wood[5], 0.28, r() * 480, 96 + r() * 172, 1, 4 + r() * 12);
  R(edge, 0, 94, 480, 1); R(wood[4], 0, 95, 480, 1);
}
function paintRoom(p, m, spots, spec) {
  const { R, A, E, P } = p, r = rng(7), lay = () => {
    P('#1c1016', [[120, 102], [367, 102], [384, 235], [104, 235]], 0.5); if (spec.board) spec.board.paint(p); else paintMap(p, m); paintMats(p, spots);
  };
  if (spec.room) { spec.room.paint(p); return lay(); }
  // paneled wall; the lamp lights only the middle of it, in hard steps
  const lit = (x, y) => { const d = Math.hypot((x - 240) / 1.75, y - 74); return d < 48 ? 1 : d < 84 ? 2 : d < 122 ? 3 : 4; };
  const wall = (k, x, y, w, h) => R(WALL[Math.max(0, Math.min(4, lit(x + w / 2, y + h / 2) + k))], x, y, w, h);
  strips(0, 480, 0, 96, (x, y) => WALL[lit(x, y)], R);
  for (let i = 0; i < 9; i++) { const x = 6 + i * 53; wall(1, x, 38, 46, 1); wall(1, x, 38, 1, 40); wall(-1, x + 45, 39, 1, 40); wall(-1, x, 78, 46, 1); }
  for (let x = 0; x < 480; x += 4) { wall(-1, x, 83, 4, 1); wall(1, x, 84, 4, 2); }
  // a tall window: night outside, a few far windows still lit
  R(LINE, 340, 30, 62, 58); R('#3c3032', 341, 30, 60, 57); R('#1a2440', 346, 30, 50, 52); R('#223054', 346, 30, 50, 22); R('#121a30', 346, 70, 50, 12);
  for (const [x, w, h] of [[346, 9, 14], [355, 7, 19], [362, 11, 12], [373, 6, 22], [379, 10, 15], [389, 7, 18]]) R('#0e1326', x, 82 - h, w, h);
  P('#0e1326', [[373, 60], [376, 51], [379, 60]]);
  for (const [x, y] of [[358, 68], [349, 73], [384, 72], [392, 69], [366, 75]]) R('#c89048', x, y, 1, 2);
  for (const [x, y] of [[352, 41], [364, 37], [385, 44], [391, 38]]) R('#7c8cb4', x, y);
  R('#3c3032', 370, 30, 3, 52); R('#544238', 370, 30, 1, 52); R('#3c3032', 346, 55, 50, 2); R('#544238', 341, 82, 60, 1); R(LINE, 338, 86, 66, 2);
  for (const [x, w] of [[326, 17], [399, 18]]) for (let i = 0; i < w; i++) R(['#4c2430', '#381a28', '#28121f', '#381a28'][(i >> 1) % 4], x + i, 30, 1, 60);
  // a cabinet of rolled maps in the far left corner, and a clock
  R(LINE, 12, 40, 66, 56); R(WALL[2], 13, 41, 64, 55); R(WALL[1], 13, 41, 64, 1);
  for (let j = 0; j < 3; j++) {
    R(WALL[4], 16, 45 + j * 17, 58, 14);
    for (let i = 0; i < 7; i++) { const x = 20 + i * 8 + (j * 3) % 5, y = 52 + j * 17 + (r() < 0.5 ? 1 : 0); E('#6c5a48', x, y + 1, 4, 4); E('#93805e', x, y + 0.6, 3, 3); R('#3a2e2c', x - 1, y, 2, 2); }
  }
  R(LINE, 293, 41, 22, 26); R('#5a3828', 294, 42, 20, 24); R('#7c5034', 294, 42, 20, 1); E('#c8b88c', 304, 52, 8, 8); E('#a08c68', 304, 53, 7, 6.6); E('#d8c89c', 304, 51.6, 6.6, 6.2); R(LINE, 303, 47, 1, 5); R(LINE, 304, 51, 4, 1); R(BRASS[1], 303, 63, 2, 3);
  // the table: old boards running away from us
  R(LINE, 0, 93, 480, 1);
  strips(0, 480, 94, 270, (x, y) => {
    const d = Math.hypot((x - 240) / 1.72, (y - 162) * 1.12), u = (x - 240) / (1 + (y - 94) * 0.0011) / 37 + 40, board = Math.floor(u);
    let i = d < 78 ? 0 : d < 112 ? 1 : d < 140 ? 2 : 3;
    if (u - board < 0.03) i += 2; else if ((board * 7) % 3 === 0) i += 1;
    return WOOD[Math.min(5, i)];
  }, R);
  for (let i = 0; i < 260; i++) { const x = r() * 480, y = 96 + r() * 172; A('#2a1618', 0.28, x, y, 1, 4 + r() * 12); }
  R(BRASS[2], 0, 94, 480, 1); R(WOOD[1], 70, 94, 340, 1); R(WOOD[4], 0, 95, 480, 1);
  lay();                                                                       // the map's shadow, then the map
}
// where pieces go: felt mats with a stitched edge
function paintMats({ A, P }, spots) {
  for (const s of spots) if (s.mat) {
    const [a, b, c, d] = s.mat, mat = (k, col) => P(col, [[a[0] + k, a[1] + k], [b[0] - k, b[1] + k], [c[0] - k, c[1] - k], [d[0] + k, d[1] - k]]);
    P('#1c1016', s.mat.map(([x, y]) => [x + 2, y + 3]), 0.55); mat(-1, LINE); mat(0, s.col[1]); mat(1, s.col[0]); mat(4, s.col[1]); mat(5, s.col[0]);
    const q = rng(a[0] + 3);
    for (let i = 0; i < 90; i++) { const y = a[1] + 7 + q() * (d[1] - a[1] - 14), k = (y - a[1]) / (d[1] - a[1]), x0 = a[0] + (d[0] - a[0]) * k + 7, x1 = b[0] + (c[0] - b[0]) * k - 9; A(s.col[1], 0.4, x0 + q() * (x1 - x0), y, 2, 1); }
  }
}
// a brass weight on each corner of the map, over the colors of the countries
function paintWeights({ R, A, E }) {
  for (const [x, y] of [[126, 107], [354, 107], [114, 224], [366, 224]]) {
    A('#1c1016', 0.4, x - 5, y + 4, 12, 1); E(LINE, x, y, 5, 4.4); R(LINE, x - 5, y, 10, 2); E(BRASS[2], x, y + 1, 4, 3.4); E(BRASS[1], x, y - 1, 4, 3); R(BRASS[0], x - 2, y - 3, 3, 1); R(BRASS[3], x - 1, y - 1, 2, 1);
  }
}
// the dark that closes in around the lamp's light. Bigger than the screen, because it swings with the lamp.
function paintDark({ A }) {
  const at = (x, y) => { const d = Math.hypot((x - 260) / 2, (y - 172) * 1.05); return d < 104 ? 0 : d < 116 ? 0.1 : d < 128 ? 0.2 : d < 142 ? 0.32 : 0.45; };
  strips(0, 520, 0, 290, at, (a, x, y, w) => A('#0a0718', a, x, y, w));
}
function paintLamp({ R, E, P }) { // 72 x 52, the bulb at 36, 29
  for (let i = 3; i > 0; i--) E('#ffcf80', 36, 30, 14 + i * 7, 4 + i * 5, 0.07);
  R(LINE, 34, 0, 4, 9); R('#6a5040', 35, 0, 1, 9); R('#3c2c2c', 36, 0, 1, 9); R(LINE, 31, 7, 10, 5); R(BRASS[1], 32, 8, 8, 3); R(BRASS[0], 33, 8, 2, 1); R(BRASS[2], 37, 9, 3, 2);
  P(LINE, [[31, 11], [41, 11], [62, 25], [62, 28], [10, 28], [10, 25]]); P('#2c5044', [[32, 12], [40, 12], [60, 25], [60, 26], [12, 26], [12, 25]]);
  P('#417060', [[32, 12], [35, 12], [28, 26], [13, 26], [13, 25]]); P('#6c9c84', [[32, 13], [33, 13], [22, 24], [17, 25]]); P('#1c3630', [[38, 12], [40, 12], [60, 25], [60, 26], [48, 26]]);
  R('#e8b860', 12, 26, 48, 1); R(LINE, 12, 29, 48, 1); R('#fff0c0', 13, 27, 46, 2); R('#ffd888', 13, 27, 8, 2); R('#ffd888', 51, 27, 8, 2); E('#fffbe8', 36, 30, 5, 3.4); R('#ffffff', 34, 28, 4, 3);
}

// ---------- simple flat people for other scenes ----------
// One solid part with a dark outline: paint(q, cut). After cut() paint only lands on what is already there, so shading never leaves the shape.
export function part(p, w, h, paint, line = LINE) {
  const o = document.createElement('canvas'); o.width = w; o.height = h;
  const c = o.getContext('2d'), q = painter(c); paint(q, () => { c.globalCompositeOperation = 'source-atop'; }); c.globalCompositeOperation = 'source-over';
  if (line) {
    const d = c.getImageData(0, 0, w, h).data, on = (x, y) => x >= 0 && y >= 0 && x < w && y < h && d[(y * w + x) * 4 + 3] > 0;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (!on(x, y) && (on(x - 1, y) || on(x + 1, y) || on(x, y - 1) || on(x, y + 1))) q.R(line, x, y);
  }
  p.c.drawImage(o, 0, 0);
}
// A bust, 84 x 60: the face is x 31 to 53, y 11 to 38, the eyes on y 23, the shoulders reach the bottom. Light from the left; flip: true turns it around.
//   skin, hair, brow: colors    wide: true  a broad face    old: true  lines in the face
//   body(p, part, sh): the clothes, under the head    top(p, part, sh): hair, hat, beard, glasses, over the face; mood is its 4th word
export function paintBust(p, o, mood) {
  if (o.flip) { const c = document.createElement('canvas'); c.width = 84; c.height = 60; paintBust(painter(c.getContext('2d')), { ...o, flip: false }, mood); p.c.save(); p.c.translate(84, 0); p.c.scale(-1, 1); p.c.drawImage(c, 0, 0); p.c.restore(); return; }
  const { skin } = o, s1 = sh(skin, -0.75), s2 = sh(skin, -1.5), lt = sh(skin, 0.6), ink = '#1d1118', w = o.wide ? 1 : 0, bc = o.brow || o.hair || '#241a22', { R } = p;
  o.body(p, part, sh);
  part(p, 84, 60, ({ R: q, P }, cut) => {
    q(s1, 29 - w, 22, 3, 6); q(s2, 52 + w, 22, 3, 6); q(skin, 29 - w, 23, 1, 4);
    P(skin, [[31 - w, 11], [53 + w, 11], [53 + w, 24], [52 + w, 31], [48, 36], [45, 38], [39, 38], [36, 36], [32 - w, 31], [31 - w, 24]]); cut();
    P(s1, [[48, 11], [58, 11], [58, 40], [42, 40], [46, 35], [49, 30]]); P(s2, [[52, 16], [58, 16], [58, 40], [46, 40], [50, 33]]); P(lt, [[31 - w, 18], [33, 17], [33, 23], [32, 29], [31 - w, 25]]);
    if (o.old) { q(s1, 36, 15, 10, 1); q(s1, 35, 28, 1, 3); q(s2, 48, 28, 1, 3); }
  });
  if (mood === 'glad') { R(bc, 35, 18, 4); R(bc, 34, 19, 1); R(bc, 45, 18, 4); R(bc, 49, 19, 1); R(ink, 35, 22, 3); R(ink, 34, 23); R(ink, 38, 23); R(ink, 46, 22, 3); R(ink, 45, 23); R(ink, 49, 23); }
  else {
    if (mood === 'stern') { R(bc, 34, 19, 2); R(bc, 35, 20, 4); R(bc, 48, 19, 2); R(bc, 45, 20, 4); } else { R(bc, 34, 20); R(bc, 35, 19, 4); R(bc, 49, 20); R(bc, 45, 19, 4); }
    for (const x of [34, 45]) { if (mood === 'blink') { R(s1, x, 22, 5, 2); R(ink, x, 24, 5); } else { R(ink, x, 22, 5); R('#e6dccf', x, 23, 5, 2); R(ink, x + 2, 23, 2, 2); R(x > 40 ? s2 : s1, x, 25, 5); } }
  }
  R(s1, 42, 21, 1, 6); R(lt, 41, 23, 1, 4); R(s1, 40, 28, 1); R(s2, 41, 28, 3); R(s2, 43, 27, 1);
  const lip = sh('#a8544c', -0.4);
  if (mood === 'glad') { R(ink, 37, 31, 9); R('#e6dccf', 38, 32, 7); R(lip, 39, 33, 5); } else if (mood === 'talk') { R(ink, 38, 31, 7, 3); R(lip, 39, 33, 5); } else if (mood === 'stern') { R(ink, 38, 32, 7); R(ink, 37, 33); R(ink, 45, 33); R(s1, 39, 34, 5); } else { R(ink, 38, 32, 7); R(lip, 39, 33, 5); }
  if (o.top) o.top(p, part, sh, mood);
}

// ---------- the old diplomat ---------- 84 x 60, the lamp is on our right
const SKIN = ['#f2c698', '#d49a72', '#a66a54', '#6a4244'], HAIR = ['#f4ead4', '#c8bcae', '#8c8290', '#544c62'], COAT = ['#6c6070', '#403a52', '#2a2640', '#1a1628'];
function paintMan(p, mood) {
  const { R, P } = p, up = mood === 'glad' ? -1 : 0, low = mood === 'stern' ? 1 : 0;
  // coat
  P(LINE, [[5, 60], [8, 48], [17, 41], [32, 36], [52, 36], [67, 41], [76, 48], [79, 60]]); P(COAT[2], [[6, 60], [9, 49], [18, 42], [33, 37], [51, 37], [66, 42], [75, 49], [78, 60]]);
  P(COAT[3], [[6, 60], [9, 49], [18, 42], [27, 39], [22, 47], [20, 60]]); P(COAT[1], [[52, 38], [66, 42], [75, 49], [78, 60], [66, 60], [64, 50], [56, 45]]); P(COAT[0], [[57, 39], [66, 42], [75, 49], [78, 60], [76, 60], [73, 50], [65, 44]]);
  // shirt, collar, tie, lapels and one star
  P('#d8ccb8', [[37, 38], [47, 38], [45, 60], [40, 60]]); P('#a89c98', [[37, 38], [40, 38], [42, 60], [40, 60]]);
  P(LINE, [[28, 39], [37, 38], [41, 60], [34, 60]]); P(COAT[1], [[30, 40], [36, 39], [40, 60], [35, 60]]); P(LINE, [[56, 39], [47, 38], [44, 60], [51, 60]]); P(COAT[0], [[54, 40], [48, 39], [45, 60], [50, 60]]);
  R(LINE, 38, 39, 9, 4); R('#4a2030', 39, 40, 7, 2); R('#7a3040', 43, 40, 3, 1); R('#8a7050', 42, 48); R('#8a7050', 42, 54);
  R('#8c3a3c', 57, 46, 5, 4); R(BRASS[2], 57, 51, 5, 5); R(BRASS[1], 58, 50, 3, 7); R(BRASS[1], 56, 52, 7, 3); R(BRASS[0], 59, 52, 2, 2);
  // head: a high bald forehead, white hair at the sides
  P(LINE, [[33, 3], [50, 3], [55, 8], [57, 16], [56, 28], [51, 36], [46, 39], [38, 39], [33, 36], [29, 28], [27, 16], [29, 8]]);
  P(SKIN[1], [[34, 4], [49, 4], [54, 9], [55, 17], [54, 27], [50, 35], [45, 38], [39, 38], [34, 35], [31, 27], [30, 17], [30, 9]]);
  P(SKIN[2], [[34, 4], [38, 4], [35, 12], [35, 26], [38, 38], [34, 35], [31, 27], [30, 17], [30, 9]]); P(SKIN[3], [[30, 12], [32, 10], [32, 26], [36, 36], [34, 35], [31, 27]]);
  P(SKIN[0], [[43, 5], [49, 5], [53, 10], [54, 17], [48, 17], [44, 13]]); P(SKIN[0], [[47, 23], [54, 21], [53, 27], [49, 28]]);
  R(SKIN[2], 38, 11, 11, 1); R(SKIN[2], 39, 14, 8, 1);
  P(LINE, [[27, 11], [31, 9], [33, 22], [32, 31], [28, 27], [26, 18]]); P(HAIR[2], [[28, 12], [31, 11], [32, 22], [31, 29], [29, 26], [27, 18]]); R(HAIR[3], 28, 20, 1, 7);
  P(LINE, [[53, 9], [56, 11], [58, 18], [56, 28], [52, 31], [52, 22]]); P(HAIR[0], [[54, 11], [56, 13], [57, 18], [55, 27], [53, 29], [53, 22]]); R(HAIR[1], 53, 22, 1, 7); R(HAIR[1], 55, 17, 1, 6);
  // brows, eyes, nose
  const b = 17 + up;
  if (low) { P(HAIR[1], [[34, 16], [41, 19], [41, 21], [34, 18]]); P(HAIR[0], [[45, 19], [52, 16], [52, 18], [45, 21]]); }
  else { R(HAIR[1], 34, b, 7, 2); R(HAIR[2], 34, b + 1, 2, 1); R(HAIR[0], 45, b, 7, 2); R(HAIR[1], 50, b + 1, 2, 1); }
  R(SKIN[3], 35, 20, 6, 1); R(SKIN[2], 45, 20, 6, 1);
  if (mood === 'blink') { R(SKIN[3], 35, 22, 6, 1); R(SKIN[3], 45, 22, 6, 1); }
  else {
    R('#e0d4c0', 36, 21, 4, 2 - low); R('#fff4e0', 46, 21, 4, 2 - low); R('#2a2438', 38, 21, 2, 2 - low); R('#2a2438', 47, 21, 2, 2 - low);
    if (low) { R(SKIN[3], 36, 22, 5, 1); R(SKIN[3], 46, 22, 5, 1); }
  }
  R(SKIN[2], 36, 24, 4, 1); R(SKIN[2], 46, 24, 4, 1); R(SKIN[2], 41, 19, 1, 8); P(SKIN[0], [[43, 18], [45, 18], [46, 26], [43, 27]]); R(SKIN[3], 41, 27, 5, 1); R(SKIN[1], 40, 26, 2, 1); R(SKIN[2], 46, 25, 1, 2);
  // mouth and the big white moustache
  if (mood === 'talk') R('#3a1c24', 40, 32, 7, 3); else R(SKIN[3], 40, 33, 7, 1);
  R(SKIN[2], 41, 35, 5, 1); const u = up * 2;
  P(LINE, [[43, 27], [50, 29], [54, 32 + u], [53, 34 + u], [47, 33], [43, 31], [39, 33], [33, 34 + u], [32, 32 + u], [36, 29]]);
  P(HAIR[1], [[43, 28], [37, 29], [33, 32 + u], [34, 33 + u], [39, 32], [43, 30]]); P(HAIR[0], [[43, 28], [49, 29], [53, 32 + u], [52, 33 + u], [47, 32], [43, 30]]); R(HAIR[2], 38, 31, 4, 1); R(HAIR[2], 43, 28, 1, 3);
}

// ---------- the pieces: a painted lead soldier and a tin flag on a heavy wooden block ---------- 36 x 38, the block's foot at 14, 36
const RED = '#b03a3c', BLUE = '#34508c', PALE = '#e6dcc8', GILT = '#d8b060';
const FLAGS = { // 15 x 10
  france: R => { R(BLUE, 0, 0, 5, 10); R(PALE, 5, 0, 5, 10); R(RED, 10, 0, 5, 10); },
  russia: R => { R(PALE, 0, 0, 15, 4); R(BLUE, 0, 4, 15, 3); R(RED, 0, 7, 15, 3); },
  germany: R => { R('#26222c', 0, 0, 15, 4); R(PALE, 0, 4, 15, 3); R(RED, 0, 7, 15, 3); },
  austria: R => { R(RED, 0, 0, 15, 10); R(PALE, 0, 3, 15, 4); R('#d8a850', 6, 3, 3, 4); R(RED, 7, 4, 1, 2); },
  ottoman: R => { R(RED, 0, 0, 15, 10); for (const [x, y, w] of [[5, 2, 3], [4, 3, 2], [3, 4, 2], [3, 5, 2], [4, 6, 2], [5, 7, 3], [9, 4, 1], [8, 5, 3], [9, 6, 1]]) R('#efe6d0', x, y, w); },
  britain: R => {
    R(BLUE, 0, 0, 15, 10); for (let i = 0; i < 14; i++) { const y = Math.round(i * 9 / 13); R(PALE, i, y, 2); R(PALE, 13 - i, y, 2); }
    R(PALE, 5, 0, 5, 10); R(PALE, 0, 3, 15, 4); R(RED, 6, 0, 3, 10); R(RED, 0, 4, 15, 2);
  },
};
const HATS = {
  kepi: (R, c) => { R(c, 7, 6, 5, 3); R(GILT, 7, 8, 5); R(LINE, 11, 9, 2); },
  cap: (R, c) => { R(c, 6, 7, 7, 2); R(mixc(c, '#ffffff', 0.25), 6, 7, 4); R('#3a2c28', 7, 9, 6); },
  spike: R => { R(GILT, 9, 4, 1, 2); R('#2c2a38', 7, 6, 5, 3); R('#6c6a80', 7, 6, 2); R('#2c2a38', 6, 9, 7); R(GILT, 10, 7); },
  fez: (R, c) => { R(c, 7, 5, 5, 4); R(mixc(c, '#ffffff', 0.3), 7, 5, 1, 4); R(LINE, 11, 5, 1, 3); },
};
function paintPiece(p, d) {
  const { R, P, A } = p; if (d.bare) return void d.paint(p);
  // block: top face, then the front with a brass plate
  P(LINE, [[4, 25], [24, 25], [27, 30], [27, 36], [1, 36], [1, 30]]); P('#a06a40', [[5, 26], [23, 26], [26, 31], [2, 31]]); R('#c88c54', 5, 26, 18, 1); R('#6c4230', 2, 31, 24, 4); R('#865236', 2, 31, 24, 1); R(BRASS[2], 8, 32, 12, 2); R(BRASS[1], 8, 32, 7, 1);
  if (d.paint) return void d.paint(p);
  const coat = d.coat, hi = mixc(coat, '#ffe8b8', 0.3), lo = mixc(coat, '#181028', 0.4), leg = d.legs;
  A('#20121a', 0.45, 5, 28, 17, 2);
  // the soldier: 23 high, about five heads
  R(LINE, 5, 12, 9, 10); R(LINE, 6, 21, 7, 8); R(LINE, 6, 5, 7, 8);
  R(leg, 7, 21, 2, 7); R(mixc(leg, '#181028', 0.3), 10, 21, 2, 7); R('#241a20', 7, 27, 2, 2); R('#241a20', 10, 27, 3, 2);
  R(coat, 6, 13, 7, 9); R(hi, 6, 13, 2, 8); R(lo, 11, 14, 2, 8); R('#4a3428', 6, 18, 7, 1); R(GILT, 9, 18); R(lo, 9, 14, 1, 4);
  R('#e0a880', 8, 9, 4, 4); R('#b07458', 8, 11, 1, 2); R('#3a2430', 10, 10); R('#94604c', 10, 12, 2, 1); HATS[d.hat](R, d.hatCol || lo);
  R(LINE, 13, 14, 6, 3); R(coat, 13, 14, 4, 2);
  R(LINE, 17, 0, 3, 14); R(LINE, 17, 16, 3, 13); R(BRASS[1], 18, 1, 1, 28); R(BRASS[0], 18, 0); R('#e0a880', 17, 14, 3, 2);
  // the flag, bent like tin so that it catches the light
  R(LINE, 19, 1, 17, 12); FLAGS[d.flag]((col, x, y, w = 1, h = 1) => R(col, x + 20, y + 2, w, h));
  A('#fff0c8', 0.22, 21, 2, 3, 10); A('#181028', 0.25, 26, 2, 3, 10); A('#fff0c8', 0.18, 30, 2, 2, 10); A('#181028', 0.3, 34, 2, 1, 10);
}
// the long wooden pusher: one picture for each slant, its head at the middle of the top edge
const SLANTS = 17, STEP = 0.105, PIVOT = [240, 350];
function paintStick({ R }, a) {
  const cx = 150, at = i => [Math.round(cx - Math.sin(a) * i), 3 + Math.round(Math.cos(a) * i)];
  for (let i = 0; i < 215; i++) { const [x, y] = at(i); R(LINE, x - 2, y, 5, 1); }
  for (let i = 0; i < 215; i++) { const [x, y] = at(i); R('#d09a60', x - 1, y); R('#9a6640', x, y); R('#6c4230', x + 1, y); }
  R(LINE, cx - 14, 0, 28, 6); R('#9a6640', cx - 13, 1, 26, 4); R('#d09a60', cx - 13, 1, 26, 1); R('#6c4230', cx - 13, 4, 26, 1); R(BRASS[2], cx - 3, 1, 6, 4); R(BRASS[1], cx - 3, 1, 4, 1);
}

// ---------- the two ends of the table, when a chapter has two sides ----------
const ENDS = [
  { mat: [[20, 100], [112, 100], [97, 232], [4, 232]], box: [-20, 94, 128, 150], label: [64, 109], slots: [[24, 168], [21, 198], [18, 228]] },
  { mat: [[368, 100], [460, 100], [476, 232], [383, 232]], box: [372, 94, 130, 150], label: [416, 109], slots: [[388, 168], [391, 198], [394, 228]] },
];
const START = [240, 206], HAND = [178, 108], MAN = [106, 34], AR = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };
const inBox = (b, x, y) => x >= b[0] && x < b[0] + b[2] && y >= b[1] && y < b[1] + b[3];
const nextSlot = s => s.slots[Math.min(s.n, s.slots.length - 1)];

export const KIND = {
  start(Q) {
    const { S, spec, view } = Q, m = spec.map, room = spec.room, k = 'qp_' + (spec.board || m).key, G = Q.pl = { k, pieces: [], sway: 0, swing: 0, mood: 'calm', moodTill: 0, out: 1, on: -1, jolt: -9, rock: -9, washed: {} };
    G.reach = spec.reach || [16, 456, 136, 228]; G.hand = spec.hand || HAND;
    G.spots = spec.spots.map((s, i) => ({ ...(spec.spots.length === 2 ? ENDS[i] : {}), ...s, n: 0 }));
    const add = (key, x, y) => { const o = S.add.image(x, y, key).setOrigin(0); view.add(o); return o; };
    add(canvasTex(S, k + '_room', 480, 270, p => paintRoom(p, m, G.spots, spec)), 0, 0);
    const M = G.who = { key: 'man', at: MAN, w: 84, h: 60, paint: paintMan, ...spec.man };
    for (const f of ['calm', 'blink', 'talk', 'glad', 'stern']) canvasTex(S, `qp_${M.key}_${f}`, M.w, M.h, p => M.paint(p, f));
    G.man = add(`qp_${M.key}_calm`, ...M.at);
    view.add(G.zones = S.add.container(0, 0)); if (spec.weights !== false) add(canvasTex(S, 'qp_weights', 480, 270, paintWeights), 0, 0); view.add(G.trim = S.add.graphics());
    view.add(G.pins = S.add.container(0, 0));
    for (const [s, x, y, c] of spec.names || []) view.add(Q.text(x, y, s, 13, c || '#3c2c2c'));
    view.add(G.stand = S.add.container(0, 0));                                 // everything that stands on the table
    for (let i = 0; i < SLANTS; i++) canvasTex(S, 'qp_stick' + i, 300, 222, p => paintStick(p, (i - 8) * STEP));
    G.stick = add('qp_stick8', 240, 400).setOrigin(0.5, 0);
    const light = room ? room.light : paintDark, lamp = room ? room.lamp : { key: 'lamp', w: 72, h: 52, at: [204, 33], paint: paintLamp };
    if (light) G.dark = add(canvasTex(S, room ? 'qp_dark_' + room.key : 'qp_dark', 520, 290, light), -20, -10);
    if (lamp) { G.lamp = add(canvasTex(S, 'qp_' + lamp.key, lamp.w, lamp.h, lamp.paint), ...lamp.at); G.lampX = lamp.at[0]; }
    view.add(G.over = S.add.container(0, 0));                                  // words, always over the dark
    for (const s of spec.signs || []) this.plate(Q, s);
    for (const s of G.spots) if (s.plate) this.plate(Q, s); else { G.over.add(Q.text(...s.label, s.name, 15, '#fff2d0')); if (s.sub) G.over.add(Q.text(s.label[0], s.label[1] + 12, s.sub, 13, s.col[2])); }
    // small arrows beside a piece that has not moved yet, and the word SPACE over one that can be set down
    const g = S.add.graphics(), tri = (d, c, o) => { g.fillStyle(c); for (let i = 0; i < 6; i++) g.fillRect(d * (24 + i) + o + (d < 0 ? 0 : 9), -14 - (5 - i) + o, 1, (5 - i) * 2 + 1); };
    tri(-1, 0x120a18, 1); tri(1, 0x120a18, 1); tri(-1, 0xffd75e, 0); tri(1, 0xffd75e, 0);
    G.over.add(G.hint = S.add.container(0, 0).setVisible(false)); G.hint.add(g);
    G.over.add(G.set = S.add.container(0, 0).setVisible(false)); G.set.add([S.add.rectangle(0, 0, 40, 14, 0x140c1c).setStrokeStyle(1, 0xffd75e), Q.text(0, 0, 'SPACE', 13, '#ffd75e')]);
    // the giver's words lie where the reason will come, so the eye has one place to read
    G.over.add(G.plate = S.add.container(0, 0).setVisible(false)); G.plate.add([S.add.rectangle(240, 252, 440, 30, 0x140c1c, 0.93).setStrokeStyle(1, 0xb89058), G.words = Q.text(240, 252, '', 14)]);
    for (const [z, c] of spec.washes || []) this.wash(Q, z, c);
    for (const [id, s] of spec.known || []) { this.settle(Q, this.make(Q, id), s); this.color(Q, id, s); }
  },
  // a spot's name on a small paper label
  plate(Q, s) {
    const { S } = Q, G = Q.pl, [x, y] = s.label, a = Q.text(x, y, s.name, 13, '#2c1c1c'), b = s.sub ? Q.text(x, y + 12, s.sub, 13, '#6e3a28') : null;
    const w = Math.ceil(Math.max(a.width, b ? b.width : 0)) + 8, h = b ? 27 : 15, l = Math.round(x - w / 2), t = y - 7; a.setX(l + w / 2); if (b) b.setX(l + w / 2);
    const g = S.add.graphics(); g.fillStyle(0x120a18, 0.45).fillRect(l + 2, t + 2, w, h); g.fillStyle(0x4a3028).fillRect(l - 1, t - 1, w + 2, h + 2); g.fillStyle(0xeadbb0).fillRect(l, t, w, h); g.fillStyle(0xf8eece).fillRect(l, t, w, 1);
    if (s.pin) {                                                                // the thread lies on the map, under the pieces
      const [X, Y] = s.pin, ax = Math.max(l + 4, Math.min(l + w - 4, X)), ay = Math.max(t + 4, Math.min(t + h - 4, Y)), n = Math.max(Math.abs(X - ax), Math.abs(Y - ay), 1), q = S.add.graphics();
      for (const [c, o, al] of [[0x120a18, 1, 0.35], [0xb8403c, 0, 1]]) { q.fillStyle(c, al); for (let i = 0; i <= n; i++) q.fillRect(Math.round(ax + (X - ax) * i / n), Math.round(ay + (Y - ay) * i / n) + o, 1, 1); }
      q.fillStyle(0x120a18).fillRect(X - 2, Y - 3, 5, 5); q.fillStyle(0xd8483c).fillRect(X - 1, Y - 2, 3, 3); q.fillStyle(0xffb090).fillRect(X - 1, Y - 2, 1, 1); G.pins.add(q);
    }
    G.over.add(g); G.over.add(a); if (b) G.over.add(b);
  },
  make(Q, id) {
    const { S, spec } = Q, d = spec.pieces[id], key = canvasTex(S, Q.pl.k + '_' + id, 36, 38, p => paintPiece(p, d));
    const shade = canvasTex(S, 'qp_shade', 34, 9, ({ E }) => { E('#140a14', 17, 4.5, 17, 4.5, 0.3); E('#140a14', 16, 4.5, 14, 3.4, 0.35); });
    const P = { id, d, im: S.add.image(0, 0, key).setOrigin(14 / 36, 36 / 38), sh: S.add.image(0, 0, shade), x: 0, y: 0, z: 0 };
    Q.pl.stand.add([P.sh, P.im]); Q.pl.pieces.push(P); return P;
  },
  put(P) {
    const x = Math.round(P.x), y = Math.round(P.y); P.im.setPosition(x, y - Math.round(P.z)); P.sh.setPosition(x + 2 + Math.round(P.z / 3), y - 3 + Math.round(P.z / 4));
  },
  // nearer things stand in front of farther ones
  order(G) { for (const P of [...G.pieces].sort((a, b) => a.y - b.y)) { G.stand.bringToTop(P.sh); G.stand.bringToTop(P.im); } if (G.held) { G.stand.bringToTop(G.held.sh); G.stand.bringToTop(G.held.im); } },
  // a free place at that spot, with the name beside it
  settle(Q, P, si) {
    const G = Q.pl, s = G.spots[si], [x, y] = nextSlot(s); s.n++; P.x = x; P.y = y; P.home = true; P.spot = si; this.put(P); this.order(G);
    if (s.tags !== false) G.over.addAt(Q.text(x + 25, y - 9, P.d.name.replace('-', '-\n').replace(' ', '\n'), 13, '#f3ecdc', { ox: 0, align: 'left' }).setLineSpacing(-4), 0);
  },
  // the country itself takes its side's color
  color(Q, id, si) {
    const d = Q.spec.pieces[id]; return (d.wash || (d.zone ? [[d.zone, si]] : [])).map(([z, c]) => this.wash(Q, z, c));
  },
  wash(Q, z, col) {
    const { S, spec } = Q, G = Q.pl, c = Array.isArray(col) ? col : spec.spots[col].col, n = Array.isArray(col) ? col[1] : col;
    const im = S.add.image(MX, MY, canvasTex(S, `${G.k}_z_${z}_${n}`, MW, MH, p => paintZone(p, spec.map, z, c[1], 0.78, c[3]))).setOrigin(0);
    if (G.washed[z]) G.washed[z].destroy(); G.washed[z] = im; G.zones.add(im); return im;
  },
  face(Q, mood, sec) { Q.pl.mood = mood; Q.pl.moodTill = Q.t + sec; },
  unglow(G) { if (G.glow) G.glow.destroy(); G.glow = null; },

  show(Q, it) {
    const { S, spec } = Q, G = Q.pl, d = spec.pieces[it.piece], P = G.held = this.make(Q, it.piece);
    for (const [z, c] of it.wash || []) this.wash(Q, z, c);
    [P.x, P.y] = G.hand; [G.tx, G.ty] = spec.startAt || START; G.moved = false; G.drop = null; G.openAt = Q.t; this.put(P); this.order(G);
    G.ask = spec.ask ? spec.ask(d) : 'Where does it go?'; Q.say(G.ask, '#ffd75e'); Q.fit(G.words.setText(it.clue), 420, 28, 14); G.plate.setVisible(true); this.face(Q, 'talk', 1.3); sfx.play('talk');
    this.unglow(G);
    if (d.zone) { G.glow = S.add.image(MX, MY, canvasTex(S, `${G.k}_g_${d.zone}`, MW, MH, p => paintZone(p, spec.map, d.zone, '#ffe9a8', 0.42, '#fff6cc'))).setOrigin(0); G.zones.add(G.glow); }
  },
  spotAt(Q) { const G = Q.pl, P = G.held; return P ? G.spots.findIndex(s => inBox(s.box, P.x, P.y)) : -1; },
  key(Q, code) {
    const G = Q.pl; if (!G.held || G.drop) return;
    if (AR[code]) { G.tx += AR[code][0] * 14; G.ty += AR[code][1] * 9; if (!G.moved) Q.say(G.ask, '#ffd75e'); G.moved = true; }
    else if (code === 'Space' || code === 'Enter') {
      const i = this.spotAt(Q);
      if (i < 0) { G.rock = Q.t; G.moved = false; sfx.play('tick'); Q.say(Q.spec.nudge || 'Push it to one side first, with the arrow keys.', '#e8a898'); return; }
      G.drop = { i, t: 0, x: G.held.x, y: G.held.y, to: nextSlot(G.spots[i]) }; sfx.play('whoosh');
    }
  },
  land(Q) {
    const G = Q.pl, P = G.held, i = G.drop.i, it = Q.item, ok = i === it.spot; G.drop = null; G.held = null; P.z = 0; this.put(P); this.order(G);
    sfx.play('drum'); sfx.play('crack'); G.swing = (i ? 1 : -1) * 26; G.jolt = Q.t; this.dust(Q, P.x, P.y); G.plate.setVisible(false); this.unglow(G);
    if (ok) { this.settle(Q, P, i); this.flash(Q, this.color(Q, it.piece, i)); this.face(Q, it.grave ? 'calm' : 'glad', 9); }
    else {
      // the first time it goes back to the giver; the second time it is slid over to where it belongs
      this.face(Q, 'stern', 9); P.bad = Q.t;
      Q.later(0.8, () => {
        if (it.back) this.glide(P, nextSlot(G.spots[it.spot]), 0.8, 0, () => { sfx.play('drum'); this.settle(Q, P, it.spot); this.flash(Q, this.color(Q, it.piece, it.spot)); if (Q.phase === 'done') this.march(Q, P); });
        else this.glide(P, G.hand, 0.7, 0, () => { P.im.destroy(); P.sh.destroy(); G.pieces.splice(G.pieces.indexOf(P), 1); });
      });
    }
    Q.answer(ok, it.why);
  },
  glide(P, to, sec, hop, then) { P.glide = { x: P.x, y: P.y, to, t: 0, sec, hop, then }; },
  flash(Q, im) { if (Array.isArray(im)) return im.forEach(z => this.flash(Q, z)); if (im && im.active) { im.setAlpha(0); Q.tween({ targets: im, alpha: 1, duration: 130, yoyo: true, repeat: 1, onComplete: () => im.active && im.setAlpha(1) }); } },
  dust(Q, x, y) {
    for (let i = 0; i < 10; i++) {
      const s = i % 2 ? 1 : -1, d = Q.S.add.rectangle(Math.round(x + s * 13), Math.round(y - 1), 2, i % 3 ? 1 : 2, i % 3 ? 0xc8a878 : 0xf0d8a0).setOrigin(0); Q.pl.stand.add(d);
      Q.tween({ targets: d, x: x + s * (17 + i * 2.4), y: y - 2 - (i * 5) % 7, alpha: 0, duration: 260 + i * 24, ease: 'Quad.easeOut', onComplete: () => d.destroy() });
    }
  },

  tick(Q, dt) {
    const G = Q.pl, t = Q.t; let P = G.held;
    if (P && G.drop) {
      // lifted a little, then slammed down
      const D = G.drop; D.t += dt; const q = Math.min(1, D.t / 0.24), h = Math.min(1, q * 1.25);
      P.x = D.x + (D.to[0] - D.x) * h; P.y = D.y + (D.to[1] - D.y) * h; P.z = 15 * (q < 0.6 ? Math.sin(q / 0.6 * Math.PI / 2) : 1 - ((q - 0.6) / 0.4) ** 2); this.put(P); if (q >= 1) { this.land(Q); P = null; }
    } else if (P) {
      if (Q.phase === 'open') for (const c in AR) if (Q.keys[c] && G.moved) { G.tx += AR[c][0] * 165 * dt; G.ty += AR[c][1] * 105 * dt; }
      const B = G.reach; G.tx = Math.max(B[0], Math.min(B[1], G.tx)); G.ty = Math.max(B[2], Math.min(B[3], G.ty)); const e = 1 - Math.exp(-11 * dt), r = t - G.rock;
      P.x += (G.tx - P.x) * e; P.y += (G.ty - P.y) * e; P.z = r < 0.25 ? 3 * Math.abs(Math.sin(r / 0.25 * Math.PI * 2)) : 0; this.put(P);
    }
    // the pusher follows the piece, and is drawn back when there is nothing to push
    const on = P && t - G.openAt > 0.35; if (on) { G.hx = P.x; G.hy = P.y; }
    G.out = Math.max(0, Math.min(1, G.out + (on ? -dt : dt) * 3.4)); G.stick.setVisible(G.out < 1);
    if (G.out < 1) { const a = Math.atan2(G.hx - PIVOT[0], PIVOT[1] - G.hy), i = Math.max(0, Math.min(SLANTS - 1, Math.round(a / STEP) + 8)), o = G.out * G.out * 200; G.stick.setTexture('qp_stick' + i).setPosition(Math.round(G.hx - Math.sin(a) * o), Math.round(G.hy + Math.cos(a) * o)); }
    for (const p of [...G.pieces]) {
      if (p.glide) {
        const g = p.glide; g.t = Math.min(1, g.t + dt / g.sec); const q = g.t * g.t * (3 - 2 * g.t); p.x = g.x + (g.to[0] - g.x) * q; p.y = g.y + (g.to[1] - g.y) * q; p.z = Math.sin(g.t * Math.PI) * g.hop; this.put(p);
        if (g.t >= 1) { p.glide = null; if (g.then) g.then(); }
      } else if (p.bad) { const q = t - p.bad; p.im.x = Math.round(p.x + (q < 0.5 ? Math.sin(q * 44) * 2 * (1 - q * 2) : 0)); if (q > 0.5) p.bad = 0; }
    }
    // the place under the piece lights up
    const s = G.drop ? G.on : this.spotAt(Q); if (s !== G.on) { G.on = s; G.trim.clear(); if (G.hover) G.hover.destroy(); G.hover = null; if (s >= 0) { this.under(Q, G.spots[s]); sfx.play('tick'); } }
    G.set.setVisible(!!P && !G.drop && s >= 0); G.hint.setVisible(!!P && !G.moved && t - G.openAt > 0.6 && t % 0.9 < 0.62);
    if (P) { G.set.setPosition(Math.round(Math.max(24, Math.min(456, P.x + 4))), Math.round(P.y - 45)); G.hint.setPosition(Math.round(P.x), Math.round(P.y)); }
    if (G.glow) G.glow.setAlpha(t % 1 < 0.5 ? 1 : 0.55);
    // the lamp swings, and its light with it
    G.swing += (-G.sway * 38 - G.swing * 1.7) * dt; G.sway += G.swing * dt; const w = Math.round(G.sway), j = t - G.jolt; if (G.lamp) { G.lamp.x = G.lampX + w; if (G.dark) G.dark.x = -20 + w * 2; } Q.view.y = j < 0.05 ? 2 : j < 0.1 ? 1 : 0;
    // the giver talks, nods, frowns, blinks
    if (t > G.moodTill) G.mood = 'calm'; let f = G.mood; if (f === 'talk' && t % 0.26 < 0.12) f = 'calm'; if (f === 'calm' && t % 3.7 < 0.13) f = 'blink';
    const dy = (G.mood === 'glad' ? t % 0.7 < 0.35 : t % 4 < 2) ? 1 : 0; const M = G.who; G.man.setTexture(`qp_${M.key}_${f}`).setPosition(M.at[0] + (G.mood === 'stern' && t % 0.6 < 0.3 ? 1 : 0), M.at[1] + dy).setCrop(0, 0, M.w, M.h - dy);
  },
  under(Q, s) {
    if (!s.zone) return this.edge(Q.pl.trim, s);
    const G = Q.pl; G.hover = Q.S.add.image(MX, MY, canvasTex(Q.S, `${G.k}_g_${s.zone}`, MW, MH, p => paintZone(p, Q.spec.map, s.zone, '#ffe9a8', 0.42, '#fff6cc'))).setOrigin(0); G.zones.add(G.hover);
  },
  edge(g, s) {
    const b = s.box, q = s.mat || [[b[0], b[1]], [b[0] + b[2], b[1]], [b[0] + b[2], b[1] + b[3]], [b[0], b[1] + b[3]]]; g.fillStyle(0xffd75e);
    for (let i = 0; i < 4; i++) { const [a, y] = q[i], [c, d] = q[(i + 1) % 4], n = Math.max(Math.abs(c - a), Math.abs(d - y)); for (let j = 0; j <= n; j++) g.fillRect(Math.round(a + (c - a) * j / n) - (i === 1 ? 2 : 0), Math.round(y + (d - y) * j / n) - (i === 2 ? 2 : 0), i % 2 ? 2 : 1, i % 2 ? 1 : 2); }
  },

  march(Q, p) {
    const G = Q.pl; if (!p.d.at && !p.d.stand) return;
    const [x, y] = p.d.stand || onTable(Q.spec.map, ...p.d.at); G.stand.bringToTop(p.sh); G.stand.bringToTop(p.im); this.glide(p, [x, y], 0.5, 18, () => { sfx.play('drum'); this.dust(Q, x, y); this.order(G); });
  },
  // every piece marches onto the map, to where it really is, and the borders flare
  done(Q) {
    const G = Q.pl; G.plate.setVisible(false); this.face(Q, Q.spec.grave ? 'calm' : 'glad', 99); G.swing = 20; let i = 0;
    for (const p of G.pieces.filter(q => (q.d.at || q.d.stand) && q.home).sort((a, b) => b.spot - a.spot)) {
      Q.later(0.12 + i++ * 0.16, () => this.march(Q, p));
    }
    Q.later(0.7 + i * 0.16, () => { G.zones.each(z => this.flash(Q, z)); G.jolt = Q.t; });
  },
  robot(Q, right) {
    const G = Q.pl, P = G && G.held; if (!P || G.drop || Q.t - G.openAt < 0.8) return null;
    const s = right ? Q.item.spot : (Q.item.spot + 1) % G.spots.length; if (this.spotAt(Q) === s) return 'Space';
    const b = G.spots[s].box, dx = b[0] + b[2] / 2 - P.x, dy = b[1] + b[3] / 2 - P.y; return Math.abs(dx) > Math.min(14, b[2] / 2) ? (dx < 0 ? 'ArrowLeft' : 'ArrowRight') : dy < 0 ? 'ArrowUp' : 'ArrowDown';
  },
};

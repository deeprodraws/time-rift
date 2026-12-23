// The camel: a saddled dromedary, one hump, for Mali, Cairo and the Sudan.
// It paces like a real one: both legs on one side swing forward together, so the
// body rides highest as the free pair passes (frames 2 and 4) and the head nods.
import { brush, finish, ramp, mix, hex, riderLeg } from './brush.js';

const COAT = ramp('#cf9c5c'), WOOL = ramp('#8e5c36'), PALE = ramp('#e2bd86'), PAD = ramp('#7a5442'),
  LEATHER = ramp('#7c4a2a'), GOLD = ramp('#eab23c'), INK = hex('#170f1e'), GLINT = hex('#fdf8e8'),
  RED = ramp('#b8303a'), BLUE = ramp('#2c4c86'), CREAM = ramp('#ecd6a4');
const dim = (r, k) => r.map(c => mix(c, hex('#221430'), k));
const FAR = dim(COAT, 0.34), FARPAD = dim(PAD, 0.3), LINE = mix(COAT[0], INK, 0.7);

const RISE = [0, 0, 1, 0, 1];       // body height in each frame, the rider's bob too
const NOD = [0, 1, 0, 1, 0];        // the head dips as the feet land
const SWAY = [0, 1, 0, -1, 0];      // the roll of the pace, seen from front and back

// Recolour the last shape laid at (sx, sy) by its own rows and columns.
function weave(b, sx, sy, f) {
  const part = b.px[sy * b.w + sx].part;
  b.px.forEach((q, i) => { if (q && q.part === part) q.c = f(i % b.w, Math.floor(i / b.w), q.c); });
}
// One thread of the blanket: v rows down from the top edge, u columns along.
function thread(u, v, last) {
  if (v >= last) return GOLD[2];
  if (v === last - 1) return BLUE[1];
  const z = ((u % 4) + 4) % 4;
  if (v === last - 2 || v === last - 3) return (v === last - 2) === (z % 2 === 0) ? CREAM[3] : BLUE[2];
  if (v === last - 4) return BLUE[1];
  if (v === last - 7) return z === 1 ? GOLD[3] : RED[2];
  if (v === last - 6 || v === last - 8) return z === 1 ? RED[2] : z === 3 ? RED[1] : RED[2];
  return v < 3 ? RED[3] : RED[2];
}
const tassel = (b, x, y, dx, r = RED) => {
  b.dot(GOLD[3], x, y); b.dot(r[2], x + (Math.abs(dx) > 1 ? Math.sign(dx) : 0), y + 1); b.dot(r[1], x + dx, y + 2);
};

// A rein one pixel thick.
const cord = (b, x0, y0, x1, y1) => {
  const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0));
  for (let i = 0; i <= n; i++) b.dot(RED[1], x0 + (x1 - x0) * i / n, Math.round(y0 + (y1 - y0) * i / n));
};

// ---------------------------------------------------------------- the side view

const HIND = [15, 34], FORE = [37, 35];     // hip and shoulder
// [hock, hind foot, knee, forefoot] for a pair that is standing, forward, planted under, back, or swinging through
const PAIR = {
  stand: [[13, 44], [15, 54], [37, 44], [37, 54]],
  fwd: [[17, 44], [22, 54], [41, 43], [45, 54]],
  under: [[13, 44], [15, 54], [37, 44], [37, 54]],
  back: [[10, 43], [7, 53], [35, 44], [30, 54]],
  swing: [[15, 43], [13, 50], [42, 42], [38, 49]]
};
const PACE = [['stand', 'stand'], ['fwd', 'back'], ['under', 'swing'], ['back', 'fwd'], ['swing', 'under']];  // [near, far]

function pairLegs(b, r, pad, pose, dx, oy) {
  const [hk, hf, kn, ff] = PAIR[pose].map(([x, y]) => [x + dx, y]);
  const one = (top, joint, foot, thick) => {
    b.limb(r, top[0] + dx, top[1] + oy, thick, joint[0], joint[1], 0.9);
    b.limb(r, joint[0], joint[1], 0.9, foot[0], foot[1] - 2, 0.6, 0.05, false);
    b.oval(r, joint[0], joint[1], 1.3, 1.3, 0.1, false);                 // knobbly joint
    b.dot(r[2], foot[0] - 1, foot[1] - 1, 4, 1); b.dot(r[3], foot[0], foot[1] - 1, 2, 1);
    b.dot(pad[2], foot[0] - 2, foot[1], 6, 1); b.dot(pad[1], foot[0] - 2, foot[1], 2, 1);   // broad flat foot
  };
  one(HIND, hk, hf, 3.2); one(FORE, kn, ff, 2);
}

function sideView(f) {
  const b = brush(62, 57), oy = -RISE[f], ny = oy + NOD[f], [near, far] = PACE[f];
  pairLegs(b, FAR, FARPAD, far, 4, oy);
  // thin tail with a dark tuft
  const tx = [0, -1, 1, 2, 1][f];
  b.limb(COAT, 8, 31 + oy, 0.7, 4 + tx, 39 + oy, 0.3);
  b.limb(WOOL, 4 + tx, 40 + oy, 1.1, 3 + tx, 43 + oy, 0.6, 0, false);
  // barrel, tucked belly, rump and chest
  b.oval(COAT, 26, 33 + oy, 14, 5, -0.06);
  b.oval(COAT, 12.5, 34 + oy, 5.2, 4.8, 0.02, false);
  b.oval(COAT, 38, 34 + oy, 5, 5.2, -0.02, false);
  // the hump
  b.oval(COAT, 25, 30 + oy, 10.4, 9, 0.08);
  for (const [x, y] of [[17, 25], [16, 28], [33, 25], [34, 28]]) b.dot(WOOL[3], x, y + oy, 1, 2);   // shaggy wool
  pairLegs(b, COAT, PAD, near, 0, oy);
  // blanket
  b.poly(RED[2], [[19, 21.5 + oy], [31, 21.5 + oy], [32, 27 + oy], [33, 36 + oy], [18, 36 + oy], [19, 27 + oy]], true);
  weave(b, 25, 30 + oy, (x, y) => { const c = thread(x, y - 22 - oy, 13); return x > 31 ? mix(c, INK, 0.2) : c; });
  for (let i = 0; i < 5; i++) tassel(b, 19 + i * 3, 36 + oy, [0, -1, 0, 1, 0][f], i % 2 ? BLUE : RED);
  // saddle
  b.limb(LEATHER, 19, 22 + oy, 1.3, 31, 22 + oy, 1.3);
  b.limb(LEATHER, 18, 21 + oy, 1.1, 17, 17 + oy, 0.9, 0.1); b.dot(GOLD[3], 17, 16 + oy);
  b.limb(LEATHER, 31, 21 + oy, 1.1, 33, 17 + oy, 0.7, 0.15); b.dot(GOLD[3], 33, 16 + oy);

  b.front(true);
  riderLeg(b, [25, 22 + oy], [30.5, 25.5 + oy], [29, 31 + oy], 2, 0.85);
  // the S of the neck: down out of the chest, then up
  b.limb(COAT, 40, 33.5 + oy, 3.8, 46, 33.5 + oy, 2.8, 0);
  b.limb(COAT, 46, 33.5 + oy, 2.8, 50, 26 + ny, 2, 0.02, false);
  b.limb(COAT, 50, 26 + ny, 2.2, 50, 17 + ny, 1.9, 0.06, false);
  for (const [x, y] of [[43, 36], [45, 36], [47, 35], [49, 33]]) b.dot(WOOL[2], x, y + oy, 1, 2);     // beard under the bend
  // head: small, level, nose in the air
  b.oval(COAT, 51, 15.5 + ny, 2.8, 2.6, 0.08);
  b.limb(COAT, 52, 15.5 + ny, 2.3, 57, 16.5 + ny, 1.7, 0.1, false);
  b.oval(PALE, 57.5, 17 + ny, 1.9, 2, 0.05, false);
  b.limb(WOOL, 49, 12.5 + ny, 1.1, 51, 12 + ny, 0.8, 0.1);        // crown tuft
  b.limb(COAT, 48.5, 14 + ny, 0.8, 47, 12 + ny, 0.4, 0.1);        // ear
  b.dot(COAT[4], 52, 13 + ny, 3, 1); b.dot(WOOL[2], 52, 14 + ny, 3, 1); b.dot(INK, 52, 15 + ny, 3, 1);  // heavy lid
  b.dot(INK, 58, 16 + ny); b.dot(WOOL[0], 55, 18 + ny, 4, 1); b.dot(PALE[1], 58, 19 + ny);
  // halter and rein
  b.dot(RED[2], 56, 15 + ny, 1, 4); b.dot(RED[2], 51, 17 + ny, 5, 1); b.dot(GOLD[3], 56, 18 + ny);
  cord(b, 54, 19 + ny, 44, 25 + oy); cord(b, 43, 25 + oy, 32, 20 + oy);
  b.dot(BLUE[2], 48, 21 + ny, 5, 1); tassel(b, 50, 22 + ny, [0, -1, 0, 1, 0][f]);
  return b;
}

// ---------------------------------------------------------------- front and back
// Both are 44 wide with the middle between columns 21 and 22.

// How high each foot is lifted: [the camel's right, its left]. Its right is on our left from the front.
const LIFTS = [[0, 0], [0, 1], [0, 4], [1, 0], [4, 0]];

// A long leg head on: thigh, knobbly knee, thin cannon, broad two-toed foot.
// x is the left of the cannon's two columns, s the side of the camel it is on.
function post(b, x, s, top, lift) {
  const foot = 54 - lift, knee = Math.round((top + foot) / 2), out = lift > 1 ? s : 0, r = COAT, hi = s < 0 ? 3 : 2;
  b.limb(r, x + 0.5 - s * 0.3, top, 1.6, x + 0.5 + out, knee, 0.7, s < 0 ? 0.1 : -0.05);
  b.dot(r[hi], x + out - (s < 0 ? 1 : 0), knee, 2, 3); b.dot(r[hi - 1], x + 1 + out, knee, s < 0 ? 1 : 2, 3);
  b.dot(r[1], x + out, knee + 2, 2, 1);
  b.dot(r[hi], x, knee + 3, 1, foot - knee - 4); b.dot(r[hi - 1], x + 1, knee + 3, 1, foot - knee - 4);
  b.dot(r[hi], x - 1, foot - 1, 4, 1); b.dot(r[1], x + (s < 0 ? 0 : 1), foot - 1);
  b.dot(PAD[3], x - 1, foot, 2, 1); b.dot(PAD[2], x + 1, foot, 2, 1); b.dot(PAD[2], s < 0 ? x - 2 : x + 3, foot);
}
function riderLegs(b, hip) {
  for (const s of [-1, 1]) {
    const X = v => Math.round(21.5 + s * v);
    riderLeg(b, [X(5.5), hip], [X(9.5), hip + 4], [X(10.5), hip + 10], 0, 0.5);
  }
}
// The blanketed hump: a dome, with the weave running over it.
function dome(b, oy, bottom, sw) {
  b.poly(RED[2], [[16, 23 + oy], [27, 23 + oy], [30.6, 26 + oy], [32.6, 30 + oy], [34.6, bottom + oy + 1], [8.4, bottom + oy + 1], [10.4, 30 + oy], [12.4, 26 + oy]], true);
  weave(b, 21, bottom - 2 + oy, (x, y) => {
    const c = thread(x < 22 ? 21 - x : x - 22, y - 23 - oy, bottom - 23);
    return x > 27 ? mix(c, INK, 0.22) : x < 14 ? mix(c, CREAM[4], 0.1) : c;
  });
  for (const x of [9, 12, 15, 28, 31, 34]) tassel(b, x, bottom + 1 + oy, sw, x % 2 ? RED : BLUE);
}

// The head from the front, turned a little: small ears out sideways, a woolly
// crown, eyes at the very sides under heavy lids, a narrow nose, a cleft lip.
const FACE = [
  'oo..ottto.oo',
  'ohootTTTtoso',
  '.oshlttTsso.',
  '..olhbbbso..',
  '.oHHhbbbHHo.',
  '.oDDDbbDDDo.',
  '.oeGebbeGeo.',
  '..oolbbsoo..',
  '...olbbso...',
  '..oqqzzzpo..',
  '..oqnzznpo..',
  '..oqzkkzpo..',
  '..oqkzzkpo..',
  '..okqzzpko..',
  '...oqzzpo...',
  '....oooo....'
];

function downView(f) {
  const b = brush(44, 57), oy = -RISE[f], ny = oy + NOD[f], sw = SWAY[f], [ll, lr] = LIFTS[f];
  b.oval(FAR, 21.5, 34 + oy, 10, 7, 0.06);
  dome(b, oy, 36, sw);
  post(b, 17, -1, 39 + oy, ll); post(b, 25, 1, 39 + oy, lr);
  b.rim(0.5);
  b.oval(COAT, 21.5, 38 + oy, 6.4, 5.4, 0.04);           // chest
  for (const [x, y] of [[19, 40], [20, 41], [22, 41], [24, 40]]) b.dot(WOOL[2], x, y + oy, 1, 2);
  b.front(true);
  riderLegs(b, 24 + oy);
  // The neck dips out of the chest and rises beside the rider, so the camel's
  // head never hides him and its long S shows even from the front.
  b.rim(0.6);
  b.limb(COAT, 22.5, 38 + oy, 3.8, 30, 36 + oy, 3, 0.04, false);
  b.limb(COAT, 30, 36 + oy, 3, 35, 29 + ny, 2.3, 0.04, false);
  b.limb(COAT, 35, 29 + ny, 2.3, 35 + sw * 0.5, 19 + ny, 1.9, 0.06, false);
  for (const [x, y] of [[27, 39], [29, 39], [31, 38], [33, 36]]) b.dot(WOOL[2], x, y + oy, 1, 2);
  b.dot(BLUE[2], 33, 26 + ny, 5, 1); b.dot(GOLD[3], 35, 26 + ny); tassel(b, 35, 27 + ny, sw);
  b.rim(0.7);
  b.stamp(FACE, {
    o: LINE, s: COAT[1], b: COAT[2], l: COAT[3], h: COAT[4], H: COAT[4], t: WOOL[2], T: WOOL[1], D: WOOL[2],
    e: INK, G: GLINT, q: PALE[4], z: PALE[3], p: PALE[1], n: INK, k: WOOL[2]
  }, 30 + sw, 10 + ny);
  b.rim();
  b.dot(RED[2], 34 + sw, 18 + ny, 4, 1);                 // halter
  return b;
}

function upView(f) {
  const b = brush(44, 57), oy = -RISE[f], ny = oy + NOD[f], sw = SWAY[f], [lr, ll] = LIFTS[f];
  // neck and head going away, turned a little to the left of the rider
  b.limb(COAT, 18, 28 + oy, 3, 10, 24 + ny, 2.2, -0.05);
  b.limb(COAT, 10, 24 + ny, 2.2, 8, 15 + ny, 1.7, 0, false);
  b.oval(COAT, 7.5, 13 + ny, 2.6, 2.5, 0.08);
  b.limb(COAT, 6, 13.5 + ny, 1.8, 3, 14.5 + ny, 1.3, 0.1, false);
  b.dot(PALE[3], 2, 14 + ny, 1, 2); b.dot(WOOL[0], 2, 16 + ny, 2, 1);
  b.limb(WOOL, 7, 10.5 + ny, 1, 9, 11.5 + ny, 0.8, 0.1);
  b.dot(COAT[3], 10, 12 + ny); b.dot(COAT[1], 10, 13 + ny);
  b.dot(INK, 5, 13 + ny, 2, 1); b.dot(COAT[4], 5, 12 + ny, 2, 1); b.dot(RED[2], 4, 14 + ny, 1, 2);
  b.dot(BLUE[2], 7, 18 + ny, 4, 1);
  b.oval(COAT, 21.5, 34 + oy, 10, 7, 0.02);
  b.front(true);
  dome(b, oy, 34, sw);
  riderLegs(b, 24 + oy);
  post(b, 17, -1, 40 + oy, ll); post(b, 25, 1, 40 + oy, lr);
  // two lean haunches, the nearest thing to us
  b.rim(0.5);
  b.oval(COAT, 18.4, 38 + oy, 4.2, 4.8, 0.2); b.oval(COAT, 24.6, 38 + oy, 4.2, 4.8, 0.04);
  b.rim(0.8);
  b.limb(COAT, 21.5, 36 + oy, 0.7, 21.5 + sw, 43 + oy, 0.4, 0.1);
  b.limb(WOOL, 21.5 + sw, 43 + oy, 1.4, 21.5 + sw * 2, 47 + oy, 0.7, 0);
  b.rim();
  return b;
}

export default {
  size: { side: [62, 57], down: [44, 57], up: [44, 57] },
  frames: 5,                                      // 0 stands, 1 to 4 are one pacing stride
  beat: 130,
  lift: { side: 26, down: 25, up: 25 },
  seat: { side: -6, down: 0, up: 0 },
  bob: f => RISE[f],
  shadow: { side: 2.9, down: 1.7, up: 1.7 },
  draw: (face, f) => finish(face === 'down' ? downView(f) : face === 'up' ? upView(f) : sideView(f))
};

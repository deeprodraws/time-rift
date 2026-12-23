// The rickshaw (jinrikisha) of 1890 Tokyo and 1920s China: a light black lacquer
// cart on two tall wheels, with the hood folded back, and a puller running
// between the shafts.
//
// Wheels are thin, and finish() would outline every spoke until the wheel was a
// solid plate, so the spokes are painted after it, straight into the buffers.
import { brush, finish, ramp, mix, hex } from './brush.js';

const SIZE = { side: [74, 56], down: [46, 60], up: [46, 64] };

const DUSK = hex('#221430'), INK = hex('#170f1e');
const LACQ = ramp('#3a3040'), RED = ramp('#b8282e'), GOLD = ramp('#e2a93a'), RUG = ramp('#3f8580'), HOOD = ramp('#4c4456'),
  WOOD = ramp('#7a3a2a'), COAT = ramp('#34549c'), TROU = ramp('#3c4260'), SKIN = ramp('#d39a6c'), STRAW = ramp('#d8b25e'),
  HAIR = ramp('#2c2230'), SASH = ramp('#e4dccb');
const dim = r => r.map(c => mix(c, DUSK, 0.38));

// ---------------------------------------------------------------- thin things

// Paint single pixels after the outline. How: 'over' covers what is there (in
// both layers), 'under' only fills empty pixels of the base.
function paint(d, cells, how) {
  for (const [x0, y0, c, a = 255] of cells) {
    const x = Math.round(x0), y = Math.round(y0), i = (y * d.w + x) * 4;
    if (x < 0 || y < 0 || x >= d.w || y >= d.h || (how === 'under' && d.base[i + 3])) continue;
    d.base.set([c[0], c[1], c[2], a], i);
    if (how === 'over') d.top.set([c[0], c[1], c[2], a], i);
  }
}

// A wheel seen from the side: dark tyre, red rim, thin spokes with daylight between.
function wheel(cx, cy, r, turn) {
  const out = [], n = 8;
  for (let i = 0; i < n; i++) {
    const a = turn + i * Math.PI * 2 / n;
    for (let t = 2; t < r - 1; t += 0.5) out.push([cx + Math.cos(a) * t, cy + Math.sin(a) * t, Math.sin(a) < 0.1 ? GOLD[2] : GOLD[1]]);
  }
  for (let y = -r - 1; y <= r + 1; y++) for (let x = -r - 1; x <= r + 1; x++) {
    const q = Math.hypot(x, y), lit = -x - y > r * 0.7;
    if (q <= r + 0.4 && q > r - 0.7) out.push([cx + x, cy + y, lit ? HOOD[1] : INK]);
    else if (q <= r - 0.7 && q > r - 1.7) out.push([cx + x, cy + y, lit ? RED[3] : x + y > r * 0.7 ? RED[1] : RED[2]]);
    else if (q <= 2.3) out.push([cx + x, cy + y, q > 1.5 ? INK : x + y < 0 ? GOLD[4] : GOLD[2]]);
  }
  return out;
}

// A wheel seen edge on. The marks on the tyre run down (or up) as it turns.
function edgeWheel(b, x, top, bottom, side, f, dir) {
  b.rim(0.6);
  b.limb(LACQ, x, top + 1, 0.9, x, bottom - 1, 0.9, side < 0 ? 0.1 : -0.1);
  b.rim();
  for (let y = top + 1; y < bottom; y++) {
    b.dot(side < 0 ? RED[2] : RED[1], x - side, y);
    if (((y - dir * f) % 4 + 4) % 4 === 0) b.dot(HOOD[3], x, y);
  }
  b.dot(GOLD[3], x + side, (top + bottom) / 2 - 1, 1, 3);      // hub cap
}

// The cart's own soft shadow, for the views where it stands off the map position.
function ground(d, cx, cy, rx, ry) {
  const out = [];
  for (let y = -ry; y <= ry; y++) for (let x = -rx; x <= rx; x++)
    if ((x / rx) ** 2 + (y / ry) ** 2 <= 1) out.push([cx + x, cy + y, [20, 10, 40], 77]);
  paint(d, out, 'under');
}

// ---------------------------------------------------------------- the puller

// Each stride: [knee, foot] measured from the hip, for a man facing right.
const STAND = [[[-1, 7], [-2, 13]], [[2.5, 7], [3, 13]]];
const REACH = [[5, 5], [7.5, 12]], PUSH = [[-1.5, 7], [-8, 10]], HOLD = [[1.5, 7], [-1, 13]], PASS = [[6, 4.5], [2.5, 9]];
const RUN = [STAND, [REACH, PUSH], [HOLD, PASS], [PUSH, REACH], [PASS, HOLD]];   // [near, far]

function runLeg(b, hx, hy, [knee, foot], far) {
  const t = far ? dim(TROU) : TROU, s = far ? dim(STRAW) : STRAW, sock = far ? dim(SASH) : SASH;
  const back = foot[0] < -4;
  b.limb(t, hx, hy, 2.4, hx + knee[0], hy + knee[1], 1.8);
  b.limb(t, hx + knee[0], hy + knee[1], 1.7, hx + foot[0], hy + foot[1] - 1, 1, 0.05, false);
  const x = Math.round(hx + foot[0]), y = Math.round(hy + foot[1]);
  if (back) { b.dot(sock[2], x - 1, y - 1, 2, 2); b.dot(s[2], x - 2, y, 1, 3); }
  else { b.dot(sock[2], x - 1, y - 1, 3, 1); b.dot(s[3], x - 1, y, 4, 1); }
}

const LEGEND = {
  h: HAIR[1], H: HAIR[3], s: SKIN[3], S: SKIN[4], d: SKIN[2], D: SKIN[1], e: INK, y: STRAW[3], Y: STRAW[4], z: STRAW[2], k: STRAW[1], K: STRAW[0]
};
const HEAD_SIDE = [
  '....yYy.....',
  '..yYYYyzz...',
  '.yYYyyyzzzk.',
  'zzyyyyzzzkkk',
  '..KhDDDDDK..',
  '..hhdsses...',
  '..hdDsssss..',
  '...ddsssd...',
  '....Ddsd....'
];
const HEAD_DOWN = [
  '....yYyz....',
  '..yYYYyyzz..',
  '.yYYyyyyzzk.',
  'zyyyyyyzzzkk',
  '..hDDDDDDh..',
  '..hsesseDh..',
  '..dSsssddD..',
  '...sdDdsd...',
  '....sdDD....'
];
const HEAD_UP = [
  '....yYyz....',
  '..yYYYyyzz..',
  '.yYYyyyyzzk.',
  'zyyyyyyzzzkk',
  '..KhhhhhhK..',
  '..HhhhhhhD..',
  '..dhhhhhhD..',
  '...hhhhhh...',
  '....dDDD....'
];

// The puller head on or from behind. Lit from the left. G is the ground row.
const KICK = [[0, 0], [0, 6], [0, 4], [6, 0], [4, 0]];   // how far each foot is off the ground: [left, right]
const SWAY = [0, -1, -1, 1, 1];      // his weight rolls over the leg he stands on
function puller(b, cx, G, f, back) {
  const oy = f % 2 ? -1 : 0, sway = SWAY[f] * (back ? 1 : 0.5);
  const order = KICK[f][0] ? [0, 1] : [1, 0];
  for (const i of order) {
    const s = i ? 1 : -1, k = KICK[f][i], hx = cx + s * 2.6, foot = G - k;
    // a lifted leg folds: its shin is behind it going away, or below the knee coming at us
    const kneeY = G - 7 - (k ? 1 : 0), kx = hx + s * (k ? 0.8 : 0.3);
    if (k > 4 && !back) b.limb(dim(TROU), kx, kneeY, 1.5, kx - s * 0.5, foot - 1, 1.1);
    b.limb(TROU, hx, G - 13 + oy, 2.3, kx, kneeY, 1.8, i ? -0.05 : 0.1);
    if (k <= 4 || back) b.limb(TROU, kx, kneeY, 1.6, hx + s * 0.4, foot - 2, 1.1, i ? -0.05 : 0.1, false);
    const x = Math.round(hx + s * 0.4 - 1);
    b.dot(SASH[k ? 1 : 2], x, foot - 1, 3, 1);
    b.dot(back && k ? STRAW[2] : STRAW[3], x, foot, 3, back && k ? 2 : 1);
  }
  const y = G + oy, x = cx + sway;
  // the coat: skirt, sash, body
  b.rim(0.5);
  b.poly(COAT[1], [[x - 5.5, y - 17], [x + 5.5, y - 17], [x + 6.5, y - 10.6], [x - 6.5, y - 10.6]], true);
  b.poly(COAT[2], [[x - 5.5, y - 17], [x, y - 17], [x - 0.5, y - 10.6], [x - 6.5, y - 10.6]]);
  b.limb(COAT, x - 1.4, y - 22, 4.2, x - 0.8, y - 17, 4, 0.08);
  b.limb(COAT, x + 1.6, y - 22, 4.2, x + 1, y - 17, 4, -0.04, false);
  b.rim();
  b.dot(SASH[2], x - 5, y - 16, 10, 2); b.dot(SASH[1], x + 1, y - 16, 4, 2); b.dot(SASH[0], x - 5, y - 15, 10, 1);
  if (!back) {
    // pale collar crossing over a bare throat
    b.poly(SKIN[2], [[x - 2, y - 26], [x + 3, y - 26], [x + 0.5, y - 22]]);
    b.limb(SASH, x - 2.5, y - 25, 0.4, x + 1, y - 18, 0.4, 0, false);
    b.limb(SASH, x + 3, y - 25, 0.4, x + 1, y - 21, 0.4, -0.2, false);
  }
}
function pullerArms(b, cx, G, f, hand) {
  const y = G + (f % 2 ? -1 : 0);
  b.rim(0.5);
  for (const s of [-1, 1]) {
    b.limb(COAT, cx + s * 4.6 + SWAY[f] * 0.5, y - 23, 2, cx + s * 7.6, y - 19.5, 1.9, s < 0 ? 0.1 : -0.1);
    b.limb(SKIN, cx + s * 7.9, y - 18, 1, cx + s * hand[0], hand[1], 1, s < 0 ? 0.1 : -0.1, false);
    b.oval(SKIN, cx + s * hand[0], hand[1], 1.4, 1.4, s < 0 ? 0.25 : 0);
  }
  b.rim();
}

// ---------------------------------------------------------------- side

function sideView(f) {
  const [w, h] = SIZE.side, b = brush(w, h), G = h - 3, oy = f % 2 ? -1 : 0;
  const run = f > 0, turn = (f % 4) * Math.PI / 16 + 0.2;
  // hood folded down behind the seat: a stack of ribbed cloth
  [[3.5, 33, 2], [4, 29, 2.1], [4.8, 25, 2.1], [6, 21, 2]].forEach(([x, y, t]) => b.limb(HOOD, 10, y + 1.5 + oy, 1.4, x, y + oy, t, 0.04));
  for (const y of [21, 25, 29, 33]) b.dot(GOLD[2], 9, y + oy);
  // the back of the seat, red padding inside
  b.limb(RED, 12, 23 + oy, 1.6, 13, 35 + oy, 2.2);
  b.limb(LACQ, 9.5, 22 + oy, 1, 10, 36 + oy, 1.4, 0.15);
  b.dot(GOLD[3], 9, 21 + oy, 3, 1);
  // body: seat box, dropping to the footwell
  b.poly(LACQ[2], [[9, 34 + oy], [30, 34 + oy], [31, 42 + oy], [38, 45 + oy], [38, 47.4 + oy], [27, 47.4 + oy], [24, 44 + oy], [11, 43 + oy]], true);
  b.poly(LACQ[1], [[10, 40 + oy], [31, 41 + oy], [37, 46 + oy], [37, 47.4 + oy], [27, 47.4 + oy], [24, 44 + oy], [11, 43 + oy]]);
  // far leg and the head of the puller's far side
  const lean = run ? 2 : 0, hx = 56, hy = 39 + oy;
  runLeg(b, hx + 0.5, hy, RUN[f][1], true);
  b.limb(dim(COAT), hx + lean + 1, 29 + oy, 1.8, hx + 5, 34 + oy, 1.6);
  b.limb(dim(SKIN), hx + 5, 34 + oy, 1, hx + 7, 35 + oy, 1, 0, false);

  b.front(true);
  // the rug over his knees, falling to his boots on the footboard
  b.rim(0.55);
  b.limb(ramp('#3c3044'), 33, 45 + oy, 1.3, 36, 45 + oy, 1.1, 0.1);
  b.limb(RUG, 31.5, 36 + oy, 2.6, 34, 43 + oy, 2.1, -0.08);
  b.limb(RUG, 18, 34.4 + oy, 2.6, 31, 35.4 + oy, 2.7, 0.06, false);
  for (let y = 30; y < 40; y++) { b.tint(SASH[2], 25, y + oy); b.tint(SASH[1], 27, y + oy); }
  for (let x = 30; x < 38; x++) b.tint(SASH[x < 34 ? 2 : 1], x, 42 + oy);
  // arm of the seat
  b.poly(LACQ[2], [[12, 36 + oy], [27, 38 + oy], [30, 39.4 + oy], [30, 42 + oy], [12, 42 + oy]], true);
  b.limb(LACQ, 12, 33 + oy, 1.2, 20, 36 + oy, 1.1, 0.2); b.limb(LACQ, 20, 36 + oy, 1.1, 29, 39 + oy, 0.8, 0.2, false);
  b.poly(RED[2], [[14, 38.6 + oy], [22, 38.6 + oy], [27, 40.4 + oy], [27, 41 + oy], [14, 41 + oy]]);
  b.dot(GOLD[2], 12, 42 + oy, 19, 1); b.dot(GOLD[4], 13, 42 + oy, 4, 1);
  b.rim();

  // the puller
  runLeg(b, hx, hy, RUN[f][0], false);
  b.rim(0.5);
  b.poly(COAT[1], [[hx - 4, 35 + oy], [hx + 4.6, 35 + oy], [hx + 5 + lean / 2, 42.4 + oy], [hx - 4.6 - lean / 2, 42.4 + oy]], true);
  b.poly(COAT[2], [[hx - 4, 35 + oy], [hx + 1, 35 + oy], [hx + 1, 42.4 + oy], [hx - 4.6 - lean / 2, 42.4 + oy]]);
  b.limb(COAT, hx + lean, 30 + oy, 4, hx + 0.2, 36 + oy, 3.6, 0.04);
  b.rim();
  b.dot(SASH[2], hx - 3, 36 + oy, 8, 2); b.dot(SASH[0], hx - 3, 37 + oy, 8, 1);
  b.limb(SASH, hx + lean + 3, 27 + oy, 0.4, hx + 4, 35 + oy, 0.4, 0, false);    // collar edge
  b.rim(0.5);
  b.stamp(HEAD_SIDE, LEGEND, hx + lean - 5, 18 + oy);
  // near shaft, rising to his hand
  b.limb(WOOD, 27, 46 + oy, 0.6, 42, 43 + oy, 0.6, 0.1);
  b.limb(WOOD, 42, 43 + oy, 0.6, 65, 37 + oy, 0.6, 0.1);
  b.dot(GOLD[3], 65, 36 + oy, 2, 2); b.dot(GOLD[2], 41, 42 + oy, 2, 2);
  // near arm: sleeve, forearm, closed hand
  b.limb(COAT, hx + lean - 0.5, 29.5 + oy, 2.3, hx - 1, 34 + oy, 2, 0.12);
  b.limb(SKIN, hx, 35.5 + oy, 1.2, hx + 4, 38 + oy, 1.1, 0.05);
  b.oval(SKIN, hx + 4.5, 38.5 + oy, 1.5, 1.5, 0.2);
  b.rim();

  const d = finish(b);
  paint(d, wheel(20, G - 10, 10, turn), 'over');
  const far = [];
  for (let x = 38; x < 68; x++) far.push([x, 43 + oy - (x - 38) * 0.27, WOOD[0]]);
  paint(d, far, 'under');
  return d;
}

// ---------------------------------------------------------------- down

function downView(f) {
  const [w, h] = SIZE.down, b = brush(w, h), G = h - 3, C = G - 16, cx = 22.5, oy = f % 2 ? -1 : 0;
  const seat = C - 14 + oy;              // where the rider's picture is cut
  // folded hood behind, then the padded back
  b.limb(HOOD, cx - 10, seat - 13, 1.8, cx + 10, seat - 13, 1.8);
  b.limb(HOOD, cx - 11, seat - 10, 2, cx + 11, seat - 10, 2, 0.05);
  b.poly(LACQ[2], [[cx - 11, seat - 10], [cx + 11.5, seat - 10], [cx + 11.5, seat + 6], [cx - 11, seat + 6]], true);
  b.poly(RED[1], [[cx - 9, seat - 9], [cx + 9.5, seat - 9], [cx + 9.5, seat + 4], [cx - 9, seat + 4]]);
  b.poly(RED[2], [[cx - 9, seat - 9], [cx + 1, seat - 9], [cx + 1, seat + 4], [cx - 9, seat + 4]]);
  b.dot(GOLD[3], cx - 11, seat - 11, 12, 1); b.dot(GOLD[2], cx + 1, seat - 11, 11, 1);

  b.front(true);
  for (const s of [-1, 1]) edgeWheel(b, Math.round(cx + s * 15), C - 20, C, s, f, 1);
  b.dot(LACQ[1], cx - 13, C - 9, 27, 1);     // axle
  // footwell and footboard
  b.poly(LACQ[1], [[cx - 9, seat + 3], [cx + 9.5, seat + 3], [cx + 8.5, C - 4 + oy], [cx - 8, C - 4 + oy]], true);
  b.dot(GOLD[2], cx - 8, C - 5 + oy, 17, 1);
  // the rug: bright over the knees, darker where it hangs
  b.rim(0.55);
  b.poly(RUG[1], [[cx - 9, seat + 2], [cx + 9.5, seat + 2], [cx + 9, seat + 11], [cx - 8.5, seat + 11]], true);
  b.poly(RUG[2], [[cx - 9, seat + 2], [cx - 1, seat + 2], [cx - 1, seat + 11], [cx - 8.5, seat + 11]]);
  b.limb(RUG, cx - 7, seat + 1, 2.4, cx + 7, seat + 1, 2.4, 0.12, false);
  for (let x = cx - 9; x <= cx + 9; x++) { b.tint(SASH[x < cx ? 2 : 1], Math.round(x), seat + 7); b.tint(SASH[x < cx ? 2 : 1], Math.round(x), seat + 9); }
  // arms of the seat
  for (const s of [-1, 1]) {
    b.limb(LACQ, cx + s * 10.5, seat - 4, 1.4, cx + s * 10, seat + 5, 1.5, s < 0 ? 0.25 : 0.1);
    b.dot(GOLD[3], cx + s * 10.5 - 0.5, seat - 5, 2, 1);
  }
  b.rim();
  puller(b, cx, G, f, false);
  for (const s of [-1, 1]) b.limb(WOOD, cx + s * 12, C - 10 + oy, 0.6, cx + s * 10, G - 9 + oy, 0.7, s < 0 ? 0.2 : 0);
  pullerArms(b, cx, G, f, [9.3, G - 14 + oy]);
  for (const s of [-1, 1]) b.dot(GOLD[3], cx + s * 10 - 0.5, G - 9 + oy, 2, 1);
  b.rim(0.6);
  b.stamp(HEAD_DOWN, LEGEND, 17, G - 34 + oy);
  b.rim();
  const d = finish(b);
  ground(d, 22.5, C, 17, 3);
  return d;
}

// ---------------------------------------------------------------- up

function upView(f) {
  const [w, h] = SIZE.up, b = brush(w, h), C = h - 3, P = C - 24, cx = 22.5, oy = f % 2 ? -1 : 0;
  const seat = C - 16 + oy;
  // the puller ahead, and the shafts running up to his hands
  puller(b, cx, P, f, true);
  for (const s of [-1, 1]) b.limb(WOOD, cx + s * 11, C - 14 + oy, 0.7, cx + s * 9.8, P - 17 + oy, 0.6, s < 0 ? 0.2 : 0);
  pullerArms(b, cx, P, f, [9.3, P - 14 + oy]);
  b.rim(0.6);
  b.stamp(HEAD_UP, LEGEND, 17 + SWAY[f], P - 34 + oy);
  b.rim();

  b.front(true);
  b.dot(LACQ[1], cx - 13, C - 10, 27, 2);     // axle
  for (const s of [-1, 1]) edgeWheel(b, Math.round(cx + s * 15), C - 20, C, s, f, -1);
  // the lacquered back of the cart
  b.rim(0.55);
  b.poly(LACQ[2], [[cx - 11, seat - 6], [cx + 11.5, seat - 6], [cx + 10.5, C - 7 + oy], [cx - 10, C - 7 + oy]], true);
  b.poly(LACQ[1], [[cx + 2, seat - 6], [cx + 11.5, seat - 6], [cx + 10.5, C - 7 + oy], [cx + 2, C - 7 + oy]]);
  b.poly(GOLD[2], [[cx - 8, seat - 1], [cx + 8.5, seat - 1], [cx + 8, C - 8 + oy], [cx - 7.5, C - 8 + oy]]);
  b.poly(RED[2], [[cx - 7, seat], [cx + 7.5, seat], [cx + 7, C - 9 + oy], [cx - 6.5, C - 9 + oy]]);
  b.stamp(['.gg.', 'g..g', 'g..g', '.gg.'], { g: GOLD[3] }, 21, seat + 2);
  // the hood folded over the top of it
  b.limb(HOOD, cx - 10, seat - 3, 1.8, cx + 10, seat - 3, 1.8, -0.05);
  b.limb(HOOD, cx - 11, seat - 6, 1.8, cx + 11, seat - 6, 1.8, 0.05);
  b.limb(HOOD, cx - 10, seat - 9, 1.5, cx + 10, seat - 9, 1.5, 0.12);
  for (const s of [-1, 1]) b.dot(GOLD[3], cx + s * 11 - 0.5, seat - 8, 2, 2);
  b.rim();
  return finish(b);
}

export default {
  size: SIZE,
  frames: 5,               // 0 stands holding the shafts, 1 to 4 are one running stride
  beat: 100,
  lift: { side: 16, down: 26, up: 16 },
  seat: { side: -17, down: 0, up: 0 },
  bob: f => (f % 2 ? 1 : 0),
  shadow: { side: 5, down: 1.5, up: 2.8 },
  draw: (face, f) => (face === 'down' ? downView : face === 'up' ? upView : sideView)(f)
};

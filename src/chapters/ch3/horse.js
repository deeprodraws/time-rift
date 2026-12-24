// The steppe horse of chapter 3, drawn in code: a stocky Mongol horse with a big
// head, thick neck, shaggy mane, short legs and a full tail, seen from the side
// (facing right), from the front (riding down the screen) and from behind (up).
//
// Every picture comes in two layers. The base is the whole horse and goes behind
// the rider. The top is only what is nearer the camera than the rider (his leg,
// and the neck and head or the rump) and goes in front of him.
//
// Plain arrays, no Phaser here, so the art can be checked outside the game.

export const HORSE_SIZE = { side: [48, 38], down: [36, 44], up: [36, 44] };
export const HORSE_FRAMES = 5;      // 0 stands, 1 to 4 are one gallop stride
// How far the rider is raised into the saddle in each view.
export const HORSE_LIFT = { side: 12, down: 16, up: 15 };
export const RIDER_LEGS = 6;        // rows cut off the bottom of a rider's picture: the legs here replace them

export const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
export const mix = (a, b, k) => a.map((v, i) => Math.round(v + (b[i] - v) * k));
// Five tones from one colour: shadows lean to violet, lights lean to warm cream.
export const ramp = h => {
  const c = hex(h), dusk = [34, 16, 52], sun = [255, 232, 188];
  return [mix(c, dusk, 0.56), mix(c, dusk, 0.3), c, mix(c, sun, 0.22), mix(c, sun, 0.46)];
};

const COATS = {
  bay: { coat: '#96582f', mane: '#33222a', sock: '#46302c', muzzle: '#5c3a30' },
  grey: { coat: '#b4aeac', mane: '#5e5866', sock: '#787280', muzzle: '#6a5c66', dapple: true },
  dun: { coat: '#cfa462', mane: '#48302a', sock: '#54382c', muzzle: '#6e4c38', stripe: true },
  black: { coat: '#4a404e', mane: '#231c2c', sock: '#322a38', muzzle: '#5a4650' }
};
export const HORSE_COATS = Object.keys(COATS);

// ---------------------------------------------------------------- the brush

export function brush(w, h) {
  const px = new Array(w * h).fill(null);
  let part = 0, top = false, edge = 0.3;

  // Lay down one shape. Where it overlaps what is already there, the pixels just
  // around it fall into its shade, so near parts stand off far ones.
  const lay = (cells, shade = true) => {
    part++;
    for (const [x, y, c] of cells) if (x >= 0 && y >= 0 && x < w && y < h) px[y * w + x] = { c, part, top };
    if (!shade) return;
    for (const [x, y] of cells) for (const [dx, dy] of [[1, 0], [0, 1], [-1, 0]]) {
      const q = x + dx >= 0 && x + dx < w && y + dy < h ? px[(y + dy) * w + x + dx] : null;
      if (q && q.part !== part && q.dim !== part) { q.c = mix(q.c, [28, 12, 40], edge); q.dim = part; }
    }
  };
  // Light from the top left on a rounded surface.
  const tone = (nx, ny, r, bias) => {
    const nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
    const k = -0.42 * nx - 0.72 * ny + 0.55 * nz + bias;
    return r[k < 0.02 ? 0 : k < 0.36 ? 1 : k < 0.74 ? 2 : k < 0.93 ? 3 : 4];
  };
  const scan = (x0, y0, x1, y1, f) => {
    const out = [];
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
      const c = f(x, y);
      if (c) out.push([x, y, c]);
    }
    return out;
  };
  return {
    px, w, h,
    front(on) { top = on; },
    rim(k = 0.3) { edge = k; },      // how hard the next shapes are outlined
    oval(r, cx, cy, rx, ry, bias = 0, shade = true) {
      lay(scan(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
        const u = (x - cx) / (rx + 0.3), v = (y - cy) / (ry + 0.3);
        return u * u + v * v <= 1 ? tone(u, v, r, bias) : null;
      }), shade);
    },
    // A tapered round limb from (ax, ay) to (bx, by).
    limb(r, ax, ay, ar, bx, by, br, bias = 0, shade = true) {
      const vx = bx - ax, vy = by - ay, len = vx * vx + vy * vy || 1, m = Math.max(ar, br);
      lay(scan(Math.min(ax, bx) - m, Math.min(ay, by) - m, Math.max(ax, bx) + m, Math.max(ay, by) + m, (x, y) => {
        const t = Math.max(0, Math.min(1, ((x - ax) * vx + (y - ay) * vy) / len));
        const rr = ar + (br - ar) * t + 0.3, u = (x - ax - vx * t) / rr, v = (y - ay - vy * t) / rr;
        return u * u + v * v <= 1 ? tone(u, v, r, bias) : null;
      }), shade);
    },
    // A flat shape in one colour.
    poly(c, pts, shade = false) {
      const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]);
      lay(scan(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (x, y) => {
        let inside = false;
        for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
          const [ax, ay] = pts[i], [bx, by] = pts[j];
          if ((ay > y) !== (by > y) && x < ax + (bx - ax) * (y - ay) / (by - ay)) inside = !inside;
        }
        return inside ? c : null;
      }), shade);
    },
    // Pixels placed by hand: one letter each, looked up in the legend.
    stamp(rows, legend, x, y) {
      const out = [];
      rows.forEach((row, j) => [...row].forEach((ch, i) => { if (ch !== '.') out.push([x + i, y + j, legend[ch]]); }));
      lay(out);
    },
    dot(c, x, y, rw = 1, rh = 1) {
      const out = [];
      for (let j = 0; j < rh; j++) for (let i = 0; i < rw; i++) out.push([Math.round(x) + i, Math.round(y) + j, c]);
      lay(out, false);
    },
    // Change only pixels that are already part of the horse.
    tint(c, x, y) {
      const q = x >= 0 && y >= 0 && x < w && y < h ? px[y * w + x] : null;
      if (q) q.c = c;
    }
  };
}

// The outline takes a deep shade of whatever it wraps.
export function finish(b) {
  const { px, w, h } = b, base = new Uint8ClampedArray(w * h * 4), top = new Uint8ClampedArray(w * h * 4);
  const at = (x, y) => (x < 0 || y < 0 || x >= w || y >= h ? null : px[y * w + x]);
  const put = (buf, i, c) => { buf.set([c[0], c[1], c[2], 255], i * 4); };
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    let q = at(x, y), c, isTop;
    if (q) { c = q.c; isTop = q.top; } else {
      const near = [at(x, y - 1), at(x - 1, y), at(x + 1, y), at(x, y + 1)].filter(Boolean);
      if (!near.length) continue;
      q = near[0];
      c = [Math.round(q.c[0] * 0.26 + 8), Math.round(q.c[1] * 0.2 + 4), Math.round(q.c[2] * 0.3 + 14)];
      isTop = near.some(n => n.top);
    }
    put(base, y * w + x, c);
    if (isTop) put(top, y * w + x, c);
  }
  return { w, h, base, top };
}

// ---------------------------------------------------------------- shared bits

const CLOTH = ramp('#c02c34'), GOLD = ramp('#eab23c'), LEATHER = ramp('#7c4a2a'), HOOF = ramp('#4a3a3e'), INK = hex('#170f1e'), GLINT = hex('#fdf8e8');

// What the rider wears below the waist. PANTS, BOOT and HEM are filled in by wear(), so
// every ride's leg code simply uses them. A robe hangs over the knee and ends in a hem.
export const PANTS = ramp('#3e5a86'), BOOT = ramp('#3c3044'), HEM = ramp('#e8a030');
const OUTFITS = {
  rider: { legs: '#3e5a86', boot: '#3c3044' },               // chapter 3's own riders
  knight: { legs: '#8d97ae', boot: '#76809a' },              // plate armour
  archer: { legs: '#57515e', boot: '#8a4a24' },
  healer: { legs: '#dbe2f2', boot: '#8a4622', robe: true },
  mage: { legs: '#6c3596', boot: '#5c3234', robe: true }
};
let robed = false;
export let bare = false;   // wear('none'): nobody is riding, so no legs are drawn
export function wear(cls) {
  const o = OUTFITS[cls] || OUTFITS.rider;
  PANTS.splice(0, 5, ...ramp(o.legs)); BOOT.splice(0, 5, ...ramp(o.boot));
  robed = !!o.robe && cls !== 'none'; bare = cls === 'none';
}
// The skirt of a robe from the knee down to a hem part way to the foot. Draw it after the leg.
export function robe(b, knee, foot, r, legs = PANTS, bias = 0) {
  if (!robed) return;
  const at = t => [knee[0] + (foot[0] - knee[0]) * t, knee[1] + (foot[1] - knee[1]) * t], end = at(0.62), w = Math.max(1, Math.round(r));
  b.limb(legs, knee[0], knee[1], r, end[0], end[1], r * 1.05, bias, false);
  b.dot(HEM[legs === PANTS ? 3 : 1], Math.round(end[0]) - w, Math.round(end[1] + r * 0.6), w * 2 + 1, 1);
}

// The rider's leg: thigh, shin, felt boot with a turned-up toe, and a stirrup.
export function riderLeg(b, hip, knee, foot, toe, k = 1) {
  if (bare) return;
  b.rim(0.7);
  b.limb(PANTS, hip[0], hip[1], 2.2 * k, knee[0], knee[1], 1.7 * k);
  b.limb(BOOT, knee[0], knee[1], 1.7 * k, foot[0], foot[1], 1.3 * k, 0.05);
  b.dot(GOLD[2], Math.round(knee[0] - k), knee[1] + 1, k < 1 ? 2 : 3, 1);
  b.limb(BOOT, foot[0], foot[1], 1.2 * k, foot[0] + toe, foot[1], k, 0.1, false);
  if (toe) b.dot(BOOT[3], foot[0] + toe + Math.sign(toe), foot[1] - 1);
  robe(b, knee, foot, 2.2 * k);
  if (Math.abs(toe) > 1.6) b.dot(GOLD[1], foot[0], foot[1] + 1, 2, 1);   // head on, the foot hides the iron
  b.rim();
}

// A horse's leg in three joints, ending in a hoof.
export function leg(b, r, sock, top, knee, foot, thick, bias = 0) {
  b.limb(r, top[0], top[1], thick, knee[0], knee[1], 0.8, bias);
  b.limb(sock, knee[0], knee[1], 0.7, foot[0], foot[1] - 1, 0.6, bias, false);
  const x = Math.round(foot[0]), y = Math.round(foot[1]);
  b.poly(HOOF[1], [[x - 1.1, y - 0.4], [x + 1.1, y - 0.4], [x + 1.7, y + 1.4], [x - 1.7, y + 1.4]]);
  b.dot(HOOF[3], x - 1, y);
}

// ---------------------------------------------------------------- the side view

// Where each leg is in each frame: [shoulder or hip, knee or hock, hoof].
const SIDE_LEGS = [
  { hf: [[15, 25], [13, 30], [15, 35]], ff: [[29, 25], [29, 30], [29, 35]], hn: [[11, 24], [8, 30], [10, 35]], fn: [[32, 25], [33, 30], [33, 35]] },
  { hf: [[15, 24], [19, 28], [18, 33]], ff: [[29, 24], [32, 29], [28, 31]], hn: [[11, 23], [15, 29], [15, 35]], fn: [[32, 24], [36, 28], [32, 31]] },
  { hf: [[15, 25], [11, 30], [10, 35]], ff: [[29, 24], [34, 27], [37, 31]], hn: [[11, 24], [7, 29], [5, 35]], fn: [[32, 24], [37, 26], [41, 30]] },
  { hf: [[15, 24], [9, 27], [5, 30]], ff: [[29, 24], [34, 28], [38, 33]], hn: [[11, 23], [6, 27], [3, 32]], fn: [[32, 24], [37, 28], [40, 34]] },
  { hf: [[15, 24], [15, 30], [11, 32]], ff: [[29, 25], [30, 30], [28, 35]], hn: [[11, 23], [12, 29], [8, 31]], fn: [[32, 25], [34, 30], [33, 35]] }
];

function sideView(f, k) {
  const b = brush(48, 38);
  const coat = ramp(k.coat), far = ramp(k.coat).map(c => mix(c, hex('#221430'), 0.34)), mane = ramp(k.mane),
    sock = ramp(k.sock), muzzle = ramp(k.muzzle);
  const farSock = sock.map(c => mix(c, hex('#221430'), 0.3)), L = SIDE_LEGS[f];
  const oy = f === 1 || f === 3 ? -1 : 0, up = (p, d = oy) => [p[0], p[1] + d];
  const ny = f === 2 ? 1 : f === 4 ? -1 : 0;   // the head nods against the stride

  leg(b, far, farSock, up(L.hf[0]), L.hf[1], L.hf[2], 1.6);
  leg(b, far, farSock, up(L.ff[0]), L.ff[1], L.ff[2], 1.4);
  // tail: hangs long when standing, streams back at a gallop
  const tail = [
    [[8, 19], [4, 24], [4, 32]], [[8, 18], [2, 21], [1, 27]], [[8, 19], [3, 20], [1, 24]],
    [[8, 18], [2, 18], [0, 22]], [[8, 18], [3, 22], [3, 28]]
  ][f];
  b.limb(mane, tail[0][0], tail[0][1] + oy, 1.6, tail[1][0], tail[1][1] + oy, 3);
  b.limb(mane, tail[1][0], tail[1][1] + oy, 3, tail[2][0], tail[2][1] + oy, 1.2, 0, false);
  b.limb(mane, tail[0][0] - 1, tail[0][1] + oy + 2, 0.8, tail[2][0] + 1, tail[2][1] + oy - 2, 0.4, 0.45, false);
  // body: barrel, round haunch, deep chest and shoulder
  b.oval(coat, 21, 21.3 + oy, 11, 4.4, -0.04);
  b.oval(coat, 12.5, 21 + oy, 5.8, 5.2);
  b.oval(coat, 29.5, 21 + oy, 5, 5.5);
  leg(b, coat, sock, up(L.hn[0]), L.hn[1], L.hn[2], 2.3);
  b.oval(coat, 11.8, 21.5 + oy, 3.8, 4, 0.02, false);   // thigh muscle
  leg(b, coat, sock, up(L.fn[0]), L.fn[1], L.fn[2], 1.8);
  if (k.dapple) for (const [x, y] of [[9, 20], [12, 23], [10, 25], [14, 19], [15, 26], [30, 24], [32, 21], [8, 23]]) b.tint(coat[4], x, y + oy);
  if (k.stripe) for (let x = 7; x <= 14; x++) b.tint(mane[2], x, 16 + oy + (x < 9 ? 1 : 0));

  // saddle blanket with a gold hem and tassels, girth, and a wooden saddle
  b.poly(CLOTH[2], [[14, 17 + oy], [28, 17 + oy], [29, 24.6 + oy], [14, 24.6 + oy]], true);
  b.poly(CLOTH[3], [[15, 17 + oy], [27, 17 + oy], [27, 19 + oy], [15, 19 + oy]]);
  b.poly(CLOTH[1], [[15, 22 + oy], [28, 22 + oy], [29, 24.6 + oy], [15, 24.6 + oy]]);
  b.dot(GOLD[2], 14, 23 + oy, 15, 1); b.dot(GOLD[4], 15, 23 + oy, 4, 1);
  for (const x of [15, 18, 25, 28]) b.dot(GOLD[1], x, 25 + oy, 1, 1);
  b.dot(LEATHER[0], 24, 25 + oy, 2, 2);
  b.limb(LEATHER, 17, 17 + oy, 1.6, 26, 17 + oy, 1.6);
  b.limb(LEATHER, 16, 16 + oy, 1.2, 16, 14 + oy, 1, 0.1);    // high wooden cantle
  b.limb(LEATHER, 27, 16 + oy, 1.2, 28, 14 + oy, 1, 0.15);   // and pommel
  b.dot(GOLD[3], 16, 13 + oy); b.dot(GOLD[3], 28, 13 + oy);

  b.front(true);
  riderLeg(b, [21, 17 + oy], [26.5, 20.5 + oy], [25, 26 + oy], 2, 0.85);
  // neck, thick and low
  b.limb(coat, 31, 20 + oy, 4, 37, 13 + oy + ny, 2.7, 0.02);
  // head: broad jaw tapering to a soft muzzle
  const hy = oy + ny;
  b.poly(far[1], [[35, 11 + hy], [34, 5 + hy], [38, 9 + hy]], true);          // far ear
  b.limb(coat, 37.5, 12.5 + hy, 3.8, 43, 18 + hy, 2.3, 0.08);
  b.oval(coat, 38, 14 + hy, 3, 3.2, 0.02, false);                               // jaw
  b.oval(muzzle, 43, 18.5 + hy, 2.6, 2.4, 0.05, false);
  b.dot(INK, 44, 18 + hy); b.dot(muzzle[0], 41, 20 + hy, 4, 1);                 // nostril, mouth
  b.poly(coat[2], [[37, 10 + hy], [38, 4 + hy], [40.6, 10 + hy]], true);      // near ear
  b.dot(far[0], 38, 7 + hy, 1, 3); b.dot(coat[4], 39, 8 + hy);
  b.dot(INK, 39, 12 + hy, 2, 2); b.dot(GLINT, 39, 12 + hy); b.dot(coat[0], 38, 11 + hy, 4, 1);
  b.dot(coat[4], 42, 14 + hy); b.dot(coat[4], 43, 15 + hy);
  // bridle and rein
  b.limb(LEATHER, 40, 18 + hy, 0.3, 42, 15 + hy, 0.3, 0.3, false);
  b.limb(LEATHER, 40, 18 + hy, 0.3, 36, 10 + hy, 0.3, 0.3, false);
  b.limb(LEATHER, 41, 19 + hy, 0.3, 34, 20 + oy, 0.3, -0.1, false);
  b.limb(LEATHER, 34, 20 + oy, 0.3, 27, 15 + oy, 0.3, -0.1, false);
  b.dot(GOLD[3], 40, 18 + hy);
  // shaggy mane along the crest, and the forelock
  const blow = f === 0 ? 0 : f === 3 ? 3 : 2;
  [[36, 9], [35, 11], [33, 12], [32, 14], [30, 16]].forEach(([x, y], i) => {
    const d = i < 2 ? hy : oy;
    b.limb(mane, x + 1, y + d, 1.6, x - 2 - blow, y + 4 + d - (blow ? 2 : 0) + (i % 2), 0.5, 0.05, i % 2 === 0);
  });
  b.limb(mane, 37, 8 + hy, 1.4, 41, 11 + hy, 0.4, 0.2, false);
  return b;
}

// ---------------------------------------------------------------- front and back
// Both are 36 wide with the middle between columns 17 and 18.

// The face seen head on, placed by hand: two small ears, a long face with the
// eyes at its sides, a white blaze, and the soft muzzle low down.
const FACE = [
  '.o......o.',
  'oho....obo',
  'ohlo..olso',
  '.olboobso.',
  '.olbMMbso.',
  'ohhlMMbbso',
  'oGebMWbeGo',
  'oeelWWbeeo',
  '.olbWWbso.',
  '.olbWWbso.',
  '..olWWso..',
  '..olWwso..',
  '..olbbso..',
  '.oqqzzppo.',
  'oqnzzzznpo',
  '.opzzzzpo.',
  '..oooooo..'
];

// How high each hoof is lifted in each frame: [left, right].
const LIFTS = [[0, 0], [4, 0], [1, 2], [0, 4], [2, 1]];

// A slim leg seen head on or from behind, placed pixel by pixel: two wide down to
// the knee, one for the cannon, two for the hoof. x is the cannon's column and
// s which side of the horse it is on. A lifted leg bends out a pixel at the knee.
function post(b, r, sock, x, s, top, lift) {
  const foot = 42 - lift, knee = Math.round((top + foot) / 2) - 1, out = lift > 1 ? s : 0;
  const two = x + Math.min(0, s);     // the second pixel is always on the outside
  for (let y = top; y < knee; y++) { b.dot(r[3], two + (y > knee - 3 ? out : 0), y); b.dot(r[2], two + 1 + (y > knee - 3 ? out : 0), y); }
  b.dot(sock[3], two + out, knee); b.dot(sock[2], two + 1 + out, knee);
  for (let y = knee + 1; y < foot - 1; y++) b.dot(sock[2], x + (y < foot - 3 ? out : 0), y);
  b.dot(HOOF[3], two, foot - 1, 2, 1); b.dot(HOOF[1], two, foot, 2, 1);
}

// The rider's knees and boots, out past the horse's sides: the thigh runs out
// to the knee, the shin comes back in and the toe turns out.
function riderLegs(b, hip) {
  for (const s of [-1, 1]) {
    const X = x => Math.round(17.5 + s * x);
    riderLeg(b, [X(4.5), hip], [X(7), hip + 3], [X(6.5), hip + 9], 0, 0.5);
  }
}

function downView(f, k) {
  const b = brush(36, 44);
  const coat = ramp(k.coat), far = ramp(k.coat).map(c => mix(c, hex('#221430'), 0.3)), mane = ramp(k.mane),
    sock = ramp(k.sock), muzzle = ramp(k.muzzle);
  const [ll, lr] = LIFTS[f];
  const oy = f === 1 || f === 3 ? -1 : 0, ny = f === 2 ? 1 : f === 4 ? -1 : 0, hy = oy + ny;

  // the body behind, no wider than the man on it
  b.oval(far, 17.5, 25 + oy, 6.5, 5.6, 0.04);
  // saddle blanket, a sliver down each flank
  for (const x of [-1, 1]) {
    const X = v => 17.5 + x * v;
    b.poly(CLOTH[x < 0 ? 2 : 1], [[X(3), 20 + oy], [X(6.6), 22 + oy], [X(7.8), 29 + oy], [X(4), 29 + oy]], true);
    b.poly(GOLD[x < 0 ? 3 : 2], [[X(4), 27.4 + oy], [X(7.6), 27.4 + oy], [X(7.6), 28.6 + oy], [X(4), 28.6 + oy]]);
  }
  // long slim forelegs, close together
  post(b, coat, sock, 15, -1, 30 + oy, ll);
  post(b, coat, sock, 20, 1, 30 + oy, lr);
  // a narrow chest: two muscles and the groove between them
  b.rim(0.5);
  b.oval(coat, 14.8, 27.6 + oy, 3.6, 3.8, 0.18);
  b.oval(coat, 20.2, 27.6 + oy, 3.6, 3.8, 0.02);
  b.rim();

  b.front(true);
  riderLegs(b, 21 + oy);
  // the neck rising behind the head
  b.rim(0.6);
  b.limb(far, 17.5, 28 + oy, 3.8, 17.5, 22 + hy, 3, -0.18);
  b.rim();
  // shaggy mane falling down one side
  [[20, 21], [21, 24]].forEach(([x, y], i) => b.limb(mane, x - 1, y + oy, 1.3, x + 0.5 + (f ? i % 2 : 0), y + 4 + oy, 0.4, 0.05, i === 0));
  b.limb(mane, 15, 21 + hy, 1, 13.5 - (f % 2), 26 + oy, 0.3, 0.15, false);
  // the head, outlined hard so it stands off the rider and the chest
  b.rim(0.7);
  b.stamp(FACE, {
    o: mix(coat[0], INK, 0.75), s: coat[2], b: coat[3], l: mix(coat[3], coat[4], 0.5), h: coat[4], e: INK, G: GLINT,
    M: mane[1], m: mane[3], W: GLINT, w: mix(GLINT, coat[2], 0.35),
    q: muzzle[4], z: muzzle[3], p: muzzle[2], n: mix(muzzle[0], INK, 0.55)
  }, 13, 16 + hy);
  b.rim();
  // bridle
  b.dot(LEATHER[1], 15, 27 + hy, 6, 1); b.dot(GOLD[3], 15, 27 + hy); b.dot(GOLD[3], 20, 27 + hy);
  // forelock
  b.limb(mane, 17.5, 20 + hy, 1.1, 16, 23 + hy, 0.3, 0.2, false);
  return b;
}

function upView(f, k) {
  const b = brush(36, 44);
  const coat = ramp(k.coat), far = ramp(k.coat).map(c => mix(c, hex('#221430'), 0.34)), mane = ramp(k.mane),
    sock = ramp(k.sock);
  const farSock = sock.map(c => mix(c, hex('#221430'), 0.3)), [ll, lr] = LIFTS[f];
  const oy = f === 1 || f === 3 ? -1 : 0, ny = f === 2 ? 1 : f === 4 ? -1 : 0, hy = oy + ny;

  // a slim neck going away, a little mane and two small ears
  b.limb(coat, 17.5, 23 + oy, 3, 17.5, 16 + hy, 2, -0.08);
  for (const x of [-1, 1]) {
    const X = v => 17.5 + x * v;
    b.poly(coat[x < 0 ? 3 : 1], [[X(0.5), 14 + hy], [X(2.8), 10 + hy], [X(3), 15 + hy]], true);
  }
  b.oval(coat, 17.5, 15 + hy, 2.4, 2.4);
  b.limb(mane, 17.5, 13 + hy, 1, 17.5, 22 + oy, 1.4, 0.12);
  b.oval(coat, 17.5, 24 + oy, 6.3, 4.6, 0.02);    // barrel

  b.front(true);
  // long slim hind legs under the rump
  post(b, coat, sock, 15, -1, 29 + oy, ll);
  post(b, coat, sock, 20, 1, 29 + oy, lr);
  // the rump: two neat round cheeks, the nearest thing to us
  b.rim(0.5);
  b.oval(coat, 14.6, 27 + oy, 4, 5.2, 0.24);
  b.oval(coat, 20.4, 27 + oy, 4, 5.2, 0.08);
  b.rim();
  if (k.dapple) for (const [x, y] of [[13, 27], [15, 30], [21, 28], [23, 26], [20, 31]]) b.tint(coat[4], x, y + oy);
  // the blanket over the top of the rump, and the back of the saddle
  b.poly(CLOTH[2], [[13, 21 + oy], [23, 21 + oy], [24.6, 23.6 + oy], [11, 23.6 + oy]], true);
  b.poly(CLOTH[3], [[13, 21 + oy], [17, 21 + oy], [17, 23 + oy], [12, 23 + oy]]);
  b.poly(GOLD[2], [[11.4, 22.8 + oy], [24.2, 22.8 + oy], [24.8, 24 + oy], [10.8, 24 + oy]]);
  b.limb(LEATHER, 15, 21 + oy, 1, 20, 21 + oy, 1, 0.1);
  b.dot(GOLD[3], 17, 20 + oy, 2, 1);
  riderLegs(b, 21 + oy);
  // a full dark tail down the middle, swinging with the stride
  const sw = [0, -2, -1, 2, 1][f], hair = mane.map(c => mix(c, INK, 0.55)), edge = Array(5).fill(mix(coat[0], INK, 0.65));
  const tail = (r, grow) => {
    b.limb(r, 17.5, 23 + oy, 0.4 + grow, 17.5 + sw * 0.4, 29 + oy, 1.1 + grow, 0, false);
    b.limb(r, 17.5 + sw * 0.4, 29 + oy, 1.1 + grow, 17.5 + sw, 35 + oy, 0.2 + grow, 0, false);
  };
  tail(edge, 0.9); tail(hair, 0);
  b.limb(mane, 17, 27 + oy, 0.2, 16.5 + sw, 34 + oy, 0.2, 0.4, false);
  b.dot(GOLD[2], 17, 24 + oy, 2, 1);    // tail tie
  return b;
}

// One picture: its size and two RGBA buffers, base and top.
export function drawHorse(face, f, coat, cls) {
  wear(cls);
  const view = face === 'down' ? downView : face === 'up' ? upView : sideView;
  return finish(view(f, COATS[coat] || COATS.bay));
}

export const horseKey = (coat, face = 'side', f = 0, top = false, cls = '') =>
  `pony_${coat}${cls && '_' + cls}${face === 'side' ? '' : '_' + face}${f ? '_' + f : ''}${top ? '_top' : ''}`;

// Which view to use for a movement (dx, dy). Screen y points down.
export const horseFace = (dx, dy) => (Math.abs(dy) > Math.abs(dx) * 1.15 ? (dy > 0 ? 'down' : 'up') : 'side');

// Paints assets/progress/cat.png and src/progress/catframes.js. Run: node tools/paint-cat.mjs
import fs from 'fs';
import zlib from 'zlib';
// The black cat who sleeps on top of the Codex. She is painted at one art pixel
// per game pixel: smooth outlines puffed into rounded forms, a cool light from
// above, and a little warm light bounced up off the paper. The tail hangs over
// the page and is painted once for every step of its swing.
const W = 164, H = 122, EDGE = 46, OX = 14;       // EDGE: the top of the book
const hex = s => [1, 3, 5].map(i => parseInt(s.slice(i, i + 2), 16));
const FUR = ['#0b0a11', '#12101a', '#1a1825', '#242133', '#322e46', '#474160', '#665d84', '#8d83ad'].map(hex);
const WARM = ['#1c1216', '#2b1a1a', '#43291f', '#694227'].map(hex);
const LINE = hex('#07060b');
const layer = () => new Uint8ClampedArray(W * H * 4);
// Where the next strokes land: moved by gx, gy, mirrored about x = 70 when flip is
// set, and hidden behind the book when behind is set.
const pose = { gx: 0, gy: 0, flip: false, behind: false };
const put = (b, x, y, c, a = 255) => {
  x = (pose.flip ? 140 - x : x) + pose.gx + OX; y += pose.gy;
  if (pose.behind && y >= EDGE) return;
  if (x < 0 || y < 0 || x >= W || y >= H) return; const i = (y * W + x) * 4; b[i] = c[0]; b[i + 1] = c[1]; b[i + 2] = c[2]; b[i + 3] = a;
};
const dots = (b, c, ...ps) => ps.forEach(([x, y, w = 1, h = 1]) => { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(b, x + i, y + j, c); });

function spline(p, closed = true, steps = 5) {
  const out = [], n = p.length, at = i => closed ? p[(i + n) % n] : p[Math.max(0, Math.min(n - 1, i))];
  for (let i = 0; i < (closed ? n : n - 1); i++) {
    const [a, b, c, d] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
    const m1 = b[2] ? [0, 0] : [(c[0] - a[0]) / 2, (c[1] - a[1]) / 2], m2 = c[2] ? [0, 0] : [(d[0] - b[0]) / 2, (d[1] - b[1]) / 2];
    for (let k = 0; k < steps; k++) {
      const t = k / steps, q = t * t, r = q * t;
      out.push([0, 1].map(j => (2 * r - 3 * q + 1) * b[j] + (r - 2 * q + t) * m1[j] + (3 * q - 2 * r) * c[j] + (r - q) * m2[j]));
    }
  }
  if (!closed) out.push(p[n - 1]);
  return out;
}
const seg = (x, y, a, b) => { const dx = b[0] - a[0], dy = b[1] - a[1], t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (y - a[1]) * dy) / (dx * dx + dy * dy || 1))); return [Math.hypot(x - a[0] - dx * t, y - a[1] - dy * t), t]; };

// Paints one form. field(x, y) gives how far inside the outline a point is (below 0: outside).
function form(b, field, { round = 9, dips = [], base = 0, line = 0, rim = 1, warm = 0, box = [0, 0, W - 1, H - 1] } = {}) {
  const [x0, y0, x1, y1] = box.map((v, i) => i < 2 ? Math.max(i ? 0 : -OX, Math.floor(v)) : Math.min(i === 2 ? W - 1 - OX : H - 1, Math.ceil(v)));
  const w = x1 - x0 + 3, h = y1 - y0 + 3, D = new Float32Array(w * h), Z = new Float32Array(w * h);
  const ds = dips.map(([dep, r, p]) => [dep, r, spline(p, false)]);
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
    const x = x0 + i - 0.5, y = y0 + j - 0.5, d = field(x, y), e = Math.max(0, Math.min(1, d / round));
    let z = Math.sqrt(1 - (1 - e) ** 2) * round * 0.85;
    if (d > 0) for (const [dep, r, p] of ds) { let q = 99; for (let k = 0; k < p.length - 1; k++) q = Math.min(q, seg(x, y, p[k], p[k + 1])[0]); z -= dep * Math.exp(-((q / r) ** 2)); }
    D[j * w + i] = d; Z[j * w + i] = z;
  }
  for (let j = 1; j < h - 1; j++) for (let i = 1; i < w - 1; i++) {
    const k = j * w + i, X = x0 + i - 1, Y = y0 + j - 1;
    if (D[k] <= 0) { if (line && (D[k - 1] > 0 || D[k + 1] > 0 || D[k - w] > 0 || D[k + w] > 0)) put(b, X, Y, LINE); continue; }
    const nx = (Z[k - 1] - Z[k + 1]) / 2, ny = (Z[k - w] - Z[k + w]) / 2, m = Math.hypot(nx, ny, 1);
    const up = Math.max(0, (-nx * 0.35 - ny * 0.85 + 0.38) / m);
    let v = 0.9 + base + up * 3.4;
    if (rim && D[k - w] <= 0) v += 2.2 * rim; else if (rim && D[k - 2 * w > 0 ? k - 2 * w : k] <= 0) v += 0.8 * rim;
    const under = ny / m;
    if (warm && under > 0.42) put(b, X, Y, WARM[Math.min(3, Math.floor((under - 0.42) * 5 * warm + (D[k + w] <= 0 ? 1 : 0)))]);
    else put(b, X, Y, FUR[Math.max(0, Math.min(7, Math.round(v)))]);
  }
}
function shape(b, pts, o = {}) {
  const p = spline(pts), xs = p.map(q => q[0]), ys = p.map(q => q[1]);
  const field = (x, y) => { let ins = false, d = 99; for (let k = 0, l = p.length - 1; k < p.length; l = k++) { const a = p[k], c = p[l]; if ((a[1] > y) !== (c[1] > y) && x < (c[0] - a[0]) * (y - a[1]) / (c[1] - a[1]) + a[0]) ins = !ins; d = Math.min(d, seg(x, y, a, c)[0]); } return ins ? d : -d; };
  form(b, field, { ...o, box: [Math.min(...xs) - 2, Math.min(...ys) - 2, Math.max(...xs) + 2, Math.max(...ys) + 2] });
}
// a limb or tail: a line with a width at each point
function limb(b, pts, wide, o = {}) {
  const p = spline(pts, false, 5), xs = p.map(q => q[0]), ys = p.map(q => q[1]);
  const field = (x, y) => { let best = -99; for (let k = 0; k < p.length - 1; k++) { const [d, t] = seg(x, y, p[k], p[k + 1]); best = Math.max(best, wide((k + t) / (p.length - 1)) - d); } return best; };
  form(b, field, { round: 4, ...o, box: [Math.min(...xs) - 14, Math.min(...ys) - 14, Math.max(...xs) + 14, Math.max(...ys) + 14] });
}

const tailLine = turn => {                       // turn: 0 to 1 round the swing
  const out = [[25, 40], [17, 43]]; let x = 12, y = 49, a = 1.72;
  out.push([x, y]);
  for (let i = 1; i <= 9; i++) {
    const s = i / 9, bend = s < 0.35 ? 0.06 : -0.1 - 0.42 * Math.max(0, s - 0.6) * 2;
    a += bend + 0.09 * (0.35 + s) * Math.sin(turn * Math.PI * 2 - s * 2.4);
    x += Math.cos(a) * 6.6; y += Math.sin(a) * 6.6; out.push([x, y]);
  }
  return out;
};
const tailWide = s => 4.3 - 1.2 * s - (s > 0.8 ? ((s - 0.8) / 0.2) ** 2 * 1.9 : 0);
function tail(turn) { const b = layer(); limb(b, tailLine(turn), tailWide, { base: -0.2, rim: 0.7, warm: 0.7 }); return b; }
// a soft shadow on the paper, three pixels off to the side
function shade(from) {
  const b = layer();
  for (let y = EDGE + 2; y < H - 2; y++) for (let x = 0; x < W - 4; x++) if (from[(y * W + x) * 4 + 3]) b.set([58, 34, 16, 70], ((y + 2) * W + x + 3) * 4);
  return b;
}
function cat(eyes = 1, ear = 0) {
  const b = layer();
  // far foreleg, stretched out under the chin
  limb(b, [[98, 38], [112, 41], [126, 42.5], [133, 42.5]], s => 4.6 - 0.8 * s, { warm: 1, rim: 0.6 });
  // body: high hips, a dip in the back, then the shoulders and neck
  shape(b, [[24, 46, 1], [16, 41], [14, 31], [19, 20], [30, 12.5], [43, 12], [55, 16.5], [66, 20], [77, 18.5], [87, 14], [98, 14], [108, 22], [111, 34], [110, 46, 1]], { round: 17, warm: 0.9, dips: [[3, 4.5, [[57, 19], [57, 30], [52, 40]]], [1.2, 3, [[68, 24], [70, 34], [68, 44]]]] });
  // hind foot, tucked out from under the thigh
  limb(b, [[38, 41], [47, 42.6], [56, 43]], s => 3.9 - 0.5 * s, { warm: 1, rim: 0.5 });
  dots(b, FUR[0], [57, 43, 2, 1]);
  shape(b, [[21, 45], [18, 35], [23, 24], [34, 20], [45, 25], [49, 34], [45, 42], [35, 46]], { round: 14, rim: 0, base: -0.15, warm: 0.5 });
  // shoulder, then the near foreleg let down over the edge
  shape(b, [[80, 27], [87, 18], [97, 20], [103, 31], [102, 43], [93, 46], [83, 43], [79, 35]], { round: 14, rim: 0, base: -0.1, warm: 0.7 });
  limb(b, [[95, 41], [102, 42.5], [107, 47], [108.5, 55], [108.5, 62]], s => 4.9 - 1.3 * s + (s > 0.8 ? 1.5 : 0), { warm: 1, rim: 0.35 });
  dots(b, FUR[0], [107, 63, 1, 3], [110, 63, 1, 3]);
  head(b, eyes, ear);
  return b;
}
function head(b, eyes, ear) {
  // ears behind, then the skull, cheeks and a small muzzle
  shape(b, [[95, 24, 1], [94.5, 12], [96 - ear, 0.5 + ear, 1], [103, 5.5], [110, 14, 1]], { round: 5, line: 1 });
  shape(b, [[110, 14, 1], [117, 5.5], [124, 0.5, 1], [125.5, 12], [125, 24, 1]], { round: 5, line: 1 });
  const lobe = hex('#3a2532'), glow = hex('#5c3a48');
  dots(b, lobe, [97 - ear, 6 + ear, 1, 3], [97, 9, 3, 3], [97, 12, 5, 3], [98, 15, 5, 2], [122, 6, 1, 3], [120, 9, 3, 3], [118, 12, 5, 3], [117, 15, 5, 2]);
  dots(b, glow, [97, 10, 1, 5], [98, 12, 1, 3], [122, 10, 1, 5], [121, 12, 1, 3]);
  dots(b, FUR[4], [101, 13, 1, 3], [100, 15, 1, 2], [118, 13, 1, 3], [119, 15, 1, 2]);
  shape(b, [[110, 11.5], [102, 13], [96.5, 18.5], [94.5, 26], [96, 32], [101, 36.5], [106, 39.5], [110, 40.5], [114, 39.5], [119, 36.5], [124, 32], [125.5, 26], [123.5, 18.5], [118, 13]], { round: 13, line: 1, warm: 0.55, dips: [[1.5, 2.2, [[100, 25], [106, 26]]], [1.5, 2.2, [[120, 25], [114, 26]]], [0.8, 1.6, [[104, 30], [104, 35]]], [0.8, 1.6, [[116, 30], [116, 35]]]] });
  shape(b, [[110, 29], [106, 31], [104.5, 34], [107, 37], [110, 37.5], [113, 37], [115.5, 34], [114, 31]], { round: 5, rim: 0, base: 0.35 });
  // eyes: heavy-lidded almonds
  const A = hex('#efb23e'), B = hex('#b9701f'), C = hex('#ffe79c');
  const eye = (x, d) => {                        // x: outer corner, d: toward the nose
    const q = (c, i, y, n) => { for (let k = 0; k < n; k++) dots(b, c, [x + d * (i + k), y]); };
    if (eyes === 0) { q(LINE, 0, 25, 1); q(LINE, 1, 26, 6); q(LINE, 7, 25, 1); q(FUR[4], 1, 25, 6); return; }
    const open = eyes === 1;
    q(LINE, 1, open ? 21 : 23, 5); q(LINE, 0, open ? 22 : 24, 8); q(LINE, -1, 23, 9); q(LINE, -1, 24, 10); q(LINE, -1, 25, 10); q(LINE, 0, 26, 9); q(LINE, 2, 27, 5);
    if (open) { q(A, 1, 22, 5); q(A, 0, 23, 7); q(A, 0, 24, 8); }
    q(A, 0, 25, 8); q(B, 2, 26, 5);
    if (open) q(C, 1, 23, 2);
    dots(b, LINE, [x + d * 4, open ? 22 : 25, 1, open ? 5 : 2]); if (open) dots(b, LINE, [x + d * 3, 23, 1, 3]);
  };
  eye(99, 1); eye(121, -1);
  // nose and mouth
  dots(b, hex('#8a5560'), [109, 31, 3, 1]); dots(b, hex('#5f3a45'), [110, 32]); dots(b, LINE, [110, 33, 1, 2], [108, 35, 2, 1], [111, 35, 2, 1], [107, 34], [113, 34]);
  // whiskers, thin and long
  const w = FUR[6]; dots(b, w, [98, 32, 3, 1], [94, 31, 4, 1], [90, 30, 4, 1], [99, 34, 2, 1], [95, 35, 4, 1], [91, 36, 4, 1], [120, 32, 3, 1], [123, 31, 4, 1], [127, 30, 4, 1], [120, 34, 2, 1], [122, 35, 4, 1], [126, 36, 4, 1]);
}

// ---------- her entrance, posed from footage of real cats ----------
// Walk: Bishop, Pai and Schmitt 2008 (PLoS ONE 3808), a side view at 125 frames a
// second. One stride takes 0.62 s; each foot is down for two thirds of it; the feet
// land hind, fore, hind, fore, each fore 0.28 of a stride after the hind on its side.
// Jump: slow motion clips on Wikimedia Commons ("Katzensprung in Zeitlupe" and
// "Salto - Cat Jump"): coil, long straight launch, level out, forepaws down first
// with the hips still high, then the hind feet.

const placed = (o, fn) => { Object.assign(pose, { gx: 0, gy: 0, flip: false, behind: false }, o); fn(); Object.assign(pose, { gx: 0, gy: 0, flip: false, behind: false }); };
const mix = (a, b, t) => a + (b - a) * t;
const blend = (p, q, t) => p.map((a, i) => [mix(a[0], q[i][0], t), mix(a[1], q[i][1], t), a[2]]);
const curve = (keys, t) => {                     // smooth in-between of [t, value] pairs
  let i = 0; while (i < keys.length - 2 && t > keys[i + 1][0]) i++;
  const u = Math.max(0, Math.min(1, (t - keys[i][0]) / (keys[i + 1][0] - keys[i][0])));
  return mix(keys[i][1], keys[i + 1][1], u * u * (3 - 2 * u));
};
const rad = Math.PI / 180;
// two bones from a to b; side says which way the joint between them bends
function joint(a, b, l1, l2, side) {
  const dx = b[0] - a[0], dy = b[1] - a[1], d = Math.max(3, Math.min(l1 + l2 - 0.05, Math.hypot(dx, dy))), base = Math.atan2(dy, dx);
  const k = Math.acos(Math.max(-1, Math.min(1, (l1 * l1 + d * d - l2 * l2) / (2 * l1 * d))));
  return [a[0] + Math.cos(base - side * k) * l1, a[1] + Math.sin(base - side * k) * l1];
}
const along = list => s => { const f = Math.max(0, Math.min(list.length - 1.001, s * (list.length - 1))), i = Math.floor(f); return mix(list[i], list[i + 1], f - i); };
const LIE = [[24, 46, 1], [16, 41], [14, 31], [19, 20], [30, 12.5], [43, 12], [55, 16.5], [66, 20], [77, 18.5], [87, 14], [98, 14], [108, 22], [111, 34], [110, 46, 1]];

// the head from the side, looking right
function sideHead(b, x, y) {
  x = Math.round(x); y = Math.round(y);
  const big = p => p.map(([X, Y, c]) => [x + (X - x) * 1.1, y + (Y - y) * 1.1, c]);
  shape(b, big([[x + 1, y - 5, 1], [x + 3, y - 10], [x + 6, y - 14, 1], [x + 8, y - 9], [x + 8, y - 3, 1]]), { round: 4, line: 1 });
  shape(b, big([[x - 9, y - 3], [x - 7, y - 8], [x, y - 10], [x + 6, y - 8], [x + 10, y - 3], [x + 14, y + 1], [x + 14, y + 5], [x + 9, y + 8], [x + 1, y + 9], [x - 6, y + 6]]), { round: 10, warm: 0.5 });
  shape(b, big([[x - 8, y - 4, 1], [x - 7, y - 10], [x - 4, y - 15.5, 1], [x, y - 11], [x + 2, y - 6, 1]]), { round: 4, line: 1 });
  dots(b, hex('#4b2f3e'), [x - 5, y - 11, 2, 4], [x - 4, y - 7, 3, 1]);
  dots(b, LINE, [x + 5, y - 3, 4, 1], [x + 4, y - 2, 6, 3], [x + 5, y + 1, 4, 1]);
  dots(b, hex('#efb23e'), [x + 5, y - 2, 4, 2]); dots(b, hex('#b9701f'), [x + 6, y, 3, 1]); dots(b, hex('#ffe79c'), [x + 5, y - 2]); dots(b, LINE, [x + 7, y - 2, 1, 3]);
  dots(b, hex('#8a5560'), [x + 14, y + 1, 1, 2]); dots(b, LINE, [x + 10, y + 5, 4, 1]);
  dots(b, FUR[6], [x + 9, y + 3], [x + 6, y + 4, 3, 1], [x + 2, y + 5, 4, 1], [x + 8, y + 6], [x + 5, y + 7, 3, 1]);
}

// One foot in the walk. ph: 0 to 1 from the moment it lands. Gives how far it is
// ahead of its hip or shoulder, its height, and the angle of the foot.
const STRIDE = 60, DUTY = 2 / 3;
function foot(ph, ahead, hind) {
  ph = ((ph % 1) + 1) % 1;
  const tilt = hind ? curve([[0, 38], [0.3, 55], [0.55, 72], [0.667, 92], [0.76, 112], [0.88, 62], [1, 38]], ph)
    : curve([[0, 62], [0.12, 82], [0.45, 92], [0.62, 112], [0.72, 158], [0.84, 128], [0.94, 60], [1, 62]], ph);
  if (ph < DUTY) return [ahead - STRIDE * ph, 0, tilt];
  const u = (ph - DUTY) / (1 - DUTY), e = u * u * (3 - 2 * u);
  return [ahead - 40 + 40 * e, -(hind ? 4.5 : 6) * Math.sin(Math.PI * Math.pow(u, 0.8)), tilt];
}
const GROUND = 44.6;
function walkPose(ph) {
  const f = (o, ahead, hind) => { const [x, y, t] = foot(ph + o, ahead, hind); return [x, GROUND + y, t]; };
  const dip = Math.sin(ph * Math.PI * 4) * 0.5;
  return {
    hip: [0, 19.5 + dip], sh: [42, 20.5 - dip], arch: 0.5, head: [58.5, 15.5 - dip * 0.4], tail: [-162, 95, 6, ph],
    hind: [f(0, 18, true), f(0.5, 18, true)], fore: [f(0.72, 21, false).map((v, i) => i ? v : v + 42), f(0.22, 21, false).map((v, i) => i ? v : v + 42)]
  };
}
// Draws her facing right with her hip at x = at. Points are measured from the hip.
// hind and fore are [near, far] feet: [x, y, angle of the foot]. sx narrows her as she turns.
function rig(b, p, at = 46, { sx = 1, back = false, plump = 0 } = {}) {
  const mid = 21, X = x => at + mid + (x - mid) * sx, P = q => [X(q[0]), q[1]];
  const hip = P(p.hip), sh = P(p.sh), hd = P(p.head);
  // tail: a chain of short pieces that starts at one angle and curls to another
  const pitch = Math.atan2(p.sh[1] - p.hip[1], p.sh[0] - p.hip[0]);
  const rump = [hip[0] - 8 * Math.cos(pitch) * sx, hip[1] - 3.5 - 8 * Math.sin(pitch)];
  let [a0, curl, wave, wp] = p.tail, tx = rump[0] + 4 * sx, ty = rump[1] + 1; const tail = [[tx, ty]];
  for (let i = 1; i <= 9; i++) { const s = i / 9, a = (-a0 - 360 + curl * s * s + wave * Math.sin((wp * 2 - s * 0.7) * Math.PI)) * rad; tx += Math.cos(a) * 4.7 * mix(1, sx, 0.6); ty -= Math.sin(a) * -4.7; tail.push([tx, ty]); }
  limb(b, tail, tailWide, { base: -0.2, rim: 0.7, warm: 0.3 });

  const leg = (f, hind, far) => {
    const root = hind ? [hip[0] + (far ? 2 : 0), hip[1] + 0.5] : [sh[0] + (far ? 2 : 0) + (X(f[0]) - sh[0]) * 0.14, sh[1] + 1.5];
    const toe = [X(f[0]) + (far ? 2 : 0), f[1] - (far ? 0.6 : 0)], m = hind ? 9.5 : 4.5, a = f[2] * rad;
    const ankle = [toe[0] - Math.cos(a) * m * mix(1, sx, 0.8), toe[1] - Math.sin(a) * m];
    const knee = hind ? joint(root, ankle, 12.5, 12.5, 1) : joint(root, ankle, 11.5, 12, -1);
    const o = { base: far ? -0.75 : -0.05, rim: far ? 0 : 0.2, warm: 0.5, round: hind ? 5 : 4 };
    limb(b, [root, knee, ankle, toe], along(hind ? [far ? 6 : 7.4, 4.6, 2.1, 2.1] : [far ? 4.6 : 5.6, 3.5, 2.3, 2.3]), o);
    const flat = Math.max(0, 1 - Math.max(0, f[2] - 95) / 50);
    limb(b, [[toe[0] - 0.5, toe[1]], [toe[0] + 2.8 * flat * mix(1, sx, 0.8), toe[1] + 0.2]], () => 2.2, o);
  };
  leg(p.hind[1], true, true); leg(p.fore[1], false, true);
  // trunk and neck are one form along the spine
  const m1 = [mix(hip[0], sh[0], 0.36), mix(hip[1], sh[1], 0.36) - p.arch], m2 = [mix(hip[0], sh[0], 0.7), mix(hip[1], sh[1], 0.7) - p.arch * 0.6 + 0.6];
  const nose = [hd[0] - (back ? 0 : 3 * sx), hd[1] + 1];
  limb(b, [[hip[0] - 3.5 * sx, hip[1] - 0.5], [hip[0] + 3 * sx, hip[1] - 1], m1, m2, [sh[0], sh[1] - 1], nose], along([8, 8.9, 8, 8.6, 8.7, 6.4].map(w => w + plump * 3)), { round: 9, warm: 0.7 });
  leg(p.hind[0], true, false); leg(p.fore[0], false, false);
  // back: she looks the other way, over her shoulder
  if (back) { pose.flip = !pose.flip; sideHead(b, 140 - hd[0], hd[1]); pose.flip = !pose.flip; } else sideHead(b, hd[0], hd[1]);
}

// The jump, as the footage shows it: [hip], [shoulder], back arch, [head], fore paws, hind feet, tail.
// Paws are measured from the shoulder and hip. The book hides whatever is below its edge.
const JUMP = [
  [[0, 78], [28, 52], 1, [39, 40], [13, 9, 150], [-12, 24, 60], [-150, -30]],
  [[8, 60], [42, 35], 0, [55, 25], [13, 9, 150], [-21, 24, 80], [-150, -30]],
  [[20, 43], [58, 23], 0, [72, 16], [14, 10, 140], [-26, 19, 110], [-165, -20]],
  [[35, 30], [76, 18], 0.5, [91, 13.5], [18, 12, 110], [-26, 17, 130], [-185, 10]],
  [[50, 21], [92, 18], 1.5, [108, 14.5], [23, 13, 70], [-17, 21, 120], [-195, 40]],
  [[63, 17], [105, 22], 3, [121, 18], [21, 21, 62], [-9, 23, 100], [-205, 70]],
  [[75, 16], [114, 25.5], 4, [130, 20], [12, 19.1, 80], [2, 23, 80], [-210, 95]],
  [[86, 19], [121, 27], 4, [137, 20], [5, 17.6, 92], [12, 24.5, 45], [-200, 100]],
  [[94, 25], [129, 25.5], 3, [145, 19], [-3, 19.1, 98], [7, 19.6, 40], [-185, 100]],
  [[100, 23], [140, 22.5], 1.5, [156, 17], [-14, 22.1, 112], [1, 21.6, 50], [-170, 100]]
];
function jumpPose(i) {
  const [h, s, arch, hd, f, k, t] = JUMP[i], r = q => [q[0] - h[0], q[1]];
  const paw = (o, q, dx, dy) => [o[0] - h[0] + q[0] + dx, Math.min(o[1] + q[1] + dy, h[1] > 40 ? 99 : GROUND), q[2]];
  return { hip: [0, h[1]], sh: r(s), arch, head: r(hd), tail: [t[0], t[1], 0, 0], fore: [paw(s, f, 0, 0), paw(s, f, 5, -1.5)], hind: [paw(h, k, 0, 0), paw(h, k, 5, -1)] };
}
const mixPose = (p, q, t) => { const m = (a, c) => a.map((v, i) => Array.isArray(v) ? m(v, c[i]) : mix(v, c[i], t)); return { hip: m(p.hip, q.hip), sh: m(p.sh, q.sh), arch: mix(p.arch, q.arch, t), head: m(p.head, q.head), tail: m(p.tail, q.tail), fore: m(p.fore, q.fore), hind: m(p.hind, q.hind) }; };

// standing still, and folding down
const STILL = { hip: [0, 19.5], sh: [42, 20.5], arch: 0.5, head: [58, 15.5], tail: [-165, 90, 0, 0], hind: [[-3, GROUND, 58], [6, GROUND, 58]], fore: [[43, GROUND, 88], [36, GROUND, 88]] };
const CROUCH = { hip: [0, 27.5], sh: [44, 28], arch: 1, head: [61, 21], tail: [-205, 40, 0, 0], hind: [[6, GROUND, 20], [12, GROUND, 20]], fore: [[50, GROUND, 60], [45, GROUND, 60]] };
function flop(b, t, eyes) {                      // the last of it: from a crouch to lying down
  limb(b, blend(tailLine(0).map(([x, y], i) => [27 - i * 3, 36 + i * 0.9]), tailLine(0), t), tailWide, { base: -0.2, rim: 0.7, warm: 0.4 });
  limb(b, [[98, 38], [112, 41], [126, 42.5], [133, 42.5]].map(([x, y]) => [mix(104, x, t), y]), s => 4.6 - 0.8 * s, { warm: 1, rim: 0.6 });
  shape(b, LIE.map(([x, y, c]) => [mix(x + (62 - x) * 0.13, x, t), y + (1 - t) * (y < 40 ? 1.5 : 0), c]), { round: 16, warm: 0.8, dips: [[1.8, 4.5, [[57, 19], [57, 30], [52, 40]]]] });
  placed({ gx: Math.round(mix(-4, 0, t)), gy: 0 }, () => head(b, eyes, 0));
}

const peek = (b, dy, eyes = 1, ear = 0, paws = false) => {
  placed({ gx: -40, gy: dy, behind: true }, () => head(b, eyes, ear));
  if (paws) [44, 80].forEach(x => { limb(b, [[x, 44], [x, 50]], s => 4 + 0.4 * s, { rim: 0.8, warm: 0.6 }); dots(b, FUR[0], [x - 2, 51, 1, 3], [x + 1, 51, 1, 3]); });
};
const left = (b, fn) => { pose.flip = true; pose.behind = true; fn(); pose.flip = pose.behind = false; };

// Her entrance, one row for each picture: [paint, beats of 52 ms it stays up, how far
// right of her resting place it is drawn].
const ENTRANCE = (() => {
  const out = [], FROM = 206;                    // she comes up over the right-hand page
  const look = (paint, beats) => out.push([paint, beats, FROM - 14]);
  look(() => {}, 7); look(b => peek(b, 37), 1); look(b => peek(b, 33), 6); look(b => peek(b, 33, 1, 1), 2); look(b => peek(b, 33), 3); look(b => peek(b, 25), 1); look(b => peek(b, 19), 1);
  look(b => peek(b, 18), 11); look(b => peek(b, 18, 0), 2); look(b => peek(b, 18), 5); look(b => peek(b, 21, 0.5), 1); look(b => peek(b, 30), 1); look(b => peek(b, 40), 3);
  // hip: how far she has travelled to the left
  const side = (p, hip, beats = 1, o) => out.push([b => left(b, () => rig(b, p, 46, o)), beats, FROM - Math.round(hip)]);
  JUMP.forEach((k, i) => side(jumpPose(i), k[0][0]));
  let hip = JUMP[JUMP.length - 1][0][0]; const END = 238, N = 12;
  const steps = Math.round((END - hip) / 5), start = -steps / N;
  for (let i = 1; i <= steps; i++) {
    hip += 5; const w = walkPose(start + i / N + 1.62 - 0.62 + 0);
    side(i < 3 ? mixPose(jumpPose(JUMP.length - 1), w, i / 3) : w, hip);
  }
  // the turn: she slows, looks at you, swings round toward you, and faces the other way
  const last = walkPose(0), rest = out[out.length - 1][2];
  const pull = (p, by) => ({ ...p, head: [p.head[0] - by, p.head[1] - 0.5] });
  side(mixPose(last, STILL, 0.6), hip + 2); side(STILL, hip + 3, 3); side(pull(STILL, 5), hip + 3, 4, { back: true });
  const swing = (sx, right, beats, t = 0) => {
    const p = mixPose(STILL, CROUCH, t);
    out.push([b => right ? rig(b, p, 42, { sx, plump: t }) : left(b, () => rig(b, pull(p, 9), 46, { sx, back: true })), beats, right ? 0 : Math.round(mix(rest - 3, 0, 1 - sx))]);
  };
  swing(0.75, false, 1); swing(0.5, false, 1); swing(0.3, false, 1); swing(0.35, true, 1); swing(0.6, true, 1); swing(0.85, true, 1); swing(1, true, 3);
  swing(1, true, 1, 0.3); swing(1, true, 1, 0.6); swing(1, true, 2, 0.85); swing(1, true, 3, 1);
  out.push([b => flop(b, 0, 0.5), 2, 0], [b => flop(b, 0.6, 0.5), 2, 0], [b => flop(b, 1, 0), 3, 0]);
  return out;
})();


// ---------- the sheet: every picture with its shadow already under it ----------
const STEPS = 24, COLS = 12, frames = [], under = b => { const s = shade(b); for (let i = 0; i < W * H; i++) if (b[i * 4 + 3]) s.set(b.subarray(i * 4, i * 4 + 4), i * 4); return s; };
const add = b => frames.push(under(b)) - 1;
const acts = ENTRANCE.map(([paint, beats, dx]) => { const b = layer(); paint(b); return [add(b), beats, dx]; });
const tails = Array.from({ length: STEPS }, (_, i) => add(tail(i / STEPS)));
const faces = {}; for (const e of [0, 0.5, 1]) for (const r of [0, 1]) faces[`${e}${r}`] = add(cat(e, r));
const w = W * COLS, h = H * Math.ceil(frames.length / COLS), raw = Buffer.alloc((w * 4 + 1) * h);
frames.forEach((f, n) => { for (let y = 0; y < H; y++) Buffer.from(f.buffer, y * W * 4, W * 4).copy(raw, (Math.floor(n / COLS) * H + y) * (w * 4 + 1) + 1 + (n % COLS) * W * 4); });
const chunk = (t, d) => { const l = Buffer.alloc(4), c = Buffer.alloc(4), b = Buffer.concat([Buffer.from(t), d]); l.writeUInt32BE(d.length); c.writeUInt32BE(zlib.crc32(b)); return Buffer.concat([l, b, c]); };
const head0 = Buffer.alloc(13); head0.writeUInt32BE(w, 0); head0.writeUInt32BE(h, 4); head0[8] = 8; head0[9] = 6;
const root = new URL('../', import.meta.url);
fs.mkdirSync(new URL('assets/progress/', root), { recursive: true });
fs.writeFileSync(new URL('assets/progress/cat.png', root), Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', head0), chunk('IDAT', zlib.deflateSync(raw, { level: 9 })), chunk('IEND', Buffer.alloc(0))]));
fs.writeFileSync(new URL('src/progress/catframes.js', root), `// Made by tools/paint-cat.mjs. Do not edit by hand.
export const CAT = ${JSON.stringify({ w: W, h: H, ox: OX, edge: EDGE, tails, faces })};
// her entrance: [picture, beats of 52 ms, how far right of her resting place]
export const ENTRANCE = ${JSON.stringify(acts)};
`);
console.log(frames.length, 'pictures', w + 'x' + h);

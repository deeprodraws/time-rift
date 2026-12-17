// A battle tank for the balcony view, built from 3D parts and painted in the
// street's own perspective. Tanks in the outer streets show their inner side,
// and every one shows its deck, because you are looking down on it.
// Units are panel pixels at s = 1. x is across, y is up, z is away from you
// (0 is the front of the tank).

export const SIZES = 18;
const RES = 2;                  // texture pixels per panel pixel
const BIG = 1.14;               // how much of its street a tank fills
const FOCAL = 420;

const OLIVE = [86, 92, 58], DARK = [52, 55, 38], RUBBER = [38, 36, 32], WHEEL = [70, 74, 50];
const STEEL = [92, 90, 82], BLACK = [12, 12, 10], GLASS = [190, 180, 130], HIDE = [160, 118, 88];

const LIGHT = (() => { const v = [-0.45, 0.78, -0.44], l = Math.hypot(...v); return v.map(n => n / l); })();

// ---------------------------------------------------------------- parts
// A part is a list of faces that bound one solid. Parts paint in list order.

const prism = (profile, x0, x1, col) => {       // a (z, y) outline pushed across x
  const a = profile.map(([z, y]) => [x0, y, z]), b = profile.map(([z, y]) => [x1, y, z]);
  const faces = [{ pts: a, col }, { pts: b, col }];
  a.forEach((p, i) => { const j = (i + 1) % a.length; faces.push({ pts: [p, a[j], b[j], b[i]], col }); });
  return faces;
};
const box = (x0, x1, y0, y1, z0, z1, col) => prism([[z0, y0], [z1, y0], [z1, y1], [z0, y1]], x0, x1, col);

const frustum = (cx, cz, y0, y1, r0, r1, col, sq = 1, n = 10) => {   // round, narrowing upward
  const ring = (r, y) => Array.from({ length: n }, (_, i) => { const a = (i + 0.5) / n * Math.PI * 2; return [cx + Math.cos(a) * r, y, cz + Math.sin(a) * r * sq]; });
  const lo = ring(r0, y0), hi = ring(r1, y1);
  const faces = [{ pts: hi, col }, { pts: lo, col }];
  lo.forEach((p, i) => { const j = (i + 1) % n; faces.push({ pts: [p, lo[j], hi[j], hi[i]], col }); });
  return faces;
};

const tube = (from, to, r, col, n = 8) => {       // a round bar between two points, lying level
  const d = to.map((v, i) => v - from[i]), l = Math.hypot(...d), u = d.map(v => v / l);
  const side = [u[2], 0, -u[0]], sl = Math.hypot(...side), s = side.map(v => v / sl);
  const up = [u[1] * s[2] - u[2] * s[1], u[2] * s[0] - u[0] * s[2], u[0] * s[1] - u[1] * s[0]];
  const ring = p => Array.from({ length: n }, (_, i) => { const a = i / n * Math.PI * 2; return p.map((v, k) => v + (s[k] * Math.cos(a) + up[k] * Math.sin(a)) * r); });
  const a = ring(from), b = ring(to);
  const faces = [{ pts: a, col }, { pts: b, col }];
  a.forEach((p, i) => { const j = (i + 1) % n; faces.push({ pts: [p, a[j], b[j], b[i]], col }); });
  return faces;
};

// flat shapes stuck on an outer side, seen only from that side
const disc = (x, y, z, r, col, side) => ({ normal: [side, 0, 0], col, pts: Array.from({ length: 10 }, (_, i) => { const a = i / 10 * Math.PI * 2; return [x, y + Math.sin(a) * r, z + Math.cos(a) * r]; }) });

function model(aim, frame) {
  const parts = [];
  const add = (...p) => parts.push(...p);

  // tracks, wheels and the links that move
  for (const side of [-1, 1]) {
    const x0 = side * 26, x1 = side * 43;
    add(prism([[0, 9], [12, 0], [120, 0], [134, 10], [128, 21], [8, 21]], x0, x1, RUBBER));
    const wheels = [];
    for (let i = 0; i < 6; i++) {
      const z = 18 + i * 20;
      wheels.push(disc(x1 + side * 0.3, 9, z, 9, BLACK, side), disc(x1 + side * 0.6, 9, z, 7, WHEEL, side), disc(x1 + side * 0.9, 9, z, 2.5, STEEL, side));
    }
    add(wheels);
    const links = [];
    for (let y = 2 + frame * 2.5; y < 20; y += 5) {
      const z = y < 9 ? 12 * (9 - y) / 9 : (y - 9) * 8 / 12;      // on the front curve
      links.push({ normal: [0, 0, -1], col: STEEL, pts: [[x0 + side, y, z - 0.5], [x1 - side, y, z - 0.5], [x1 - side, y + 2, z - 0.5], [x0 + side, y + 2, z - 0.5]] });
    }
    add(links);
  }

  // hull: a long low box with a sloped front plate
  add(prism([[4, 9], [-2, 16], [34, 30], [130, 29], [134, 14], [120, 8], [14, 8]], -27, 27, OLIVE));
  for (const side of [-1, 1]) {
    add(box(side * 27, side * 44, 21, 24, 8, 132, OLIVE));              // fenders
    add(box(side * 43, side * 45.5, 14, 23, 16, 124, DARK));            // side skirts
    for (let z = 40; z < 120; z += 27) add(box(side * 45.5, side * 46, 14, 23, z, z + 1.5, BLACK));
    for (let z = 44; z < 110; z += 34) add(box(side * 30, side * 42, 24, 28, z, z + 24, DARK));   // stowage bins
    add(box(side * 31, side * 38, 24, 29, 13, 17, DARK), box(side * 32.5, side * 36.5, 25, 28, 12, 13, GLASS));   // lamps
  }
  // splash board and armour blocks across the front plate
  for (let i = -2; i <= 2; i++) add(prism([[10, 21], [22, 26], [21, 28.5], [9, 23.5]], i * 10 - 4.4, i * 10 + 4.4, OLIVE));
  add(box(-25, 25, 30, 31.5, 36, 38, DARK));
  // spare fuel drums at the back
  for (const side of [-1, 1]) add(tube([side * 3, 37, 140], [side * 30, 37, 140], 8, DARK));

  // the turret: a wide flat dome with blocks around its face
  add(frustum(0, 72, 29, 33, 31, 31, DARK, 1.05, 12));
  add(frustum(0, 72, 33, 43, 34, 25, OLIVE, 1.05, 12));
  add(frustum(0, 74, 43, 47, 25, 16, OLIVE, 1.05, 12));
  for (const side of [-1, 1]) {
    add(prism([[34, 33], [50, 33], [48, 43], [38, 42]], side * 6, side * 17, OLIVE));
    add(prism([[42, 33], [58, 33], [56, 42], [46, 41]], side * 18, side * 28, OLIVE));
    for (let i = 0; i < 3; i++) add(tube([side * (27 + i * 2), 40 + i * 0.5, 66 + i * 7], [side * (34 + i * 2), 45, 60 + i * 7], 2, DARK, 6));   // smoke launchers
  }
  add(box(-20, 20, 34, 42, 100, 112, DARK));                            // bustle
  // hatches, and the commander looking out
  add(frustum(-11, 76, 47, 49, 8, 8, DARK), frustum(12, 72, 47, 51, 9, 8, DARK));
  add(frustum(12, 72, 51, 58, 4.5, 4.5, DARK, 1, 8), frustum(12, 72, 56, 60, 3.2, 3.2, HIDE, 1, 8), frustum(12, 72, 59, 64, 4.4, 2.5, BLACK, 1, 8));
  add(box(-3, 3, 47, 52, 56, 62, DARK), box(-2, 2, 48.5, 51, 55.4, 56, GLASS));     // sight
  add(box(-21, -20.6, 47, 70, 96, 96.4, DARK));                        // antenna

  // the long gun, swung a little toward the middle of the street
  const root = [0, 38, 44], end = [aim * 58, 33, -44];
  const at = f => root.map((v, i) => v + (end[i] - v) * f);
  add(box(-7, 7, 33, 43, 38, 46, DARK));
  add(tube(root, at(0.96), 3.6, STEEL));
  add(tube(at(0.46), at(0.64), 5.2, OLIVE));                            // fume extractor
  add(tube(at(0.93), at(1), 4.6, DARK), [{ normal: end.map((v, i) => v - root[i]), col: BLACK, pts: tube(at(1), at(1.01), 2.4, BLACK)[1].pts }]);
  return parts;
}

// ---------------------------------------------------------------- painting

const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const mean = pts => pts.reduce((m, p) => [m[0] + p[0] / pts.length, m[1] + p[1] / pts.length, m[2] + p[2] / pts.length], [0, 0, 0]);
const hash = (x, y) => { const v = Math.sin(x * 12.9898 + y * 78.233) * 43758.5453; return v - Math.floor(v); };

function fill(c, col, pts) {
  c.fillStyle = col;
  const ys = pts.map(p => p[1]);
  for (let y = Math.floor(Math.min(...ys)); y < Math.max(...ys); y++) {
    const xs = [];
    pts.forEach(([x1, y1], i) => {
      const [x2, y2] = pts[(i + 1) % pts.length];
      if ((y1 <= y + 0.5) !== (y2 <= y + 0.5)) xs.push(x1 + (y + 0.5 - y1) * (x2 - x1) / (y2 - y1));
    });
    xs.sort((a, b) => a - b);
    for (let i = 0; i < xs.length; i += 2) c.fillRect(Math.round(xs[i]), y, Math.max(1, Math.round(xs[i + 1]) - Math.round(xs[i])), 1);
  }
}

// Paints one tank and returns where its front, on the ground, sits in the
// picture (as a fraction of its size). view: { offset, height, s } where offset
// is how far its street is from the middle and height is the eye above ground.
export function paintTank(S, key, { offset, height, s, frame }) {
  if (S.textures.exists(key)) return S.textures.get(key).customData;
  const dist = FOCAL / s;
  const eye = [-offset, height, -dist];
  const project = ([x, y, z]) => { const k = FOCAL / (dist + z) * RES; return [(offset + x) * k - offset * s * RES, (height - y) * k - height * s * RES]; };
  const shade = (col, n, y) => {
    const lit = 0.55 + 0.75 * Math.max(0, dot(n, LIGHT));
    const dust = Math.max(0, 1 - y / 22) * 0.35;                 // road dust low down
    return `rgb(${col.map((v, i) => Math.round(Math.min(255, v * lit * (1 - dust) + [104, 88, 70][i] * dust))).join(',')})`;
  };

  const drawn = [];
  for (const faces of model(Math.sign(-offset) || 0.35, frame)) {
    const all = Array.isArray(faces) ? faces : [faces];
    const middle = mean(all.flatMap(f => f.pts));
    for (const f of all) {
      const centre = mean(f.pts);
      let n = f.normal || cross(sub(f.pts[1], f.pts[0]), sub(f.pts[2], f.pts[0]));
      const len = Math.hypot(...n) || 1;
      n = n.map(v => v / len);
      if (!f.normal && dot(n, sub(centre, middle)) < 0) n = n.map(v => -v);
      if (dot(n, sub(eye, centre)) <= 0) continue;
      drawn.push({ col: shade(f.col, n, centre[1]), pts: f.pts.map(p => project(p.map(v => v * BIG))) });
    }
  }
  const shadow = [[-52, 0, -4], [52, 0, -4], [56, 0, 150], [-48, 0, 150]].map(p => project(p.map(v => v * BIG)));
  const xs = [], ys = [];
  [shadow, ...drawn.map(d => d.pts)].forEach(p => p.forEach(([x, y]) => { xs.push(x); ys.push(y); }));
  const x0 = Math.floor(Math.min(...xs)) - 2, y0 = Math.floor(Math.min(...ys)) - 2;
  const w = Math.ceil(Math.max(...xs)) - x0 + 2, h = Math.ceil(Math.max(...ys)) - y0 + 2;
  const tex = S.textures.createCanvas(key, w, h), c = tex.getContext();
  const move = pts => pts.map(([x, y]) => [x - x0, y - y0]);
  drawn.forEach(d => fill(c, d.col, move(d.pts)));

  // grime, then a thin dark rim, then the shadow underneath everything
  const img = c.getImageData(0, 0, w, h), a = img.data;
  const solid = new Uint8Array(w * h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = y * w + x;
    if (a[i * 4 + 3] < 200) continue;
    solid[i] = 1;
    const patch = hash(Math.floor(x / (6 * s + 2)), Math.floor(y / (4 * s + 2))) < 0.22 ? -11 : 0;
    const grain = (hash(x, y) - 0.5) * 14 + patch;
    for (let k = 0; k < 3; k++) a[i * 4 + k] = Math.max(0, Math.min(255, a[i * 4 + k] + grain));
  }
  for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) {
    const i = y * w + x;
    if (!solid[i] && (solid[i - 1] || solid[i + 1] || solid[i - w] || solid[i + w])) a.set([14, 12, 16, 210], i * 4);
  }
  c.putImageData(img, 0, 0);
  c.globalCompositeOperation = 'destination-over';
  fill(c, 'rgba(6,4,12,0.5)', move(shadow));
  c.globalCompositeOperation = 'source-over';
  tex.refresh();
  tex.customData = { ox: -x0 / w, oy: -y0 / h, scale: 1 / RES };
  return tex.customData;
}

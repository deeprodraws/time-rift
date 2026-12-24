// The bicycle: a sturdy black safety bicycle with a sprung leather saddle, swept
// back handlebars and a brass lamp. The rider's feet turn the pedals.
//
// Wheels, spokes and frame tubes are thin, so they are inked straight onto the
// picture without the brush's outline: that is what keeps daylight in the wheels.
// Solid parts (legs, saddle, lamp) use the brush and finish() like every ride.
import { brush, finish, ramp, mix, hex, PANTS, BOOT, wear, robe, bare } from './brush.js';

const SIZE = { side: [56, 40], down: [36, 44], up: [36, 44] };

const TYRE = hex('#1d1822'), TYRE_LIT = hex('#423d4c'), RIM = hex('#6f7486'), SPOKE = hex('#b4bac6'), HUB = hex('#e4e6ea'),
  TUBE = ['#0f0c15', '#2c2937', '#686c84', '#a9b0c2'].map(hex), INK = hex('#120d1a'), GLOW = hex('#fff6cf');
const LEATHER = ramp('#94552c'), BRASS = ramp('#dca43a'), STEEL = ramp('#8d93a4'),
  RED = ramp('#d2322e');
const dark = r => r.map(c => mix(c, hex('#1c1230'), 0.42));

// A picture built up in order: finished brush work and bare ink, each either
// behind the rider or (top) in front of him.
function sheet(w, h) {
  const base = new Uint8ClampedArray(w * h * 4), top = new Uint8ClampedArray(w * h * 4);
  const ink = (c, x, y, front = false) => {
    x = Math.round(x); y = Math.round(y);
    if (x < 0 || y < 0 || x >= w || y >= h) return;
    const i = (y * w + x) * 4;
    base.set([c[0], c[1], c[2], 255], i);
    if (front) top.set([c[0], c[1], c[2], 255], i);
  };
  return {
    ink,
    line(c, ax, ay, bx, by, front = false) {
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
      for (let i = 0; i <= n; i++) ink(c, ax + (bx - ax) * i / n, ay + (by - ay) * i / n, front);
    },
    solid(front, paint) {
      const b = brush(w, h);
      paint(b);
      const d = finish(b).base;
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
        const i = (y * w + x) * 4;
        if (d[i + 3]) ink([d[i], d[i + 1], d[i + 2]], x, y, front);
      }
    },
    done: () => ({ w, h, base, top })
  };
}

// Where a knee goes between a hip and an ankle; way is which side it bends to.
function bend(hip, ankle, a, c, way) {
  const dx = ankle[0] - hip[0], dy = ankle[1] - hip[1], d = Math.min(Math.hypot(dx, dy), a + c - 0.01);
  const t = (a * a - c * c + d * d) / (2 * d), o = Math.sqrt(Math.max(0, a * a - t * t));
  return [hip[0] + dx / d * t + way * dy / d * o, hip[1] + dy / d * t - way * dx / d * o];
}

// The crank angle of the near foot, clockwise from straight up.
const TURN = [135, 0, 90, 180, 270];
const RAD = Math.PI / 180;

// ---------------------------------------------------------------- the side view

function wheel(s, cx, cy, r, f) {
  const spin = f * 15;                       // six spokes, so four steps make one clean loop
  for (let a = 0; a < 6; a++) {
    const t = (a * 60 + spin) * RAD;
    s.line(SPOKE, cx, cy, cx + Math.cos(t) * (r - 1.5), cy + Math.sin(t) * (r - 1.5));
  }
  for (let y = Math.floor(cy - r - 1); y <= cy + r + 1; y++) for (let x = Math.floor(cx - r - 1); x <= cx + r + 1; x++) {
    const d = Math.hypot(x - cx, y - cy);
    if (d <= r + 0.4 && d > r - 0.7) s.ink(x - cx + (y - cy) < -r * 0.9 ? TYRE_LIT : TYRE, x, y);
    else if (d <= r - 0.7 && d > r - 1.5 && x - cx + y - cy > 1) s.ink(RIM, x, y);   // the rim catches light low down
  }
}

// A frame tube: a lit line with its shadow under it.
function tube(s, a, b, front = false) {
  const steep = Math.abs(b[1] - a[1]) > Math.abs(b[0] - a[0]), ox = steep ? 1 : 0, oy = steep ? 0 : 1;
  s.line(TUBE[0], a[0] + ox, a[1] + oy, b[0] + ox, b[1] + oy, front);
  s.line(TUBE[2], a[0], a[1], b[0], b[1], front);
}

function sideLeg(s, hip, crank, turn, pants, boot, front) {
  const px = crank[0] + Math.sin(turn * RAD) * 3, py = crank[1] - Math.cos(turn * RAD) * 3;
  const ankle = [px - 1, py - 2], knee = bend(hip, ankle, 6.4, 6.4, 1);
  s.line(HUB, crank[0], crank[1], px, py, front);
  if (!bare) s.solid(front, b => {
    b.rim(0.6);
    b.limb(boot, knee[0], knee[1], 1.5, ankle[0], ankle[1], 1.1, 0.05);
    b.limb(boot, ankle[0], ankle[1] + 0.6, 1, ankle[0] + 2.6, ankle[1] + 0.8, 0.8, 0.1, false);
    b.limb(pants, hip[0], hip[1], 2.1, knee[0], knee[1], 1.6);
    b.limb(pants, knee[0], knee[1], 1.6, knee[0] + (ankle[0] - knee[0]) * 0.45, knee[1] + (ankle[1] - knee[1]) * 0.45, 1.4, 0, false);
    robe(b, knee, ankle, 1.9, pants);
  });
  s.line(TUBE[3], px - 1, py + 1, px + 1, py + 1, front);      // the pedal under the boot
}

function sideView(f) {
  const s = sheet(...SIZE.side), g = 37;
  const rear = [13, g - 8], fore = [43, g - 8], crank = [27, g - 7], seat = [22, g - 15], head = [37, g - 17];
  const hip = [23, g - 17];

  wheel(s, ...rear, 8, f);
  wheel(s, ...fore, 8, f);
  sideLeg(s, [hip[0] + 1, hip[1]], crank, TURN[f] + 180, dark(PANTS), dark(BOOT), false);

  // mudguards
  for (let a = 185; a <= 300; a += 4) s.ink(TUBE[a > 225 && a < 255 ? 2 : 1], rear[0] + Math.cos(a * RAD) * 9, rear[1] + Math.sin(a * RAD) * 9);
  for (let a = 215; a <= 320; a += 4) s.ink(TUBE[a > 225 && a < 255 ? 2 : 1], fore[0] + Math.cos(a * RAD) * 9, fore[1] + Math.sin(a * RAD) * 9);
  // chain, its links running
  for (let x = rear[0]; x <= crank[0]; x++) {
    s.ink((x + f) % 2 ? STEEL[3] : TUBE[1], x, g - 9); s.ink((x - f + 8) % 2 ? STEEL[3] : TUBE[1], x, g - 5);
  }
  // diamond frame
  tube(s, [rear[0], rear[1]], [seat[0] + 1, seat[1] + 3]);
  tube(s, [rear[0], rear[1]], crank);
  tube(s, [seat[0], seat[1]], crank);
  tube(s, crank, [head[0] + 0.5, head[1] + 4]);
  tube(s, [seat[0] + 1, seat[1] + 2], [head[0], head[1] + 2]);
  // fork, raked forward
  tube(s, [head[0], head[1] - 1], [39, g - 12]);
  tube(s, [39, g - 12], fore);
  for (const c of [rear, fore]) { s.ink(HUB, c[0], c[1]); s.ink(TUBE[0], c[0] + 1, c[1]); s.ink(STEEL[2], c[0], c[1] + 1); }
  // chain wheel
  for (let y = -3; y <= 3; y++) for (let x = -3; x <= 3; x++) {
    const d = Math.hypot(x, y);
    if (d < 2.6) s.ink(d > 1.6 ? BRASS[3] : d < 0.5 ? HUB : TUBE[1], crank[0] + x, crank[1] + y);
  }

  s.solid(false, b => {                       // saddle on a coil spring
    b.dot(STEEL[1], 18, g - 14, 2, 1); b.dot(STEEL[0], 18, g - 13, 3, 1);
    b.limb(LEATHER, 17, g - 16, 1.6, 27, g - 16, 0.7, 0.1);
  });
  // stem and lamp
  s.solid(true, b => {
    b.oval(BRASS, 41, g - 17, 1.7, 1.9, 0.05);
    b.dot(GLOW, 43, g - 18, 1, 3);
  });
  tube(s, [37, g - 22], [37, g - 18], true);
  // handlebar: out over the wheel, then swept back to the grip
  s.line(STEEL[4], 37, g - 22, 32, g - 21, true); s.line(STEEL[0], 38, g - 21, 33, g - 20, true);
  s.solid(true, b => b.limb(LEATHER, 30, g - 20, 0.8, 32, g - 21, 0.8, 0.1));

  sideLeg(s, hip, crank, TURN[f], PANTS, BOOT, true);
  return s.done();
}

// ---------------------------------------------------------------- front and back
// Both are 36 wide with the middle between columns 17 and 18.

const X = (side, v) => Math.round(17.5 + side * v);

// One leg seen from the front or behind. up runs from 0 (pedal lowest) to 1.
function endLeg(s, side, up, hipY, g, behind) {
  const foot = g - 2 - Math.round(up * 6), knee = hipY + (behind ? 6 : 5) - Math.round(up * 4), out = 6 + up * 1.2;
  s.line(TUBE[2], X(side, 2), g - 7, X(side, 4), foot + 2, true);
  if (!bare) s.solid(true, b => {
    b.rim(0.6);
    b.limb(PANTS, X(side, 4), hipY, 1.7, X(side, out), knee, 1.7, side < 0 ? 0.08 : -0.06);
    b.limb(BOOT, X(side, out), knee + 1, 1.2, X(side, 5), foot - 1, 0.9, side < 0 ? 0.08 : -0.02);
    b.limb(PANTS, X(side, out), knee, 1.6, X(side, out - 0.5), knee + 2, 1.3, side < 0 ? 0.12 : 0, false);
    robe(b, [X(side, out), knee], [X(side, 5), foot - 1], 1.9, PANTS, side < 0 ? 0.12 : 0);
    b.dot(BOOT[behind ? 1 : 3], X(side, 5) - 1, foot, 3, 1);
    b.dot(BOOT[behind ? 0 : 1], X(side, 5) - 1, foot + 1, 3, 1);
  });
  s.line(STEEL[1], X(side, 3), foot + 2, X(side, 7), foot + 2, true);    // the pedal
}

// A narrow tyre seen edge on, its tread rolling toward or away from us, between
// two blades (the fork or the seat stays) with a sliver of daylight either side.
function edgeWheel(s, y0, g, roll) {
  for (let y = y0; y <= g; y++) {
    for (let x = 16; x < 20; x++) if (y < g || (x > 16 && x < 19)) s.ink(x === 16 || x === 19 ? INK : TYRE, x, y, true);
    if ((y + roll) % 4 < 2) s.ink(TYRE_LIT, 17, y, true);
    if ((y + roll) % 4 === 0) { s.ink(RIM, 17, y, true); s.ink(TYRE_LIT, 18, y, true); }
  }
  for (let y = y0; y <= g - 7; y++) { s.ink(TUBE[2], 14, y, true); s.ink(TUBE[1], 21, y, true); }
  s.line(STEEL[3], 13, g - 7, 14, g - 7, true); s.line(STEEL[2], 21, g - 7, 22, g - 7, true);
}

// How high each pedal is, [left, right]. With the cranks level, the foot that
// is nearer us sits lower on the screen.
const RISE = [[0.15, 0.85], [1, 0], [0.3, 0.7], [0, 1], [0.7, 0.3]];

function downView(f) {
  const s = sheet(...SIZE.down), g = 41, hip = g - 18;
  RISE[f].forEach((up, i) => endLeg(s, i ? 1 : -1, up, hip, g, false));
  edgeWheel(s, g - 15, g, 4 - f);
  s.solid(true, b => {                        // fork crown over a slim mudguard
    b.dot(TUBE[2], 14, g - 16, 8, 1); b.dot(TUBE[3], 15, g - 16, 2, 1);
    b.dot(TUBE[2], 17, g - 15, 1, 4); b.dot(TUBE[1], 18, g - 15, 1, 4);
  });
  // handlebars, wide and curving down to leather grips
  s.solid(true, b => {
    b.dot(TUBE[2], 17, g - 22, 2, 4);
    b.limb(STEEL, 17, g - 22, 0.6, 9, g - 22, 0.6, 0.3); b.limb(STEEL, 18, g - 22, 0.6, 26, g - 22, 0.6, 0.2);
    b.limb(LEATHER, 8, g - 21, 0.9, 6, g - 20, 0.9, 0.15); b.limb(LEATHER, 27, g - 21, 0.9, 29, g - 20, 0.9, 0.05);
  });
  // the lamp
  s.solid(true, b => {
    b.oval(BRASS, 17.5, g - 18.5, 2.4, 2.4, 0.05);
    b.dot(GLOW, 17, g - 19, 2, 2); b.dot(BRASS[3], 17, g - 22, 2, 1);
  });
  return s.done();
}

function upView(f) {
  const s = sheet(...SIZE.up), g = 41, hip = g - 17;
  // handlebars beyond him
  s.solid(false, b => {
    b.limb(STEEL, 17, g - 23, 0.6, 7, g - 23, 0.6, 0.3); b.limb(STEEL, 18, g - 23, 0.6, 28, g - 23, 0.6, 0.2);
    b.limb(LEATHER, 6, g - 22, 0.9, 5, g - 20, 0.9, 0.15); b.limb(LEATHER, 29, g - 22, 0.9, 30, g - 20, 0.9, 0.05);
  });
  RISE[f].forEach((up, i) => endLeg(s, i ? 1 : -1, f === 2 || f === 4 ? 1 - up : up, hip, g, true));
  edgeWheel(s, g - 13, g, f);
  s.solid(true, b => {                        // slim mudguard with a red glass
    b.dot(TUBE[2], 17, g - 13, 1, 6); b.dot(TUBE[1], 18, g - 13, 1, 6);
    b.dot(RED[3], 17, g - 8, 2, 2); b.dot(RED[4], 17, g - 8);
  });
  s.solid(true, b => {                        // the saddle, broad at the back, on its springs
    b.dot(STEEL[4], 14, g - 15, 1, 2); b.dot(STEEL[3], 21, g - 15, 1, 2);
    b.oval(LEATHER, 17.5, g - 17, 5, 1.8, 0.1);
    b.dot(BRASS[3], 17, g - 17, 2, 1);
  });
  return s.done();
}

export default {
  size: SIZE,
  frames: 5,
  beat: 110,
  lift: { side: 12, down: 15, up: 14 },
  seat: { side: -5, down: 0, up: 0 },
  bob: () => 0,                               // a bicycle rolls smoothly
  shadow: { side: 2.9, down: 1.2, up: 1.2 },
  dressed: true,
  draw: (face, f, cls) => { wear(cls); return (face === 'down' ? downView : face === 'up' ? upView : sideView)(f); }
};

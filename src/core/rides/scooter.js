// The motor scooter: a 1950s Italian-style step-through in teal and cream, with
// a curved front shield, a round headlight, a two-tone seat and small wheels.
//
// The exhaust puff and the wheel spokes are inked without an outline, so they
// stay light; everything solid uses the brush and finish() like every ride.
import { brush, finish, ramp, mix, hex, PANTS, BOOT, wear, robe, bare } from './brush.js';

const SIZE = { side: [68, 40], down: [46, 44], up: [48, 44] };

const TEAL = ramp('#2f9c98'), CREAM = ramp('#eadbb6'), SEAT = ramp('#8e4630'), STEEL = ramp('#9298a8'), RUBBER = ramp('#35303e'),
  RED = ramp('#d2322e'), GLOW = hex('#fff6cf'), WHITE = hex('#ffffff'), INK = hex('#170f1e');
const dark = r => r.map(c => mix(c, hex('#1c1230'), 0.42));
const INNER = dark(TEAL);

// The engine shakes the body a pixel on every other frame. The wheels stay down.
const SHAKE = [0, 0, 1, 0, 1];

// Exhaust smoke, drifting off and thinning out: [dx, dy, radius] for each frame.
const PUFF = [[], [[0, 0, 1.2]], [[-2, -1, 2.1]], [[-5, -3, 2.1], [0, 0, 0.8]], [[-7, -5, 1.2], [-1, 0, 1.6]]];
const SMOKE = [hex('#dedbe0'), hex('#aeabb8')];
const ROOM = 5;                                 // empty columns added each side for the smoke

// Widen a finished picture and blow the smoke at (x0, y0), out to the side sx.
function puff(d, f, x0, y0, sx, front) {
  const w = d.w + ROOM * 2, h = d.h, out = { w, h };
  for (const k of ['base', 'top']) {
    out[k] = new Uint8ClampedArray(w * h * 4);
    for (let y = 0; y < h; y++) out[k].set(d[k].subarray(y * d.w * 4, (y + 1) * d.w * 4), (y * w + ROOM) * 4);
  }
  for (const [dx, dy, r] of PUFF[f]) {
    const cx = ROOM + x0 + dx * sx + 0.5, cy = y0 + dy + 0.5;
    for (let y = Math.max(0, Math.floor(cy - r)); y <= Math.min(h - 1, cy + r); y++) for (let x = Math.max(0, Math.floor(cx - r)); x <= Math.min(w - 1, cx + r); x++) {
      const i = (y * w + x) * 4;
      if (Math.hypot(x - cx, y - cy) > r + 0.1 || d.base[(y * d.w + x - ROOM) * 4 + 3] && x >= ROOM && x < w - ROOM) continue;   // never over the machine
      const c = [...SMOKE[x + y - cx - cy > 0.6 ? 1 : 0], 225];
      out.base.set(c, i);
      if (front) out.top.set(c, i);
    }
  }
  return out;
}

// ---------------------------------------------------------------- the side view

function wheel(b, cx, cy, f) {
  b.oval(RUBBER, cx, cy, 4.6, 4.6, 0.05);
  b.oval(CREAM, cx, cy, 2.6, 2.6, 0.1, false);
  const t = f * Math.PI / 4;                    // four slots in the hub, an eighth of a turn a frame
  for (let a = 0; a < 2; a++) for (const k of [-1, 1]) {
    const u = t + a * Math.PI / 2;
    b.dot(STEEL[0], cx + Math.cos(u) * 1.8 * k, cy + Math.sin(u) * 1.8 * k);
  }
  b.dot(STEEL[3], cx, cy);
}

function sideLeg(b, x, oy, g, pants, boot) {
  if (bare) return;
  b.rim(0.6);
  b.limb(boot, x + 8.5, g - 9 + oy, 1.5, x + 8.5, g - 6 + oy, 1.3);
  b.limb(boot, x + 8.5, g - 5.4 + oy, 1.2, x + 11.5, g - 5.2 + oy, 1, 0.1, false);
  b.limb(pants, x, g - 16 + oy, 2.4, x + 8, g - 14.5 + oy, 2);
  b.limb(pants, x + 8, g - 14.5 + oy, 1.9, x + 8.5, g - 9.5 + oy, 1.6, 0, false);
  robe(b, [x + 8, g - 14 + oy], [x + 8.5, g - 6 + oy], 2.3, pants);
  b.rim();
}

function sideView(f) {
  const b = brush(58, 40), g = 37, oy = SHAKE[f];
  // front wheel under its fork
  wheel(b, 46, g - 4.6, f);
  // far handlebar, and the rider's far leg
  b.limb(STEEL, 39, g - 23 + oy, 0.7, 37, g - 23 + oy, 0.7);
  sideLeg(b, 24, oy, g, dark(PANTS), dark(BOOT));

  // exhaust pipe, then the back wheel
  b.limb(STEEL, 5, g - 3 + oy, 1, 12, g - 3 + oy, 1, 0.1);
  wheel(b, 14, g - 4.6, f);
  // footboard, sweeping up into the shield
  b.limb(CREAM, 22, g - 3.4 + oy, 1.1, 39, g - 3.4 + oy, 1.1, 0.05);
  // rear body: a long teardrop with a bulging side panel
  b.poly(TEAL[2], [[8, g - 13 + oy], [26, g - 13 + oy], [26, g - 3 + oy], [20, g - 3 + oy], [19, g - 8 + oy], [10, g - 8 + oy]], true);
  b.oval(TEAL, 14.5, g - 11 + oy, 9, 4, 0.04);
  b.oval(TEAL, 15, g - 10.4 + oy, 6.8, 3, 0.12);
  b.limb(CREAM, 9, g - 10 + oy, 0.5, 20, g - 10 + oy, 0.5, 0.2, false);     // cream flash
  for (const x of [17, 19]) b.dot(TEAL[0], x, g - 9 + oy, 1, 1);          // cooling slots
  b.dot(RED[3], 5, g - 13 + oy, 1, 2);
  // seat: two humps, cream piping
  b.limb(SEAT, 12, g - 15.6 + oy, 1.5, 26, g - 15.6 + oy, 1.6, 0.12);
  b.dot(CREAM[3], 11, g - 14 + oy, 16, 1);

  b.front(true);
  sideLeg(b, 21, oy, g, PANTS, BOOT);
  // shield, leaning back, with a cream edge toward the rider
  b.limb(TEAL, 41, g - 5 + oy, 2, 38.5, g - 18 + oy, 1.5, 0.12);
  b.limb(CREAM, 38.6, g - 5 + oy, 0.4, 36.8, g - 18 + oy, 0.4, 0.2, false);
  // front mudguard, hugging the wheel, with a cream crest
  b.limb(TEAL, 42, g - 9 + oy, 2.3, 47.5, g - 8.6 + oy, 2.2, 0.12);
  b.limb(TEAL, 47.5, g - 8.6 + oy, 2.2, 50.5, g - 5.6 + oy, 0.9, 0.05, false);
  b.limb(CREAM, 43, g - 11 + oy, 0.4, 48, g - 10.6 + oy, 0.4, 0.2, false);
  b.limb(STEEL, 45, g - 7 + oy, 0.5, 46, g - 4.6, 0.5, 0.2);
  // headlight on the handlebar, and the near grip
  b.limb(TEAL, 38, g - 21 + oy, 1.5, 41, g - 21.5 + oy, 2.1, 0.12);
  b.dot(STEEL[4], 43, g - 23 + oy, 1, 4); b.dot(GLOW, 44, g - 22 + oy, 1, 2);
  b.limb(STEEL, 37, g - 22 + oy, 0.6, 35, g - 22 + oy, 0.6, 0.3);
  b.limb(RUBBER, 34, g - 22 + oy, 0.9, 32, g - 21.6 + oy, 0.9, 0.15);
  return puff(finish(b), f, 1, g - 3, 0.7, false);
}

// ---------------------------------------------------------------- front and back
// The front view is 36 wide with its middle between columns 17 and 18.

function edgeWheel(b, cx, g, roll) {
  b.limb(RUBBER, cx, g - 6, 2, cx, g - 2, 2, 0.05);
  for (let y = g - 8; y <= g; y++) if ((y + roll) % 3 === 0) { b.tint(STEEL[1], cx - 0.5, y); b.tint(RUBBER[3], cx + 0.5, y); }
}

function downView(f) {
  const b = brush(36, 44), g = 41, oy = SHAKE[f], X = (s, v) => Math.round(17.5 + s * v);
  b.front(true);
  // knees and boots showing past the shield
  for (const s of bare ? [] : [-1, 1]) {
    b.rim(0.6);
    b.limb(BOOT, X(s, 8.5), g - 8 + oy, 1.4, X(s, 8.5), g - 6 + oy, 1.3, 0.05);
    b.limb(PANTS, X(s, 5), g - 18 + oy, 1.8, X(s, 9), g - 15.5 + oy, 2, s < 0 ? 0.1 : -0.04);
    b.limb(PANTS, X(s, 9), g - 15 + oy, 1.9, X(s, 8.5), g - 9 + oy, 1.5, s < 0 ? 0.08 : -0.06, false);
    robe(b, [X(s, 9), g - 15 + oy], [X(s, 8.5), g - 6 + oy], 2.2, PANTS, s < 0 ? 0.08 : -0.06);
    b.dot(BOOT[3], X(s, 9) - 1, g - 5 + oy, 3, 1);
    b.rim();
  }
  b.limb(CREAM, 9, g - 3.6 + oy, 0.6, 26, g - 3.6 + oy, 0.6);    // footboard edge
  edgeWheel(b, 17.5, g, 6 - f);
  // shield: broad shoulders, tapering to the mudguard, piped in cream
  const shield = (r, k, bias) => {
    b.limb(r, 17.5 - 3.5, g - 15 + oy, 4 - k, 17.5 - 2, g - 9 + oy, 3.4 - k, bias);
    b.limb(r, 17.5 + 3.5, g - 15 + oy, 4 - k, 17.5 + 2, g - 9 + oy, 3.4 - k, bias, false);
    b.poly(r[2], [[14, g - 19 + oy + k], [21.5, g - 19 + oy + k], [20, g - 6 + oy], [15, g - 6 + oy]]);
  };
  shield(CREAM, 0, 0.1); shield(TEAL, 1, 0.1);
  b.limb(TEAL, 17.5, g - 17 + oy, 1.2, 17.5, g - 10 + oy, 1.6, 0.2);         // raised spine
  b.oval(TEAL, 17.5, g - 8.5 + oy, 3.2, 2.4, 0.12);                            // mudguard
  b.dot(CREAM[3], 17, g - 10 + oy, 2, 4);
  // handlebars and grips
  b.limb(STEEL, 17, g - 21 + oy, 0.6, 9, g - 21 + oy, 0.6, 0.3); b.limb(STEEL, 18, g - 21 + oy, 0.6, 26, g - 21 + oy, 0.6, 0.2);
  b.limb(RUBBER, 8, g - 21 + oy, 1, 5, g - 20.6 + oy, 1, 0.15); b.limb(RUBBER, 27, g - 21 + oy, 1, 30, g - 20.6 + oy, 1, 0.05);
  // headlight
  b.oval(TEAL, 17.5, g - 20 + oy, 3.8, 3.2, 0.15);
  b.oval(STEEL, 17.5, g - 19.5 + oy, 2.7, 2.7, 0.3);
  b.oval([GLOW, GLOW, GLOW, GLOW, WHITE], 17.5, g - 19.5 + oy, 1.6, 1.6, 0, false);
  return puff(finish(b), f, 5, g - 4, 0.8, false);
}

function upView(f) {
  const b = brush(38, 44), g = 41, oy = SHAKE[f], M = 18.5, X = (s, v) => Math.round(M + s * v);
  // handlebars beyond him
  b.limb(STEEL, 9, g - 22 + oy, 0.6, 28, g - 22 + oy, 0.6, 0.3);
  b.limb(RUBBER, 7, g - 22 + oy, 1, 5, g - 21.4 + oy, 1, 0.15); b.limb(RUBBER, 30, g - 22 + oy, 1, 32, g - 21.4 + oy, 1, 0.05);
  b.front(true);
  b.limb(INNER, 11, g - 4 + oy, 0.8, 26, g - 4 + oy, 0.8);             // footboard
  for (const s of bare ? [] : [-1, 1]) {
    b.rim(0.6);
    b.limb(BOOT, X(s, 9.5), g - 8 + oy, 1.4, X(s, 9.5), g - 5.4 + oy, 1.3, 0);
    b.limb(PANTS, X(s, 5), g - 17 + oy, 2, X(s, 9.5), g - 14.5 + oy, 2, s < 0 ? 0.1 : -0.04);
    b.limb(PANTS, X(s, 9.5), g - 14 + oy, 1.9, X(s, 9.5), g - 9 + oy, 1.5, s < 0 ? 0.08 : -0.06, false);
    robe(b, [X(s, 9.5), g - 14 + oy], [X(s, 9.5), g - 6 + oy], 2.2, PANTS, s < 0 ? 0.08 : -0.06);
    b.rim();
  }
  edgeWheel(b, M, g, f);
  b.limb(STEEL, 24, g - 4 + oy, 1, 24, g - 2.6 + oy, 1, 0.1); b.dot(INK, 24, g - 2 + oy);   // exhaust
  // rear body: two bulging side panels round a tail
  b.rim(0.5);
  b.oval(TEAL, M - 4.6, g - 10 + oy, 3.4, 4.2, 0.2);
  b.oval(TEAL, M + 4.6, g - 10 + oy, 3.4, 4.2, 0.02);
  b.limb(TEAL, M, g - 12 + oy, 3.8, M, g - 9 + oy, 3, 0.16);
  b.rim();
  b.dot(CREAM[3], M - 7, g - 9 + oy, 3, 1); b.dot(CREAM[2], M + 5, g - 9 + oy, 3, 1);
  b.oval(STEEL, M, g - 11 + oy, 1.6, 1.6, 0.2);
  b.dot(RED[3], M - 0.5, g - 12 + oy, 2, 2); b.dot(RED[4], M - 0.5, g - 12 + oy);
  b.poly(CREAM[2], [[M - 2.4, g - 9.4 + oy], [M + 2.4, g - 9.4 + oy], [M + 2.4, g - 6.6 + oy], [M - 2.4, g - 6.6 + oy]], true);  // blank plate
  // seat back
  b.limb(SEAT, M - 5, g - 16 + oy, 1.7, M + 5, g - 16 + oy, 1.7, 0.12);
  b.dot(CREAM[3], M - 5.5, g - 14 + oy, 12, 1);
  return puff(finish(b), f, 28, g - 2, -0.9, true);
}

export default {
  size: SIZE,
  frames: 5,
  beat: 80,
  lift: { side: 11, down: 16, up: 13 },
  seat: { side: -7, down: 0, up: 0 },
  bob: f => -SHAKE[f],                        // he shakes with the engine
  shadow: { side: 3.3, down: 1.5, up: 1.5 },
  dressed: true,
  draw: (face, f, cls) => { wear(cls); return (face === 'down' ? downView : face === 'up' ? upView : sideView)(f); }
};

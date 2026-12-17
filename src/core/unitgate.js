// The ten unit portals on Rift Island. They are the same stone arch and swirl as
// the chapter portals (islandart.js), and turned to face the middle of the circle.
// What marks them as unit portals: a gold trim round the mouth, a shield with a
// jewel and a spike on top, jewels set in the arch, and a gold banded foot each side.

const O = '#1b1226', GOLD = '#e8b84a', PALE = '#fff3b8', BRASS = '#9a6a2c';
const FW = 48, FH = 54, TOP = 8;          // the flat front, before it is turned
export const GATE = { w: 76, h: 88, mid: 38, foot: 72, top: FH };   // each picture, and where its feet are in it

// How a gate stands on the round court: `wide` narrows it, `slope` tilts its foot
// line, `back` is the way its thickness goes. Only part of the true angle is
// used, or the gates at the sides would be too thin to read.
export function gateTurn(cx, base, middle) {
  const dx = (cx - middle.x) / middle.rx, side = Math.sign(dx), upper = base < middle.y;
  const a = Math.asin(Math.min(1, Math.abs(dx))) * 0.6;
  const lean = upper ? -side : side;       // left and behind: the right end is further off
  return { wide: Math.cos(a), slope: Math.sin(a) * 0.5 * -lean * side * side || 0, back: [Math.round(6 * Math.sin(a)) * (upper ? side : -side), -3] };
}

// The colour of one pixel of the flat front, or null.
function front(u, v, f, p) {
  const c = u + 0.5 - FW / 2, y = v - TOP, gem = p.inner[0], stone = p.stone;
  // the spike and the shield with its jewel
  if (v < 4) return Math.abs(c) < v * 0.5 + 0.6 ? (c < 0 ? PALE : GOLD) : null;
  if (v < 18) {
    const half = v < 13 ? 6.5 : 6.5 - (v - 12) * 1.2;
    if (Math.abs(c) < half) {
      if (Math.abs(c) > half - 1.1 || v === 4) return O;
      if (v > 6 && v < 14 && Math.abs(c) < (v < 11 ? 3 : 2)) return v < 9 && c < 0 ? p.inner[2] : v > 11 || c > 1 ? p.inner[3] : gem;
      return c < -2 || v === 5 ? PALE : c > 3 ? BRASS : GOLD;
    }
  }
  // the feet: a block each side with a gold band
  if (y >= 35 && Math.abs(c) > 13) {
    if (Math.abs(c) > 23.2 || Math.abs(c) < 14 || y === 35 || y === 45) return O;
    if (y === 37 || y === 38) return c < 0 ? GOLD : BRASS;
    return y === 36 ? stone[1] : c < 0 ? stone[0] : stone[2];
  }
  if (y < 0) return null;
  const dx = c / 20, dy = (y + 0.5 - 22) / 22, legs = y >= 22, d = Math.sqrt(dx * dx + (legs ? 0 : dy * dy)), r = legs ? Math.abs(dx) : d;
  if (r >= 1) return null;
  if (y >= 43) return y === 43 ? p.inner[2] : y === 45 ? O : stone[1];      // the sill
  if (r > 0.95) return O;
  if (r >= 0.74) {                          // the arch
    const turn = Math.atan2(dy, dx);
    for (const a of legs ? [] : [-0.62, -1.02, Math.PI * -1 + 0.62, Math.PI * -1 + 1.02]) {   // jewels
      const q = Math.hypot(c - Math.cos(a) * 17, y - 22 - Math.sin(a) * 18.6);
      if (q < 1.3) return c < 0 ? p.inner[2] : gem;
      if (q < 2.2) return O;
    }
    const lit = dx < -0.2 && dy < 0.3, blk = (Math.floor(turn * 6) + (legs ? Math.floor(y / 5) : 0)) % 2 === 0;
    return lit ? stone[1] : blk ? stone[0] : stone[2];
  }
  if (r >= 0.66) return p.glow ? (dx < 0 || dy < -0.6 ? GOLD : BRASS) : '#6a6478';   // the gold trim
  const a = Math.atan2(dy, dx), q = legs ? Math.abs(dx) + (y - 22) / 40 : d;
  const s = Math.sin(a * 2 - Math.log(q + 0.08) * 5 + f * Math.PI / 2) * 0.5 + 0.5;
  if (!p.glow && (Math.abs(y - 26) < 1.5 || Math.abs(y - 36) < 1.5)) return '#3a3644';   // sealed: bars
  return q > 0.58 ? p.inner[2] : s > 0.66 ? p.inner[1] : s > 0.33 ? p.inner[0] : p.inner[3];
}

// Four turning pictures, key_0 to key_3.
export function unitGate(scene, key, p, turn) {
  const { wide, slope, back } = turn, half = FW / 2 * wide;
  for (let f = 0; f < 4; f++) {
    if (scene.textures.exists(`${key}_${f}`)) scene.textures.remove(`${key}_${f}`);
    const tex = scene.textures.createCanvas(`${key}_${f}`, GATE.w, GATE.h), g = tex.getContext();
    const P = (c, x, y, w = 1, h = 1) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
    const cols = [];                         // [x, where this column's foot is, its column on the front]
    for (let x = Math.ceil(-half); x < half; x++) cols.push([GATE.mid + x, GATE.foot + Math.round(x * slope), Math.min(FW - 1, Math.max(0, Math.floor((x + half) / wide)))]);
    // a shadow on the stones
    for (const [x, foot] of cols) P('rgba(24,12,48,0.3)', x + 3, foot - 1, 1, 5);
    // the thickness of the stone, furthest back first
    const n = Math.max(Math.abs(back[0]), 3);
    for (let t = n; t > 0; t--) for (const [x, foot, u] of cols) for (let v = 4; v < FH; v++) {
      const y = v - TOP, c = front(u, v, f, p);
      if (!c || (y >= 14 && y < 46 && Math.abs(u + 0.5 - FW / 2) < 13.5)) continue;
      P(t === n ? O : back[0] < 0 ? p.stone[0] : p.stone[2], x + Math.round(back[0] * t / n), foot - FH + v + Math.round(back[1] * t / n));
    }
    for (const [x, foot, u] of cols) for (let v = 0; v < FH; v++) { const c = front(u, v, f, p); if (c) P(c, x, foot - FH + v); }
    tex.refresh();
  }
}

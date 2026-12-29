// Black Tide: the rules, without pictures, so a robot can play it hundreds of times. The sea is a flat map: x 0..480, y 0 (far) .. SHORE (the beach).
// The boat drags a rope of floats. When it crosses its own rope, every oil patch inside the loop is trapped. MAX patches on the beach ends the game.
export const SHORE = 226, W = 480, MAX = 5, V = 96, ROPE = 340, LONG = 640, FIN = 62, X0 = 62, BIRDS = 5;
const TAU = Math.PI * 2, wrap = a => { while (a > Math.PI) a -= TAU; while (a < -Math.PI) a += TAU; return a; };
export function newRun(rnd = Math.random) {
  const R = { rnd, t: 0, x: 250, y: 150, a: -0.4, v: 0, rope: [], len: ROPE, oil: [], birds: [], beach: 0, trapped: 0, saved: 0, burnt: 0, stun: 0, safe: 0, boost: 0, cool: 0, wait: 1.5, n: 0, id: 0, lesson: 0, lessonT: 0, fin: 0, end: 0, out: [], nextBird: 14 };
  add(R, 250, 96, 17, 0, 0, false); return R;
}
export function add(R, x, y, r, vx, vy, fire, big) { const o = { id: R.id++, x, y, r, vx, vy, fire: !!fire, big: !!big, shape: R.id % 3, st: 'sea', t: 0 }; R.oil.push(o); R.out && R.out.push(['oil', o]); return o; }
function spawn(R) {
  const u = Math.min(1, R.t / FIN), goal = 55 + R.rnd() * 370, last = R.lastGoal, g = last != null && Math.abs(goal - last) < 90 ? 55 + ((goal - 55 + 180) % 370) : goal; R.lastGoal = g;
  const secs = 24 - u * 8, x = X0 - 20 + R.rnd() * 60, fire = R.n >= 2 && R.n % 4 === 2; R.n++; add(R, x, 2, fire ? 10 : 11 + R.rnd() * 3, (g - x) / secs, SHORE / secs, fire); R.wait = 6.1 - u * 2.6;
}
const inside = (P, x, y) => { let c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const [a, b] = P[i], [d, e] = P[j]; if ((b > y) !== (e > y) && x < (d - a) * (y - b) / (e - b) + a) c = !c; } return c; };
export function step(R, dt, dx, dy, fast) {
  R.out = []; R.t += dt; if (R.end) { R.end += dt; return R; }
  for (const k of ['stun', 'safe', 'boost', 'cool']) R[k] = Math.max(0, R[k] - dt);
  if (fast && !R.cool && !R.stun) { R.boost = 0.9; R.cool = 4; R.out.push(['boost']); }
  // ---- the boat: it turns toward the arrows and slides to a stop without them
  const go = (dx || dy) && !R.stun; if (go) { const d = wrap(Math.atan2(dy, dx) - R.a), k = 4.4 * dt; R.a = wrap(R.a + Math.max(-k, Math.min(k, d))); }
  let slow = 1; for (const o of R.oil) if (o.st === 'sea' && !o.fire && Math.hypot(o.x - R.x, o.y - R.y) < o.r * 0.8) slow = 0.62; R.inOil = slow < 1;
  const want = go ? V * slow * (R.boost ? 1.65 : 1) : 0; R.v += (want - R.v) * Math.min(1, dt * (go ? 5 : 2.6)); R.x = Math.max(16, Math.min(W - 16, R.x + Math.cos(R.a) * R.v * dt)); R.y = Math.max(8, Math.min(SHORE - 8, R.y + Math.sin(R.a) * R.v * dt));
  // ---- the rope: the path of the boat, R.len long. rope[0] is the newest point
  const h = R.rope[0]; if (!h || Math.hypot(R.x - h[0], R.y - h[1]) >= 4) { R.rope.unshift([R.x, R.y]); while (R.rope.length > R.len / 4) R.rope.pop(); }
  if (R.v > 8) for (let i = 18; i < R.rope.length; i++) if (Math.hypot(R.rope[i][0] - R.x, R.rope[i][1] - R.y) < 13) {
    const loop = R.rope.slice(0, i + 1), got = []; let part = null;
    for (const o of R.oil) if (o.st === 'sea' && inside(loop, o.x, o.y)) { let n = 0; for (let k = 0; k < 8; k++) if (inside(loop, o.x + Math.cos(k * TAU / 8) * o.r * 0.85, o.y + Math.sin(k * TAU / 8) * o.r * 0.85)) n++; if (n >= 5) got.push(o); else part = o; }
    if (got.length) { for (const o of got) { o.st = 'got'; o.t = 0; } R.trapped += got.length; R.out.push(['loop', got, loop]); R.rope = []; } else if (part && !(R.partT > R.t)) { R.partT = R.t + 2; R.out.push(['part', part]); }
    break;
  }
  // ---- fire burns off the rope from where it touches, and scares the boat
  if (!R.safe) for (const o of R.oil) if (o.st === 'sea' && o.fire) { const q = o.r + 5, me = Math.hypot(o.x - R.x, o.y - R.y) < q + 5; const at = me ? 0 : R.rope.findIndex(p => Math.hypot(o.x - p[0], o.y - p[1]) < q - 2); if (at >= 0) { R.burnt++; R.out.push(['burnt', o, me, R.rope.slice(at)]); R.rope.length = Math.min(at, R.rope.length); R.safe = me ? 1.6 : 0.7; if (me) { R.stun = 0.9; R.v = -40; } break; } }
  // ---- birds
  for (const b of R.birds) if (!b.got && Math.hypot(b.x - R.x, b.y - R.y) < 20) { b.got = true; R.saved++; R.out.push(['bird', b]); }
  if (R.t > R.nextBird && R.birds.length < BIRDS && R.lesson) { R.nextBird = R.t + 9; let x, y, k = 0; do { x = 40 + R.rnd() * 400; y = 40 + R.rnd() * 140; } while (k++ < 20 && (Math.hypot(x - R.x, y - R.y) < 90 || R.oil.some(o => o.st === 'sea' && Math.hypot(o.x - x, o.y - y) < 50))); const b = { x, y, got: false }; R.birds.push(b); R.out.push(['help', b]); }
  // ---- the oil drifts and spreads
  for (const o of R.oil) { o.t += dt; if (o.st !== 'sea') continue; o.x += o.vx * dt; o.y += o.vy * dt; if (o.vy) o.r = Math.min(o.fire ? 15 : 25, o.r + dt * (o.fire ? 0.25 : 0.55)); if (o.y > SHORE - 8) { o.st = 'beach'; o.t = 0; R.beach++; R.out.push(['beach', o]); } }
  R.oil = R.oil.filter(o => o.st !== 'got' || o.t < 1.2);
  // ---- the lesson: one still patch, and nothing else happens until it is trapped
  if (!R.lesson) { if (R.trapped) { R.lesson = 1; R.t = 0; R.nextBird = 9; R.out.push(['start']); } else R.t = Math.min(R.t, 1); R.lessonT += dt; if (R.lessonT > 40 && !R.trapped) { R.lesson = 1; R.t = 0; R.oil[0].vy = 9; } return R; }
  if (R.t < FIN - 6) { R.wait -= dt; if (R.wait <= 0) spawn(R); }
  if (!R.fin && R.t >= FIN) { R.fin = R.t; R.len = LONG; R.out.push(['fall']); }
  // the last wave: six patches side by side, two rows, wide as half the sea
  if (R.fin && !R.wave && R.t > R.fin + 3.4) { R.wave = true; for (let i = 0; i < 6; i++) { const b = i > 3, x = b ? 122 + (i - 4) * 38 : 84 + i * 38; add(R, x, b ? -8 : 12, 19, 5.2 + (i % 4 - 1.5) * 0.9, 7.1, false, true); } for (const i of [1]) add(R, 215 + i * 160, 4 + i * 26, 10, 3 - i * 9, 9.6, true); R.out.push(['wave']); }
  if (R.beach >= MAX || (R.wave && !R.oil.some(o => o.st === 'sea'))) { R.end = 0.001; R.out.push(['done', R.beach < MAX]); }
  return R;
}
export const over = R => R.end > (R.beach < MAX ? 6.4 : 3);

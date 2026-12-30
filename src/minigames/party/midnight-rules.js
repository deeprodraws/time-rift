// The Midnight Ride: the rules, with no pictures, so a robot can play it. Everything is placed by distance (x). SPACE plants a flag in the field next to you
// (`R.ask`). The first two fields teach it, and the horse stops once for each button; after that there are no hints, the ride gets faster, lookalike
// fields come, and the guards creep closer unless you judge well. D on earlier versions: "very confusing", then "too easy, permanently a tutorial".
export const V = 178, W = 400, LY = [218, 234, 250], NEED = 6, TAIL = 7.5, JUMP = 0.85, SEE = 235, TEACH = 2, N = 18, FAST = 232;
export const GOOD = { wild: true, old: true, ruin: true, banana: false, coffee: false, hut: false, sprout: false };
export const FX = []; { let x = 620; for (let i = 0; i < N; i++) { FX.push(x); x += W + (i < TEACH ? 420 : 210 - i * 3); } FX.push(x); }
export const FIN = FX[N], END = FIN + 3100;
export function newRun(rnd = Math.random) {
  const mix = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const kinds = ['wild', 'banana', ...mix(['wild', 'coffee', 'wild', 'hut']), ...mix(['old', 'sprout', 'wild', 'banana', 'old', 'hut']), ...mix(['ruin', 'sprout', 'ruin', 'old', 'hut', 'coffee'])], things = [], KIND = ['log', 'mud', 'crate']; let last = 1; const seen = new Set();
  const put = (x, n) => { const free = mix([0, 1, 2]); let lanes = free.slice(0, n); if (!lanes.includes(last)) lanes[0] = last; last = [0, 1, 2].filter(l => !lanes.includes(l))[0]; for (const lane of lanes) things.push({ x: x + (rnd() - 0.5) * 12, lane, kind: KIND[Math.floor(rnd() * 3)] }); };
  put(FX[1] + W + 250, 1); for (let i = 2; i < N; i++) put(FX[i] + 230 + rnd() * 190, i < 7 || rnd() < 0.35 ? 1 : 2);
  for (let i = 0; i < 7; i++) { const x = FIN + 480 + i * 350; if (i % 2 === 0) things.push({ x, lane: -1, kind: 'wall' }); else put(x, 2); }
  return { t: 0, x: 0, v: V, lane: 1, y: LY[1], z: 0, jump: 0, safe: 0, gap: 62, flags: 0, hits: 0, wrong: 0, missed: 0, caught: 0, ask: null, hold: '', holdT: 0, free: { hit: true, wrong: true, wall: true }, taught: new Set(),
    fields: kinds.map((kind, i) => { const first = !seen.has(kind); seen.add(kind); return { i, kind, first, x: FX[i], good: GOOD[kind], state: '' }; }), things, end: 0, out: [] };
}
export function step(R, dt, turn, press) {
  R.t += dt; const O = R.out = []; if (R.end > 0) { R.end += dt; return R; } const fin = R.x > FIN - 120, far = END - R.x;
  // the horse waits, once for each button, until the button is pressed (or 9 seconds are over)
  if (R.hold) { R.holdT += dt; R.v = 0; if ((R.hold === 'turn' ? turn : press) || R.holdT > 9) { if (R.hold === 'jump') R.v = 200; R.hold = ''; } }
  else { const u = Math.min(1, Math.max(0, (R.x - FX[2]) / (FIN - FX[2]))); R.v = Math.min(fin ? 225 : V + (FAST - V) * u, R.v + 190 * dt); R.x += Math.min(R.v, Math.max(8, far * 2.2)) * dt; if (far < 4) { R.end = dt; O.push(['home']); return R; } }
  const stop = k => { if (R.taught.has(k)) return; R.taught.add(k); R.hold = k; R.holdT = 0; O.push(['stop', k]); };
  if (turn && far > 260) { const l = Math.max(0, Math.min(2, R.lane + turn)); if (l !== R.lane) { R.lane = l; O.push(['turn']); } } const ty = LY[R.lane], s = 95 * dt; R.y = Math.abs(ty - R.y) <= s ? ty : R.y + Math.sign(ty - R.y) * s;
  if (R.jump > 0) { R.jump = Math.max(0, R.jump - dt); const u = 1 - R.jump / JUMP; R.z = R.jump ? 4 * u * (1 - u) * 34 : 0; if (!R.jump) O.push(['land']); } R.safe = Math.max(0, R.safe - dt); if (!R.hold) R.gap = Math.min(88, R.gap + (R.x < FX[2] ? 1 : fin ? -0.4 : -1.4) * dt);
  // the field being asked about
  const f = R.ask; if (f && R.x > f.x + W - 20) { if (!f.state) { f.state = f.good ? 'missed' : 'right'; if (f.good) R.missed++; else R.gap = Math.min(88, R.gap + 8); O.push([f.state, f]); } R.ask = null; }
  if (!R.ask) { const n = R.fields.find(q => !q.state && q.x < R.x + (q.i < TEACH ? SEE : 150)); if (n) { R.ask = n; O.push(['ask', n]); } } else if (R.ask.i === 0 && !R.ask.state && R.x > R.ask.x + 40) stop('flag');
  if (press && far > 200) { const q = R.ask; if (fin) { if (!R.jump) { R.jump = JUMP; O.push(['jump']); } } else if (q && !q.state) { q.px = Math.max(q.x + 50, R.x + 40); if (q.good) { q.state = 'yes'; R.flags++; R.gap = Math.min(88, R.gap + 8); O.push(['yes', q]); } else { q.state = 'no'; R.wrong++; const free = R.free.wrong; R.free.wrong = false; let n = 0; if (!free) { R.gap -= 22; if (R.flags) { R.flags--; n = 1; } } O.push(['no', q, free, n]); } } else if (!q) O.push(['none']); }
  for (const o of R.things) { if (!o.seen && o.x < R.x + 330) { o.seen = true; if (!R.taught.has('turn') && o.lane >= 0) o.lane = R.lane; O.push(['see', o]); } const d = o.x - R.x; if (o.lane >= 0 && d > 0 && d < 100 && o.lane === R.lane) stop('turn'); if (o.kind === 'wall' && d > 0 && d < 72 && !R.jump) stop('jump');
    if (o.hit || R.safe > 0 || Math.abs(d) > (o.kind === 'wall' ? 14 : 20) || R.z > 7) continue; if (o.lane >= 0 && Math.abs(LY[o.lane] - R.y) > 8) continue;
    o.hit = true; R.safe = 1; R.v *= 0.4; const w = o.kind === 'wall' ? 'wall' : 'hit', free = R.free[w]; R.free[w] = false; R.hits++; if (!free) R.gap -= 16; O.push(['hit', o, free]); }
  if (R.gap <= 0) { const n = Math.min(R.flags, 2); R.flags -= n; R.gap = 50; R.caught++; O.push(['caught', n]); }
  return R;
}
export const over = R => R.end > TAIL;

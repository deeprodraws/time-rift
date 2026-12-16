// Bots for chapter 25's boss, the Yellow Dragon, on the watch page.
// YOU stands under a factory segment on a clear patch of quay and shoots. When the
// smog builds up, YOU runs to the nearest dark agreement stone. YOU never pulls a
// smokestack, since that only moves the smog.
// FRIEND works on their own computer: shoots the segment farthest from YOU, runs to
// the stones farthest from YOU when an agreement is needed, and once in phase 1
// pulls the right-hand smokestack, so the watch page shows what that does.
import { dragon, __ST, YD } from '../../../src/chapters/ch25/dragon.js';
import { clamp, dist, inReach, drive, shootFrom } from '../kit.js';

const { COLS, ROWS, ZONE, HIT, WAVE_Y, STONES, STACKS, cellOf, smogCount, smogLoad } = YD;
const SHOOT_Y = 168;
let friendPulled = false;

// Where it is unsafe to stand soon: falling containers, coal, the tail's wave.
function quayDanger(G, F, x, y) {
  const ST = __ST();
  if (!ST || !ST.segs) return null;
  let ax = 0, ay = 0, hot = false, soon = false;
  const push = (dx, dy, now) => { hot = true; ax += dx; ay += dy; if (now) soon = true; };
  ST.rain.forEach(r => {
    if (r.left > 1100) return;
    const dx = x - r.x, dy = (y - r.y) * 1.7, d = Math.hypot(dx, dy);
    if (d < 28) push((dx || 1) / (d || 1), dy / (d || 1), r.left < 380);
  });
  ST.shots.forEach(s => {
    const dx = x - s.x, dy = y - 10 - s.y, d = Math.hypot(dx, dy);
    if (d < 46 && (dx * s.vx + dy * s.vy) > 0) { const v = Math.hypot(s.vx, s.vy) || 1, k = (-s.vy * dx + s.vx * dy) >= 0 ? 1 : -1; push(-s.vy / v * k, s.vx / v * k, d < 26); }
  });
  const w = ST.wave;
  if (w && y < WAVE_Y + 10 && (w.left > 0 ? w.left < 1200 : (x > w.x - 30 && x < w.x + 90))) push(0, 1.8, w.left <= 0 || w.left < 420);
  return hot ? { ax, ay, soon } : null;
}

const smogAt = (ST, x, y) => { const { c, r } = cellOf(x, y); return ST.grid[r * COLS + c] || 0; };

// An agreement is worth a run once enough smog has built up, or a run has begun.
function needAgree(G, ST) {
  if (ST.clean > 0) return false;
  if (ST.stones.some(s => s.left > 0)) return true;
  return smogCount() >= (G.teamSize() < 2 ? 16 : 13);
}

const stoneSpot = s => ({ x: s.x, y: s.y + 6 });

// Where to stand to shoot segment s: right under it, on the clearest cell nearby.
function shootSpot(ST, s, from) {
  let best = null;
  for (let dx = -40; dx <= 40; dx += 12) for (const y of [SHOOT_Y - 4, SHOOT_Y + 8]) {
    const x = clamp(s.x + dx, 24, 456), cost = smogAt(ST, x, y) * 60 + Math.abs(dx) * 0.4 + dist({ x, y }, from) * 0.05;
    if (!best || cost < best.cost) best = { x, y, cost };
  }
  return best;
}

function bot(G, F) {
  const ST = __ST(), h = G.hero;
  if (!ST || !ST.segs) return;
  let goal;
  if (needAgree(G, ST)) {
    const dark = ST.stones.filter(s => s.left <= 0).sort((a, b) => dist(stoneSpot(a), h) - dist(stoneSpot(b), h));
    goal = dark.length ? stoneSpot(dark[0]) : { x: h.x, y: h.y };
  } else {
    const alive = ST.segs.filter(s => !s.broken);
    const spots = alive.map(s => ({ s, p: shootSpot(ST, s, h) })).sort((a, b) => (a.p.cost + dist(a.p, h) * 0.3) - (b.p.cost + dist(b.p, h) * 0.3));
    goal = spots.length ? spots[0].p : { x: 240, y: 220 };
  }
  drive(G, F, goal);
}

function friend(G, F, f, dt) {
  const ST = __ST(), h = G.hero;
  if (!ST || !ST.segs) return;
  if (G.phase === 1 && G.clock < 4000) friendPulled = false;
  f.o.d = f.o.d || [0, 0, 0]; f.o.sl = f.o.sl || [0, 0, 0]; f.o.sp = f.o.sp || [0, 0];
  f.on = f.on || {};
  let goal, t = null;
  const zoneSmog = ST.grid.reduce((a, v, i) => a + (v && ZONE(i % COLS) === 2 ? 1 : 0), 0);
  if (G.phase === 1 && !friendPulled && zoneSmog >= 5 && ST.stacks[1].cool <= 0) {
    goal = { x: STACKS[1].x, y: STACKS[1].y + 4 };
  } else if (needAgree(G, ST)) {
    const dark = ST.stones.filter(s => s.left <= 0).sort((a, b) => dist(stoneSpot(b), h) - dist(stoneSpot(a), h));
    goal = dark.length ? stoneSpot(dark[0]) : { x: f.x, y: f.y };
  } else {
    const alive = ST.segs.filter(s => !s.broken).sort((a, b) => Math.abs(b.x - h.x) - Math.abs(a.x - h.x));
    const s = alive[0];
    if (s) { goal = shootSpot(ST, s, f); t = { x: s.x, y: s.y - 12, i: s.i }; }
    else goal = { x: 330, y: 220 };
  }
  const risk = F.danger(G, F, f.x, f.y);
  if (risk) { const n = Math.hypot(risk.ax, risk.ay) || 1; goal = { x: f.x + risk.ax / n * 40, y: f.y + risk.ay / n * 40 }; }
  f.goal = { x: clamp(goal.x, 18, 462), y: goal.y };
  // stepping on a stone or a stack happens on their computer, and reaches ours as a count
  STONES.forEach((s, k) => {
    const on = Math.abs(f.x - s.x) < 16 && Math.abs(f.y - (s.y + 6)) < 12;
    if (on && !f.on['s' + k] && ST.clean <= 0) f.o.sl[k]++;
    f.on['s' + k] = on;
  });
  STACKS.forEach((s, k) => {
    const on = Math.abs(f.x - s.x) < 18 && Math.abs(f.y - (s.y + 4)) < 14;
    if (on && !f.on['p' + k] && ST.stacks[k].cool <= 0) { f.o.sp[k]++; friendPulled = true; }
    f.on['p' + k] = on;
  });
  // the dragon heals on their computer too
  const load = smogLoad(), alive = ST.segs.filter(s => !s.broken);
  if (ST.clean <= 0 && load >= 0.2 && alive.length) alive.forEach(s => { f.o.d[s.i] -= (load - 0.2) * 5 / G.teamSize() / alive.length * dt / 1000 * G.hpScale(); });
  f.shotIn -= dt;
  if (f.shotIn > 0 || !t || !inReach(f, t)) return;
  f.shotIn = 460;
  shootFrom(f, t);
  f.o.d[t.i] += HIT;
}

export const FIGHT = {
  id: 'ch25', script: dragon, st: __ST, bot, friend, danger: quayDanger,
  intro: 'Chapter 25: the Yellow Dragon. It grows ten percent a year and breathes smog over the port.',
  phase: {
    1: 'Phase 1: break the factories on its back. When the smog builds up, light all three stones together to clear it.',
    2: 'Phase 2: its head moves to a cheaper dock. Its tail kicks a wave over the top of the quay.',
    3: 'Phase 3: the Yellow Dragon. Thicker smog and more falling containers.'
  },
  won: 'The sky turns blue and the dragon curls up into a quiet cargo ship.'
};

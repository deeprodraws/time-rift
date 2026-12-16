// Bots for chapter 21's boss, the Twin Engines, on the watch page.
// YOU takes whatever is open: the stalled small engine first, then the long
// train's open rear car, then the coal barge. With nothing open, YOU baits the
// long train into turning by standing on the side it is not heading for.
// FRIEND works the Japanese side on their own computer: sinks barges and hits
// the stalled core, and helps with the train once the small engine is broken.
import { engines, __ST, TE } from '../../../src/chapters/ch21/engines.js';
import { clamp, dist, inReach, drive, shootFrom } from '../kit.js';

const { RAIL_Y, JBOX, DOCK, HERO_MAX_X, OPEN_DMG, SIDING_Y, FLOOR, rearX, engX } = TE;
const AREA = { top: FLOOR.top + 8, bottom: FLOOR.bottom };

// Where it is unsafe to stand soon.
function yardDanger(G, F, x, y) {
  const ST = __ST();
  if (!ST || !ST.rus) return null;
  let ax = 0, ay = 0, hot = false, soon = false;
  const push = (dx, dy, now) => { hot = true; ax += dx; ay += dy; if (now) soon = true; };
  ST.rain.forEach(r => {
    if (r.left > 1100) return;
    const dx = x - r.x, dy = (y - r.y) * 1.7, d = Math.hypot(dx, dy);
    if (d < 26) push((dx || 1) / (d || 1), dy / (d || 1), r.left < 380);
  });
  const c = ST.charge;
  if (c && Math.abs(y - SIDING_Y - 2) < 24 && (c.left < 1000 || x > c.x - 40)) push(0, y >= SIDING_Y + 2 ? 1.6 : -1.6, c.left < 360 || c.left <= 0);
  const C = ST.clash;
  if (C && C.stage !== 'gather' && Math.abs(y - SIDING_Y - 2) < 26) push(0, y >= SIDING_Y + 2 ? 1.8 : -1.8, C.stage === 'run' || C.left < 420);
  const J = ST.jap;
  if (J && (J.state === 'warn' || J.state === 'dash') && J.to) {
    const ex = J.to.x - J.x, ey = J.to.y - J.y, L = Math.hypot(ex, ey) || 1;
    const k = clamp(((x - J.x) * ex + (y - J.y) * ey) / (L * L), 0, 1), px = J.x + ex * k, py = J.y + ey * k, d = Math.hypot(x - px, y - py);
    if (d < 30) { const s = (-ey * (x - J.x) + ex * (y - J.y)) >= 0 ? 1 : -1; push(-ey / L * s * 1.5, ex / L * s * 1.5, J.state === 'dash' || J.left < 360); }
  }
  ST.shots.forEach(s => {
    const dx = x - s.x, dy = y - 10 - s.y, d = Math.hypot(dx, dy);
    if (d < 44 && (dx * s.vx + dy * s.vy) > 0) { const v = Math.hypot(s.vx, s.vy) || 1, k = (-s.vy * dx + s.vx * dy) >= 0 ? 1 : -1; push(-s.vy / v * k, s.vx / v * k, d < 26); }
  });
  ST.fires.forEach(f => {
    const dx = x - f.x, dy = (y - f.y) * 1.6, d = Math.hypot(dx, dy);
    if (d < 24) push((dx || 1) / (d || 1), dy / (d || 1), d < 18);
  });
  return hot ? { ax, ay, soon } : null;
}

// Spots to stand to hit each thing.
const rearSpot = (ST, from) => ({ x: clamp(rearX(ST.rus), 24, HERO_MAX_X), y: ST.phase === 3 ? 182 : 156 });
const japSpot = (ST, from) => { const J = ST.jap, side = from.x < J.x ? -1 : 1; return { x: clamp(J.x + side * 56, 24, HERO_MAX_X), y: clamp(J.y + 8, AREA.top, AREA.bottom) }; };
const bargeSpot = () => ({ x: HERO_MAX_X - 4, y: 226 });

// The long train turns when the hero it chases is on the other side.
function baitSpot(ST, from) {
  const R = ST.rus;
  if (R.turnCool > 0) return rearSpot(ST, from);   // wait by the rear for the next turn
  return R.dir > 0 ? { x: clamp(rearX(R) - 30, 24, 380), y: 158 } : { x: clamp(R.prow + 20, 60, HERO_MAX_X), y: 160 };
}

function jobs(G, ST) {
  const R = ST.rus, J = ST.jap, b = ST.barge;
  return {
    jap: !J.broken && J.stall > 1000,
    rear: !R.broken && R.rearLeft > 900,
    barge: !J.broken && b && !b.sunk && b.x < 500,
    bait: !R.broken
  };
}

function bot(G, F) {
  const ST = __ST(), h = G.hero;
  if (!ST || !ST.rus) return;
  const j = jobs(G, ST);
  let goal;
  if (j.jap) goal = japSpot(ST, h);
  else if (j.rear) goal = rearSpot(ST, h);
  else if (j.barge && G.teamSize() < 2) goal = bargeSpot();
  else if (j.bait) goal = baitSpot(ST, h);
  else if (j.barge) goal = bargeSpot();
  else goal = { x: 330, y: 230 };
  drive(G, F, goal);
}

function friend(G, F, f, dt) {
  const ST = __ST();
  if (!ST || !ST.rus) return;
  const j = jobs(G, ST), R = ST.rus, J = ST.jap;
  f.o.dr = f.o.dr || 0; f.o.dj = f.o.dj || 0; f.o.bh = f.o.bh || {};
  let goal, t = null;
  if (j.jap) { goal = japSpot(ST, f); t = { x: J.x - J.face * 8, y: J.y - 28, e: 'j' }; }
  else if (j.barge) { goal = bargeSpot(); t = { x: ST.barge.x, y: ST.barge.y - 12, n: ST.barge.n }; }
  else if (j.rear) { goal = rearSpot(ST, f); t = { x: rearX(R), y: RAIL_Y - 18, e: 'r' }; }
  else if (J.broken && j.bait) goal = baitSpot(ST, f);
  else goal = { x: clamp(J.x - 40, JBOX.x0 - 30, HERO_MAX_X), y: clamp(J.y + 30, AREA.top, AREA.bottom) };
  const risk = yardDanger(G, F, f.x, f.y);
  if (risk) { const n = Math.hypot(risk.ax, risk.ay) || 1; goal = { x: f.x + risk.ax / n * 40, y: f.y + risk.ay / n * 40 }; }
  f.goal = { x: clamp(goal.x, 18, HERO_MAX_X), y: goal.y };
  f.shotIn -= dt;
  if (f.shotIn > 0 || !t || !inReach(f, t)) return;
  f.shotIn = 460;
  shootFrom(f, t);
  if (t.e) f.o['d' + t.e] += OPEN_DMG;
  else f.o.bh[t.n] = (f.o.bh[t.n] || 0) + 1;
}

export const FIGHT = {
  id: 'ch21', script: engines, st: __ST, bot, friend, danger: yardDanger,
  intro: 'Chapter 21: the Twin Engines. A Russian train and a Japanese engine share one rail yard.',
  phase: {
    1: 'Phase 1: make the long train turn, then hit its open rear car. Sink the coal barge to stall the small engine.',
    2: 'Phase 2: the war of 1904. Both engines charge along the middle line. After the crash the train\'s rear is open.',
    3: 'Phase 3: the 1905 unrest. Sparks set the snow burning, and the small engine is faster.'
  },
  won: 'Both engines stop and vent steam.'
};

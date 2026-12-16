// Bots for chapter 30's boss, the Rift Storm, on the watch page.
// YOU: in phase 1 stands under the storm and shoots the shell, dodging rain,
// waves and bolts. In phase 2 runs to whichever fragment is biggest (with a
// friend, the ones on YOU's side) and keeps it small. In phase 3 shoots the core
// and runs to a pledge anchor when one is about to go out.
// FRIEND works on their own computer: shoots from the right in phase 1, takes the
// fragments far from YOU in phase 2, and keeps the far anchors lit in phase 3.
import { storm, __ST, RS } from '../../../src/chapters/ch30/storm.js';
import { clamp, dist, inReach, drive, shootFrom } from '../kit.js';

const { ORIGIN, CORE_AT, ANCHORS, HIT1, HIT2, HIT3, PACE, left, fragMid, holdMs, litCount } = RS;

// Where it is unsafe to stand soon.
function stormDanger(G, F, x, y) {
  const ST = __ST();
  if (!ST || !ST.frags) return null;
  let ax = 0, ay = 0, hot = false, soon = false;
  const push = (dx, dy, now) => { hot = true; ax += dx; ay += dy; if (now) soon = true; };
  const spot = (sx, sy, r, t, now) => {
    const dx = x - sx, dy = (y - sy) * 1.7, d = Math.hypot(dx, dy);
    if (d < r) push((dx || 1) / (d || 1), dy / (d || 1), now);
  };
  ST.drops.forEach(d => d.left < 1000 && spot(d.x, d.y, 24, d.left, d.left < 300));
  ST.coins.forEach(c => c.left < 1000 && spot(c.x, c.y, 26, c.left, c.left < 300));
  ST.bolts.forEach(b => b.left < 1000 && b.left > -100 && spot(b.x, b.y, 26, b.left, b.left < 300));
  ST.zaps.forEach(z => spot(z.x, z.y + 6, 26, z.left, z.left < 260));
  // waves: step sideways out of their path
  ST.waves.forEach(w => {
    const rx = x - ORIGIN.x, ry = y - ORIGIN.y, along = rx * w.dx + ry * w.dy, side = -rx * w.dy + ry * w.dx;
    const ahead = along - w.r;
    if (Math.abs(side) < 44 && ahead > -10 && ahead < (w.warn > 0 ? 200 : 70)) {
      const k = side >= 0 ? 1 : -1;
      push(-w.dy * k * 1.5, w.dx * k * 1.5, w.warn <= 0 && ahead < 22);
    }
  });
  // shards flying at you: step across their line
  ST.cinders.forEach(s => {
    const dx = x - s.x, dy = y - 10 - s.y, d = Math.hypot(dx, dy);
    if (d < 50 && (dx * s.vx + dy * s.vy) > 0) { const v = Math.hypot(s.vx, s.vy) || 1, k = (-s.vy * dx + s.vx * dy) >= 0 ? 1 : -1; push(-s.vy / v * k, s.vx / v * k, d < 26); }
  });
  // rings spreading out: dash in through them
  const rings = ST.rings.filter(r => r.warn <= 0 && !r.hit).concat(ST.shocks.filter(s => !s.hit));
  rings.forEach(r => {
    const d = Math.hypot(x - r.x, (y - r.y) * 2), gap = d - r.r;
    if (gap > -4 && gap < 30) { const n = d || 1; push(-(x - r.x) / n, -(y - r.y) * 2 / n, gap < 14); }
  });
  return hot ? { ax, ay, soon } : null;
}

// Where to stand to shoot a fragment: a little way from it, toward the middle.
function fragSpot(f) {
  const m = fragMid(f), toX = 240 - m.x, toY = 196 - m.y, d = Math.hypot(toX, toY);
  if (d < 30) return { x: m.x, y: m.y - 44 };
  return { x: m.x + toX / d * 56, y: clamp(m.y + toY / d * 56, 120, 246) };
}

const urgency = f => f.size + f.alone * 0.025;
let mine = null;   // the fragment YOU is keeping small

function bot(G, F) {
  const ST = __ST(), h = G.hero;
  if (!ST || !ST.frags) return;
  let goal;
  if (ST.phase === 1) {
    goal = { x: 190 + Math.sin(G.clock / 1300) * 30, y: 178 + Math.cos(G.clock / 900) * 10 };
  } else if (ST.phase === 2) {
    let alive = ST.frags.filter(f => !f.calmed);
    // with a friend, YOU keeps to the fragments nearer YOU than the friend
    const fr = G.team && G.team.peers()[0];
    if (fr && alive.length > 1) {
      const side = alive.filter(f => dist(fragMid(f), h) <= dist(fragMid(f), fr) + 40);
      if (side.length) alive = side;
    }
    const cur = alive.find(f => f === mine);
    const best = alive.slice().sort((a, b) => (urgency(b) - dist(fragSpot(b), h) * 0.0012) - (urgency(a) - dist(fragSpot(a), h) * 0.0012))[0];
    if (!cur || (best && urgency(best) > urgency(cur) + 0.25) || cur.size < 0.12) mine = best || null;
    goal = mine ? fragSpot(mine) : { x: 240, y: 200 };
  } else {
    const fr = G.team && G.team.peers()[0];
    const low = ST.anchors.filter(a => a.left < holdMs(G) * 0.4 && (!fr || dist(a, h) <= dist(a, fr) + 30)).sort((a, b) => a.left - b.left)[0];
    goal = low ? { x: low.x, y: low.y + 4 } : { x: 225 + Math.sin(G.clock / 1100) * 30, y: 176 };
  }
  drive(G, F, goal);
}

function friend(G, F, f, dt) {
  const ST = __ST(), h = G.hero;
  if (!ST || !ST.frags) return;
  f.o.d = f.o.d || [0, 0, 0]; f.o.h = f.o.h || [0, 0, 0];
  let goal, t = null, hit = 0;
  if (ST.phase === 1) {
    goal = { x: 300 + Math.cos(G.clock / 1200) * 30, y: 182 };
    t = { x: 240, y: 74 }; hit = HIT1;
  } else if (ST.phase === 2) {
    const alive = ST.frags.filter(x => !x.calmed).sort((a, b) => (urgency(b) + dist(fragMid(b), h) * 0.002) - (urgency(a) + dist(fragMid(a), h) * 0.002));
    const fr = alive[0];
    if (fr) { goal = fragSpot(fr); t = { ...fragMid(fr), i: fr.i }; }
    else goal = { x: 330, y: 200 };
    // bursts heal on their computer too
    f.bl = f.bl || 0;
    if (ST.burstLog.length < f.bl) f.bl = 0;
    for (; f.bl < ST.burstLog.length; f.bl++) { const e = ST.burstLog[f.bl]; f.o.d[e.i] -= e.n * G.hpScale(); }
  } else {
    const low = ST.anchors.filter(a => a.left < holdMs(G) * 0.4 && dist(a, f) < dist(a, h) + 30).sort((a, b) => a.left - b.left)[0];
    goal = low ? { x: low.x, y: low.y + 4 } : { x: 285, y: 180 };
    t = { x: CORE_AT.x, y: CORE_AT.y }; hit = HIT3;
    if (litCount() === 0) f.dl -= 2 * dt / 1000 / G.teamSize() * G.hpScale();
  }
  const risk = F.danger(G, F, f.x, f.y);
  if (risk) { const n = Math.hypot(risk.ax, risk.ay) || 1; goal = { x: f.x + risk.ax / n * 40, y: f.y + risk.ay / n * 40 }; }
  f.goal = { x: clamp(goal.x, 18, 462), y: goal.y };
  f.shotIn -= dt;
  if (f.shotIn > 0 || !t || !inReach(f, t)) return;
  f.shotIn = 460;
  shootFrom(f, t);
  if (ST.phase === 2) {
    if (left(G, t.i) > 0) { f.o.d[t.i] += HIT2; f.o.h[t.i]++; }
  } else f.dl += hit;
}

export const FIGHT = {
  id: 'ch30', script: storm, st: __ST, bot, friend, danger: stormDanger,
  intro: 'Chapter 30: the Rift Storm, the last rift. It speaks in headlines.',
  phase: {
    1: 'Phase 1: break the shell. Dodge the rain, the waves and the bolts.',
    2: 'Phase 2: the lid comes off. Three storms grow while they are left alone, so the team spreads out.',
    3: 'Phase 3: the pieces pull back into the core. Keep the pledges lit to slow it.'
  },
  won: 'The fragments fall back into the globe, the trade routes light up and the last rift seals.'
};

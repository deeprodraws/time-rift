// Bots for chapter 18's boss, the Iron Leviathan, on the watch page.
// Both bots read the shape the machine takes and pick a spot to stand: close
// to the hull for the ironclad, behind a crate for the machine gun, off the
// lit rail for the railroad, and on the move for the field gun. When the weak
// point opens they get in reach and shoot it. FRIEND does the same from their
// own computer, so their hits add to the boss's health and, in phase 3, to the
// four weak points.
import { leviathan, __ST, LV } from '../../../src/chapters/ch18/leviathan.js';
import { clamp, dist, inReach, drive, shootFrom } from '../kit.js';

const busy = T => T && (T.state === 'warn' || T.state === 'fire');
const blasting = (ST, x, y, pad) => ST.blasts.some(b => Math.hypot(x - b.x, (y - b.y) * 1.8) < b.r + pad);

// The weak point this turn will open, or is open now.
function weakNow(G, ST, T) {
  if (!T) return null;
  const ids = T.ids.filter(id => !(ST.phase === 3 && ST.broken[id]));
  const id = ids.find(i => i === 'loco') || ids[0];
  return id ? LV.weakOf(id, T) : null;
}

// How bad a spot is, given what the machine is about to do.
function badness(G, ST, T, me, x, y, who) {
  let s = 0;
  if (busy(T)) {
    if (T.ids.includes('clad') && y >= LV.zoneY() - 10) s += 1000;
    if (T.ids.includes('loco') && T.t < T.warnEnd + 900 && Math.abs(y - T.rail) < LV.RAIL_HALF + 8) s += 1000;
    if (T.ids.includes('mg') && !LV.coverFor({ x, y })) s += 800;
  }
  if (T && T.t < T.openEnd) T.ids.forEach(id => {
    const b = id === 'loco' ? (T.t > T.warnEnd + 900 ? { x0: T.stallX - 86, x1: T.stallX + 86, y0: T.rail - 32, y1: T.rail + 8 } : null) : LV.FORM[id].box;
    if (b && x > b.x0 - 6 && x < b.x1 + 6 && y > b.y0 - 6 && y < b.y1 + 6) s += 2000;
  });
  ST.crates.forEach(c => { if (c.hp > 0 && Math.abs(x - c.x) < 18 && y > c.y - 8 && y < c.y + 20) s += 2000; });
  if (blasting(ST, x, y, 12)) s += 600;
  const wp = weakNow(G, ST, T);
  if (wp) {
    const d = Math.hypot(wp.x - x, wp.y - (y - 14));
    s += Math.max(0, d - 100) * (T.state === 'open' ? 6 : 1.2) + d * 0.1;
    s += Math.abs(x - (wp.x + (who === 'friend' ? 46 : -46))) * 0.15;
  } else s += Math.abs(x - (who === 'friend' ? 300 : 180)) * 0.2 + Math.abs(y - 214) * 0.2;
  s += Math.hypot(x - me.x, y - me.y) * (busy(T) ? 0.6 : 0.25);
  return s;
}

const memo = {};
function goalFor(G, ST, me, who) {
  const T = ST.turn, m = memo[who];
  if (m && G.clock - m.at < 120 && m.turn === T) return m.goal;
  let best = null, bs = Infinity;
  const A = LV.AREA;
  for (let x = 20; x <= 460; x += 10) for (let y = A.top; y <= A.bottom; y += 6) {
    const s = badness(G, ST, T, me, x, y, who);
    if (s < bs) { bs = s; best = { x, y }; }
  }
  // the field gun leads you: keep turning, never run straight
  if (T && T.ids.includes('gun') && T.state === 'fire') {
    const k = G.clock / 520 + (who === 'friend' ? 2 : 0);
    best = { x: best.x + Math.cos(k) * 40, y: clamp(best.y + Math.sin(k * 1.3) * 22, A.top, A.bottom) };
  }
  memo[who] = { at: G.clock, turn: T, goal: best };
  return best;
}

// What to dodge in the next moment (the kit also dodges the arena's shells).
function leviathanDanger(G, F, x, y) {
  const ST = __ST();
  if (!ST || !ST.turn) return null;
  const T = ST.turn;
  let ax = 0, ay = 0, hot = false, soon = false;
  ST.blasts.forEach(b => {
    const dx = x - b.x, dy = (y - b.y) * 1.8, d = Math.hypot(dx, dy);
    if (d < b.r + 10 && b.left < 1000) { hot = true; ax += (dx || 1) / (d || 1); ay += dy / (d || 1); if (b.left < 280) soon = true; }
  });
  if (T.state === 'fire' && T.ids.includes('loco')) {
    const at = LV.locoAt(T);
    if (at.hot && Math.abs(y - T.rail) < LV.RAIL_HALF + 4) { hot = true; ay += y >= T.rail ? 1 : -1; if (Math.abs(x - at.x) < 140) soon = true; }
  }
  if (T.state === 'fire' && T.ids.includes('mg') && !LV.coverFor({ x, y })) {
    const a = LV.angOf({ x, y });
    T.sweeps.forEach(s => {
      if (s.now == null || s.hitMe) return;
      const ahead = (a - s.now) * Math.sign(s.a1 - s.a0);
      if (ahead > 0 && ahead < 0.16) { hot = true; soon = true; }
    });
  }
  return hot ? { ax, ay, soon } : null;
}

function bot(G, F) {
  const ST = __ST();
  if (!ST) return;
  drive(G, F, goalFor(G, ST, G.hero, 'you'));
}

// What a friend's shot would do on their own computer, written into their seat.
function friend(G, F, f, dt) {
  const ST = __ST();
  if (!ST) return;
  f.o.w = f.o.w || [0, 0, 0, 0];
  f.goal = goalFor(G, ST, f, 'friend');
  f.shotIn -= dt;
  if (f.shotIn > 0) return;
  const t = leviathan.targets(G).filter(t => t.open && t.weak && inReach(f, t)).sort((a, b) => dist(a, f) - dist(b, f))[0];
  if (!t) return;
  f.shotIn = 450;
  shootFrom(f, t);
  if (G.phase < 3) f.dl += G.phase === 1 ? 3 : 3.5;
  else f.o.w[LV.ORDER.indexOf(t.weak)]++;
}

export const FIGHT = {
  id: 'ch18', script: leviathan, st: __ST, bot, friend, danger: leviathanDanger,
  intro: 'Chapter 18: the Iron Leviathan. It turns into one weapon at a time. Read the shape.',
  phase: {
    1: 'Phase 1: ironclad, field gun, machine gun, railroad, in order. Find the safe spot, then hit the glowing weak point.',
    2: 'Phase 2: short warnings, any order, and two weapons at once.',
    3: 'Phase 3: the armor closes. Hit each weak point in the two seconds it opens. Break all four.'
  },
  won: 'The Leviathan sinks silent into the sea.'
};

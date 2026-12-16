// Bots for chapter 22's boss, the Endless Stalemate, on the watch page.
// YOU walks behind the tank, shoots the wire ahead of it, and steps out near
// their line to hit the nests and the big gun, running back to cover when a
// sweep is coming. FRIEND does the same from their own computer, so their hits
// add to the wire, the nests and the gun, and their shots drop our troopers.
import { stalemate, __ST, SM } from '../../../src/chapters/ch22/stalemate.js';
import { dist, inReach, drive, shootFrom } from '../kit.js';

const tankFor = (ST, p) => ST.tanks.slice().sort((a, b) => Math.abs(a.x - p.x) - Math.abs(b.x - p.x))[0];
const coverSpot = (t, dx = 0) => ({ x: t.x + dx, y: t.y + 44 });
const atEnd = t => t.y <= SM.TANK_END + 0.5 || (SM.wireAhead(t) && t.y <= SM.stopFor(SM.wireAhead(t)) + 0.5 && SM.wireAhead(t).y < 135);
const sweepSoon = ST => ST.rakes.length > 0;

// Where to stand to hit a thing from close up, next to the tank.
function stepOut(G, ST, t, who) {
  if (G.phase === 1) {
    const left = ST.nests.filter(n => !n.broken);
    const mid = left.find(n => n.x === 240);
    if (mid && ST.tanks.length === 1) return null;   // the middle nest is in range from cover
    const pick = left.sort((a, b) => (who === 'friend' ? b.x - a.x : a.x - b.x))[0];
    if (!pick) return null;
    return { x: pick.x + (pick.x < 240 ? 48 : pick.x > 240 ? -48 : (t.x < 240 ? -40 : 40)), y: 150 };
  }
  if (G.phase === 2 || ST.push) return { x: t.x + (who === 'friend' ? 34 : -34), y: Math.min(t.y + 10, 176) };
  return null;
}

function goalFor(G, ST, p, who) {
  const t = tankFor(ST, p);
  if (!t) return { x: p.x, y: 240 };
  const home = coverSpot(t, who === 'friend' ? 8 : -6);
  if (G.phase === 3 && !ST.push) return home;
  if (!atEnd(t) && !ST.push) return home;
  const out = stepOut(G, ST, t, who);
  if (!out) return home;
  // a sweep is coming: back behind the tank
  if (sweepSoon(ST) && !ST.push) return home;
  return out;
}

function sweepDanger(G, F, x, y) {
  const ST = __ST();
  if (!ST) return null;
  let ax = 0, ay = 0, hot = false, soon = false;
  const p = { x, y };
  if (!SM.covered(p) && !SM.inTrench(p)) {
    ST.rakes.forEach(r => {
      if (r.warn > 0) return;
      const d = y - r.y;
      if (Math.sign(d) === r.dir && Math.abs(d) < 18) { hot = true; ay += -r.dir; if (Math.abs(d) < 11) soon = true; }   // dash through it
    });
  }
  ST.gases.forEach(s => {
    const k = ((x - s.x) / (s.rx * 1.2)) ** 2 + ((y - s.y) / (s.ry * 1.2)) ** 2;
    if (k < 1) { hot = true; ax += Math.sign(x - s.x || 1); ay += Math.sign(y - s.y || 1) * 0.5; }
  });
  ST.troopers.forEach(s => {
    const d = Math.hypot(x - s.x, y - s.y);
    if (d < 28) { hot = true; ax += (x - s.x) / (d || 1); ay += (y - s.y) / (d || 1); if (d < 16) soon = true; }
  });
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
  f.o.w = f.o.w || []; f.o.n = f.o.n || [0, 0, 0]; f.o.g = f.o.g || 0;
  f.goal = goalFor(G, ST, f, 'friend');
  f.shotIn -= dt;
  if (f.shotIn > 0) return;
  const list = stalemate.targets(G).filter(t => !t.body && inReach(f, t));
  const counts = t => t.wire || t.trooper || (t.nest && SM.near(f, t.nest, SM.NEST_RANGE)) || (t.gun && SM.near(f, SM.GUN, SM.gunRange()));
  const t = list.filter(counts).sort((a, b) => (!!b.trooper - !!a.trooper) || dist(a, f) - dist(b, f))[0];
  if (!t) return;
  f.shotIn = 450;
  shootFrom(f, t);
  if (t.wire) { const i = ST.wires.indexOf(t.wire); f.o.w[i] = (f.o.w[i] || 0) + 1; for (let k = 0; k < ST.wires.length; k++) f.o.w[k] = f.o.w[k] || 0; }
  else if (t.nest) f.o.n[ST.nests.indexOf(t.nest)]++;
  else if (t.gun) f.o.g++;
}

export const FIGHT = {
  id: 'ch22', script: stalemate, st: __ST, bot, friend, danger: sweepDanger,
  intro: 'Chapter 22: the Endless Stalemate. Cross no man\'s land behind the tank.',
  phase: {
    1: 'Phase 1: machine guns sweep the open ground. Stay behind the tank, cut the wire, then wreck the three nests up close.',
    2: 'Phase 2: a counterattack pushes the tank back. Dodge shells and gas, then hit the big gun from close.',
    3: 'Phase 3: storm troopers rush our trench. Hold for 30 seconds, then push with the fresh troops.'
  },
  won: 'The big gun goes quiet. The deadlock is broken.'
};

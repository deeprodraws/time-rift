// Bots for chapter 26's boss, the Iron Warden, on the watch page.
// The race: open crates in the West so the Warden builds guns and spends its
// Goods, dodge what the new guns throw, and when shortages make it collapse,
// go under the Wall by a tunnel and hit the open core from the floodlit strip.
// FRIEND opens crates on their own computer (their count goes into f.o.c, so
// the Warden here builds for them too) and joins the run to the core.
import { warden, __ST, WD } from '../../../src/chapters/ch26/warden.js';
import { clamp, dist, inReach, drive, shootFrom } from '../kit.js';
import { W } from '../../../src/config.js';

// Where each bot wants to be right now.
function goalFor(G, ST, me, who) {
  if (ST.down > 0) return { x: WD.CORE.x + (who === 'friend' ? 36 : -36), y: WD.EAST.bottom - 4 };
  if (who === 'you' && ST.crates.length) {
    const c = ST.crates.slice().sort((a, b) => dist(a, me) - dist(b, me))[0];
    return { x: c.x, y: c.y };
  }
  const k = G.clock / 900;
  return { x: (who === 'friend' ? 330 : 170) + Math.sin(k) * 40, y: 224 + Math.cos(k * 1.2) * 14 };
}

// What to dodge in the next moment (the kit adds the arena's own shells).
function wardenDanger(G, F, x, y) {
  const ST = __ST();
  if (!ST) return null;
  let ax = 0, ay = 0, hot = false, soon = false;
  const away = (dx, dy, now) => { const d = Math.hypot(dx, dy) || 1; hot = true; ax += dx / d; ay += dy / d; if (now) soon = true; };
  ST.hz.forEach(z => {
    if (z.kind === 'bolts') z.shots.forEach(s => {
      const rx = x - s.x, ry = y - 10 - s.y, v = Math.hypot(s.vx, s.vy) || 1;
      const ahead = (rx * s.vx + ry * s.vy) / v, side = (rx * -s.vy + ry * s.vx) / v;
      if (ahead > -4 && ahead < 70 && Math.abs(side) < 13) away(-s.vy * Math.sign(side || 1), s.vx * Math.sign(side || 1), ahead < 34);
    });
    if (z.kind === 'sweep') {
      const sx = z.t < z.warn ? z.x0 : z.x;
      const ahead = (x - sx) * Math.sign(z.x1 - z.x0);
      if (Math.abs(y - z.y) < 16 && ahead > -30 && ahead < 90) away(0, y >= z.y ? 1 : -1, ahead < 46);
    }
    if (z.kind === 'rocket' && (z.t > z.warn - 700) && Math.abs(y - z.y) < 14) away(0, y >= z.y ? 1 : -1, z.t > z.warn - 250);
    if (z.kind === 'tank' && (z.t > z.warn - 800) && Math.abs(y - z.y) < 16) {
      const near = !z.img || Math.abs(x - z.x) < 120;
      if (near) away(0, y >= z.y ? 1 : -1, z.img && Math.abs(x - z.x) < 60);
    }
    if (z.kind === 'wire') z.spots.forEach(s => {
      if ((z.t > z.warn - 500 || z.landed) && Math.abs(x - s.x) < 16 && Math.abs(y - s.y) < 11) away(x - s.x || 1, (y - s.y) * 0.5, !z.landed);
    });
    if (z.kind === 'bricks' && z.t > z.warn - 700) z.spots.forEach(s => {
      if (Math.hypot(x - s.x, (y - s.y) * 1.7) < 22) away(x - s.x || 1, y - s.y, z.t > z.warn - 260);
    });
  });
  return hot ? { ax, ay, soon } : null;
}

function bot(G, F) {
  const ST = __ST();
  if (!ST) return;
  const h = G.hero;
  const goal = goalFor(G, ST, h, 'you');
  drive(G, F, WD.route(h, goal));
  // pinned by the wire: dash out toward the goal
  if (ST.trap && G.dashCool <= 0) {
    const dx = goal.x - h.x, dy = goal.y - h.y, d = Math.hypot(dx, dy) || 1;
    G.face = { x: dx / d, y: dy / d };
    G.target = { x: clamp(h.x + dx / d * 40, 18, W - 18), y: h.y + dy / d * 40 };
    G.dash();
  }
}

// What a friend does on their own computer, written into their seat.
function friend(G, F, f, dt) {
  const ST = __ST();
  if (!ST) return;
  f.o.c = f.o.c || 0;
  // their own crates, in their own West: one every few seconds
  if (ST.down <= 0) {
    f.saveIn = Math.min(f.saveIn, 4600) - dt;
    if (f.saveIn <= 0) { f.saveIn = 4600; f.o.c++; }
  }
  f.goal = WD.route(f, goalFor(G, ST, f, 'friend'));
  f.shotIn -= dt;
  if (f.shotIn > 0) return;
  const onStrip = f.y <= WD.EAST.bottom + 1;
  const t = warden.targets(G).filter(t => inReach(f, t)).sort((a, b) => b.open - a.open)[0];
  if (!t) return;
  f.shotIn = 440;
  shootFrom(f, t);
  if (t.core && onStrip) f.dl += WD.DMG.core;
  else if (t.eye) f.dl += onStrip ? WD.DMG.eye : WD.DMG.far;
}

export const FIGHT = {
  id: 'ch26', script: warden, st: __ST, bot, friend, danger: wardenDanger,
  intro: 'Chapter 26: the Iron Warden. Every upgrade you open, it matches with a gun.',
  phase: {
    1: 'Phase 1: open crates so it builds guns. Guns cost Goods. At zero it collapses.',
    2: 'Phase 2: cheaper, simpler guns. It takes more crates to break it, and bricks fall.',
    3: 'Phase 3: every gun fires at once. Force one last collapse.'
  },
  won: 'The Wall comes down and the square is one again.'
};

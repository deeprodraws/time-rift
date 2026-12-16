// Bots for chapter 27's boss, the Iron General, on the watch page.
// YOU clears soldiers in the Boom, waits under the pendulum while the board
// counts down, follows the bob and fires in the Crisis, and dashes into the
// Gamble's sweep. FRIEND does the same on their own computer: their soldier
// hits add to ours, and the first Gamble catches them (so the fight shows a
// gamble that holds before one that breaks).
import { general, __ST, GEN } from '../../../src/chapters/ch27/general.js';
import { clamp, dist, inReach, drive, shootFrom } from '../kit.js';

const { AREA, WIND } = GEN;

// Leaflets about to land, static walls, and rounds flying at you.
function genDanger(G, F, x, y) {
  const ST = __ST();
  if (!ST || !ST.leaves) return null;
  let ax = 0, ay = 0, hot = false, soon = false;
  ST.leaves.forEach(l => {
    const dx = x - l.tx, dy = (y - l.ty) * 2, d = Math.hypot(dx, dy);
    if (d < 30) { hot = true; ax += (dx || 1) / (d || 1); ay += dy / (d || 1); if (l.warn < 260) soon = true; }
  });
  ST.walls.forEach(w => {
    if (Math.abs(x - w.x) < 44 && Math.abs(y - w.y) < 16) { hot = true; ay += y < w.y ? -1.5 : 1.5; }
  });
  ST.shots.forEach(b => {
    const dx = x - b.x, dy = y - 10 - b.y, d = Math.hypot(dx, dy), v = Math.hypot(b.vx, b.vy) || 1;
    if (d > 40 || dx * b.vx + dy * b.vy <= 0) return;
    const px = -b.vy / v, py = b.vx / v, side = Math.sign(dx * px + dy * py) || 1;
    hot = true; ax += px * side * 1.4; ay += py * side * 1.4;
    if (d < 16) soon = true;
  });
  return hot ? { ax, ay, soon } : null;
}

const alive = ST => ST.soldiers.filter(o => !o.dead);

function bot(G, F) {
  const ST = __ST(), h = G.hero;
  if (!ST || !ST.soldiers) return;
  const s = GEN.now();
  if (s.mode === 'gamble' && !s.broken) {
    // no dashing during the wind-up, so the dash is ready for the sweep
    const g = ST.gam;
    G.target = G.dashFor > 0 ? null : { x: 330, y: 210 };
    if (Math.hypot(h.x - 330, h.y - 210) < 4) G.target = null;
    if (g && g.r >= WIND && g.x < h.x && h.x - g.x < 60 && G.dashCool <= 0) {
      G.target = null;
      G.face = { x: -1, y: 0 };
      G.dash();
    }
    if (G.shotCool <= 0 && general.targets(G).some(t => inReach(h, t))) G.shoot();
    return;
  }
  const t = GEN.torso();
  let goal;
  if (!GEN.isDown(s)) {
    const o = alive(ST).sort((a, b) => dist(a, h) - dist(b, h))[0];
    if (o) goal = { x: o.x + (o.x < 240 ? 46 : -46), y: o.y + 8 };
    else goal = { x: t.x, y: 214 };   // nothing to clear: wait under the pendulum
  } else goal = { x: t.x, y: 200 };
  drive(G, F, goal);
}

function friend(G, F, f, dt) {
  const ST = __ST();
  if (!ST || !ST.soldiers) return;
  f.o.sh = f.o.sh || {};
  f.o.g = f.o.g || [];
  const s = GEN.now(), t = GEN.torso();
  f.shotIn -= dt;
  if (s.mode === 'gamble' && !s.broken) {
    f.goal = { x: 150, y: 220 };
    const g = ST.gam;
    if (g && !f.caught && g.r > WIND + 500) { f.caught = true; f.o.g.push(g.n); }
    return;
  }
  if (!GEN.isDown(s)) {
    // split up: take the soldier furthest from YOU
    const o = alive(ST).sort((a, b) => dist(b, G.hero) - dist(a, G.hero))[0];
    f.goal = o ? { x: clamp(o.x + (o.x < 240 ? 46 : -46), 20, 460), y: o.y + 8 } : { x: t.x + 50, y: 220 };
    if (o && f.shotIn <= 0 && inReach(f, { x: o.x, y: o.y - 13 })) {
      f.shotIn = 450;
      shootFrom(f, { x: o.x, y: o.y - 13 });
      f.o.sh[o.id] = (f.o.sh[o.id] || 0) + 1;
    }
    return;
  }
  f.goal = { x: clamp(t.x + 40, 20, 460), y: 212 };
  if (f.shotIn <= 0 && inReach(f, t)) {
    f.shotIn = 450;
    shootFrom(f, t);
    f.dl += GEN.HIT_CRISIS;
  }
}

export const FIGHT = {
  id: 'ch27', script: general, st: __ST, bot, friend, danger: genDanger,
  intro: 'Chapter 27: the Iron General. Watch the price board over the plaza.',
  phase: {
    1: 'Phase 1: when prices crash, the Crisis comes 4 seconds later. Clear soldiers in the Boom, hit hard in the Crisis.',
    2: 'Phase 2: prices move faster and every swing is shorter. Same rule, less time.',
    3: 'Phase 3: the Gamble sweeps the whole plaza. Dash through it. If every hero dodges, it stays in Crisis.'
  },
  won: 'The General marches back to the barracks and the people come back.'
};

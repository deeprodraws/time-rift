// Bots for chapter 20's boss, the Marble Warship, on the watch page.
// YOU chips the plating from the far edge, dashes through the Backlash ring,
// then rushes the bare hull. FRIEND chips from the right and joins on the hull.
import { marble, MB, __ST } from '../../../src/chapters/ch20/marble.js';
import { clamp, dist, inReach, drive, shootFrom, danger } from '../kit.js';

const ringD = (x, y) => Math.hypot(x - MB.CORE.x, (y - MB.CORE.y) / 0.5);

// The rings: when one is about to reach you, dash inward through it.
// Chips and guard boats: step aside.
function marbleDanger(G, F, x, y) {
  const ST = F.st();
  if (!ST) return null;
  let ax = 0, ay = 0, hot = false, soon = false;
  const d = ringD(x, y);
  for (const r of ST.rings || []) {
    if (r.wait > 0 || r.hit) continue;
    const gap = d - r.r;
    if (gap > -4 && gap < 40) {
      hot = true;
      ax += (MB.CORE.x - x) / (d || 1); ay += (MB.CORE.y - y) / (d || 1);
      if (gap < 20) soon = true;
    }
  }
  for (const c of ST.chips || []) {
    const dx = x - c.x, dy = (y - 8) - c.y, dd = Math.hypot(dx, dy);
    if (dd < 30 && dx * c.vx + dy * c.vy > 0) { hot = true; ax += -c.vy / 92; ay += c.vx / 92; if (dd < 16) soon = true; }
  }
  for (const b of ST.boats || []) {
    const dx = x - b.img.x, dy = y - b.img.y, dd = Math.hypot(dx, dy);
    if (dd < 22) { hot = true; ax += dx / (dd || 1); ay += dy / (dd || 1) * 0.5; }
  }
  return hot ? { ax, ay, soon } : null;
}

function marbleBot(G, F) {
  const ST = F.st(), h = G.hero;
  let goal;
  if (!ST) return;
  const tablet = ST.tablets && ST.tablets[G.phase === 1 ? 0 : 1];
  if (G.phase < 3 && tablet && !tablet.read && ST.state === 'plated') goal = { x: tablet.x, y: tablet.y + 6 };
  else if (ST.state === 'bare') goal = { x: MB.CORE.x - 20, y: 196 };
  else if (ST.state === 'plated') goal = { x: 200 + Math.sin(G.clock / 900) * 30, y: 236 };   // chip from the far edge
  else goal = { x: h.x, y: Math.max(h.y, 226) };                                               // backlash: stay out
  // a guard boat close by gets shot first (drive shoots what is open in reach)
  drive(G, F, goal);
}

function marbleFriend(G, F, f, dt) {
  const ST = F.st();
  if (!ST) return;
  f.shotIn -= dt;
  const wob = G.clock / 800;
  if (ST.state === 'bare') f.goal = { x: 290, y: 194 };
  else f.goal = { x: 320 + Math.sin(wob) * 20, y: 232 + Math.cos(wob * 1.3) * 10 };
  if (f.shotIn > 0) return;
  const open = G.script.targets(G).filter(t => t.open && inReach(f, t));
  const t = open.find(t => t.hull) || open.find(t => t.plate);
  if (!t) return;
  f.shotIn = 520;
  shootFrom(f, t);
  if (t.plate) { f.o.cr = (f.o.cr || 0) + 1; f.dl += MB.PLATE_DMG; }
  else f.dl += MB.P[G.phase].hull;
}

export const FIGHT = {
  id: 'ch20', script: marble, st: __ST, bot: marbleBot, friend: marbleFriend, danger: marbleDanger,
  intro: 'Chapter 20: the Marble Warship. Every hit cracks its marble plates.',
  phase: {
    1: 'Phase 1: fill the prow with cracks from far away. It blasts a ring, so dash through it, then hit the bare hull.',
    2: 'Phase 2: now every blast sends two rings, and guard boats push you toward the hull.',
    3: 'Phase 3: the marble grows back thin with cracks left in it. Provoke it from the edge and rush the hull.'
  },
  won: 'The marble boat sinks. It was hollow inside. Next: chapter 23.'
};

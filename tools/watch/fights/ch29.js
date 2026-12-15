// Bots for chapter 29's boss, the Dividing Line, on the watch page.
// YOU carries crates on quiet days and hides on an island on firing days,
// shooting the knots on the front from there. FRIEND does the same on their
// own computer, so their crates add to the islands and their shots to the damage.
import { divider, __ST, DL } from '../../../src/chapters/ch29/divider.js';
import { clamp, dist, inReach, drive, shootFrom } from '../kit.js';

const { ISLES, HARBOR, HARBOR_X } = DL;

// Where to hide on a firing day: Matsu if the front has not overrun it (the
// knots are in reach from there), else Quemoy, else the harbor.
function cover(G, from) {
  const i = !DL.overrun(1) ? 1 : !DL.overrun(0) ? 0 : -1;
  return i >= 0 ? { x: ISLES[i].x - 6, y: ISLES[i].y + (from.y > ISLES[i].y ? 4 : -4) } : { x: 440, y: 222 };
}

// The island that wants a crate, nearest first.
function wanted(from) {
  return [0, 1].filter(i => DL.takes(i) && !DL.overrun(i)).sort((a, b) => dist(ISLES[a], from) - dist(ISLES[b], from))[0];
}

function lineDanger(G, F, x, y) {
  const ST = __ST();
  if (!ST) return null;
  let ax = 0, ay = 0, hot = false, soon = false;
  (ST.sparks || []).forEach(s => {
    const dx = x - s.img.x, dy = y - 12 - s.img.y, d = Math.hypot(dx, dy);
    if (d < 40) { hot = true; const v = Math.hypot(s.vx, s.vy) || 1; ax += -s.vy / v; ay += s.vx / v; if (d < 22) soon = true; }
  });
  (ST.walls || []).forEach(w => {
    if (!w.hit && x - w.x > -4 && x - w.x < 34 && Math.abs(y - w.gap) > 16) { hot = true; ay += y < w.gap ? 1.4 : -1.4; ax += 0.2; }
  });
  return hot ? { ax, ay, soon } : null;
}

function bot(G, F) {
  const ST = __ST(), h = G.hero;
  if (!ST) return;
  const isle = wanted(h);
  const late = !ST.fire && ST.dayLeft < 1600;   // the guns start soon: no new trip
  let goal;
  if (ST.carry && isle != null && (!ST.fire || dist(ISLES[isle], h) < 90)) goal = { x: ISLES[isle].x, y: ISLES[isle].y };
  else if (ST.fire || late || isle == null) goal = cover(G, h);
  else {
    const c = ST.crates.filter(c => c.x > ST.front.x + 14).sort((a, b) => dist(a, h) - dist(b, h))[0];
    goal = c && dist(c, h) < dist(HARBOR, h) ? { x: c.x, y: c.y } : { x: HARBOR.x - 4, y: HARBOR.y + 4 };
  }
  drive(G, F, goal);
}

function friend(G, F, f, dt) {
  const ST = __ST();
  if (!ST) return;
  if (f.cph !== G.phase) { f.cph = G.phase; f.carry = false; f.bat = 0; }
  f.o.c = f.o.c || [0, 0];
  f.o.k = f.carry ? 1 : 0;
  f.x = Math.max(f.x, ST.front.x + 12);
  const isle = wanted(f);
  const late = !ST.fire && ST.dayLeft < 1600;
  if (f.carry && isle != null) {
    f.goal = { x: ISLES[isle].x + 6, y: ISLES[isle].y + 2 };
    if (DL.nearIsle(f, isle)) { f.o.c[isle]++; f.carry = false; }
  } else if (!ST.fire && !late && isle != null) {
    f.goal = { x: HARBOR.x, y: HARBOR.y + 8 };
    if (dist(f, HARBOR) < 22) f.carry = true;
  } else {
    const c = cover(G, f);
    f.goal = { x: c.x + 10, y: c.y + 6 };
  }
  // their batteries fire on their computer too: the same damage as ours
  f.dl += ST.batDealt - f.bat; f.bat = ST.batDealt;
  f.shotIn -= dt;
  if (f.carry || f.shotIn > 0) return;
  const t = divider.targets(G).find(t => t.open && inReach(f, t));
  if (!t) return;
  f.shotIn = 450;
  shootFrom(f, t);
  if (G.hp > DL.floor() + 0.5) f.dl += DL.SHOT_DMG;
}

export const FIGHT = {
  id: 'ch29', script: divider, st: __ST, bot, friend, danger: lineDanger,
  intro: 'Chapter 29: the Dividing Line. Watch the calendar over the strait.',
  phase: {
    1: 'Phase 1: red days it shells, quiet days it holds fire. Carry crates to Quemoy on quiet days.',
    2: 'Phase 2: the front lunges and falls back. Fill Matsu, and dodge the leaflet walls.',
    3: 'Phase 3: two days of fire knock the guns out. Then one long quiet day to fill both.'
  },
  won: 'Both islands fire and the Line snaps. That was the last new boss.'
};

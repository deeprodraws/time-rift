// Bots for chapter 19's boss, the Iron Caudillo, on the watch page.
// YOU gets out of the red lane when he charges, runs to the gold sash while his
// horse skids, and at each fork walks onto the road this run has picked.
// FRIEND stands on the same plate (so the team picks one road each fork),
// clears the far corner caudillos on the federalist road, and pretends to ride
// its own cart on the export road. Each new fight tries the next pair of roads,
// so the page shows all four. ROADS=federal,export (env, in node) fixes them.
import { caudillo, __ST, CD } from '../../../src/chapters/ch19/caudillo.js';
import { clamp, dist, inReach, drive, shootFrom } from '../kit.js';

const { AREA, RAIL, PLATES, FORK } = CD;
const COMBOS = [['federal', 'export'], ['central', 'local'], ['central', 'export'], ['federal', 'local']];
const NAMES = { central: 'Centralist', federal: 'Federalist', export: 'Export boom', local: 'Local trade' };
let runs = -1;

function plan(G) {
  if (G._cdPlan) return G._cdPlan;
  runs++;
  const env = typeof process !== 'undefined' && process.env && process.env.ROADS;
  G._cdPlan = env ? env.split(',') : COMBOS[runs % COMBOS.length];
  return G._cdPlan;
}

const charging = ST => ST.ch && (ST.m === 'line' || ST.m === 'warn' || ST.m === 'run');

// Paper about to land, pesos, beans and darts flying, and the charge's lane.
function cdDanger(G, F, x, y) {
  const ST = __ST();
  if (!ST || !ST.rain) return null;
  let ax = 0, ay = 0, hot = false, soon = false;
  ST.rain.forEach(p => {
    const dx = x - p.tx, dy = (y - p.ty) * 2, d = Math.hypot(dx, dy);
    if (d < 30) { hot = true; ax += (dx || 1) / (d || 1); ay += dy / (d || 1); if (p.warn < 260) soon = true; }
  });
  ST.shots.forEach(b => {
    const dx = x - b.x, dy = y - 10 - b.y, d = Math.hypot(dx, dy), v = Math.hypot(b.vx, b.vy) || 1;
    if (d > 36 || dx * b.vx + dy * b.vy <= 0) return;
    const px = -b.vy / v, py = b.vx / v, side = Math.sign(dx * px + dy * py) || 1;
    hot = true; ax += px * side * 1.4; ay += py * side * 1.4;
    if (d < 14) soon = true;
  });
  if (charging(ST) && Math.abs(y - ST.ch.y) < 24) {
    hot = true;
    ay += ST.ch.y < 205 ? 2 : -2;
    if (ST.m === 'run' && Math.abs(x - ST.b.x) < 130) soon = true;
  }
  return hot ? { ax, ay, soon } : null;
}

function plateFor(ST, G) {
  const [r1, r2] = plan(G), v = ST.vote, want = v.n === 1 ? r1 : r2;
  return PLATES[Math.max(0, FORK[v.n].indexOf(want))];
}

function bot(G, F) {
  const ST = __ST(), h = G.hero;
  if (!ST || !ST.b) return;
  if (ST.vote) return drive(G, F, plateFor(ST, G));
  if (ST.cart && ST.cart.ride) { G.target = null; return; }
  if (ST.run) return drive(G, F, { x: ST.run.x + (h.x < ST.run.x ? -34 : 34), y: ST.run.y + 52 });
  const s = CD.sash();
  let goal;
  if (charging(ST)) {
    const c = ST.ch;
    goal = { x: c.x1 + (c.x1 < 240 ? 80 : -80), y: c.y < 205 ? c.y + 44 : c.y - 44 };
  } else if (ST.m === 'open') {
    goal = { x: ST.b.x + (ST.b.x < 240 ? 92 : -92), y: clamp(ST.b.y + 4, AREA.top, AREA.bottom) };
  } else if (ST.cart && ST.cart.cool <= 0 && !(ST.board && ST.board.dead > 0)) {
    goal = { x: ST.cart.x, y: RAIL.y };   // ride the cart right through him
  } else if (ST.rivals.some(o => !o.down)) {
    const o = ST.rivals.filter(o => !o.down).sort((a, b) => dist(a, h) - dist(b, h))[0];
    goal = { x: o.x + (o.x < 240 ? 64 : -64), y: o.y + 10 };
  } else if (ST.shops.some(o => !o.down)) {
    const o = ST.shops.filter(o => !o.down).sort((a, b) => dist(a, h) - dist(b, h))[0];
    goal = { x: o.x + (o.x < 240 ? 20 : -20), y: o.y + 14 };
  } else goal = { x: s.x + (s.x < 240 ? 60 : -60), y: 222 };
  drive(G, F, goal);
}

function friend(G, F, f, dt) {
  const ST = __ST();
  if (!ST || !ST.b) return;
  f.o.rh = f.o.rh || {};
  f.shotIn -= dt;
  if (ST.vote) { const p = plateFor(ST, G); f.goal = { x: p.x + 10, y: p.y + 2 }; return; }
  const fire = (t, dmg) => {
    if (f.shotIn > 0 || !inReach(f, t)) return false;
    f.shotIn = 450;
    shootFrom(f, t);
    f.dl += dmg;
    return true;
  };
  if (ST.run) {
    const t = CD.sash();
    f.goal = { x: clamp(ST.run.x + 40, 20, 460), y: ST.run.y + 60 };
    fire(t, CD.RUN_DMG * ((ST.road1 || 'central') === 'central' ? 1.5 : 1));
    return;
  }
  const r = CD.road(), s = CD.sash();
  // their own cart, on their own computer
  if (ST.cart && !(ST.board && ST.board.dead > 0)) {
    f.rideIn = (f.rideIn == null ? 6000 : f.rideIn) - dt;
    if (f.rideIn <= 0) { f.rideIn = 7000; f.dl += CD.RIDE; }
  }
  if (charging(ST)) {
    const c = ST.ch;
    f.goal = { x: f.x, y: c.y < 205 ? Math.min(AREA.bottom, c.y + 48) : Math.max(AREA.top, c.y - 48) };
    return;
  }
  if (ST.m === 'open') {
    f.goal = { x: clamp(s.x + (s.x < 240 ? 70 : -70), 20, 460), y: clamp(s.y + 84, AREA.top, AREA.bottom) };
    fire(s, CD.DMG[r] * (r === 'central' ? 0.8 : 1));
    return;
  }
  // the federalist road: take the corner caudillo furthest from YOU
  const o = ST.rivals.filter(o => !o.down).sort((a, b) => dist(b, G.hero) - dist(a, G.hero))[0];
  if (o) {
    const t = { x: o.x, y: o.y - 22 };
    f.goal = { x: clamp(o.x + (o.x < 240 ? 64 : -64), 20, 460), y: o.y + 8 };
    if (f.shotIn <= 0 && inReach(f, t)) { f.shotIn = 450; shootFrom(f, t); f.o.rh[o.id] = (f.o.rh[o.id] || 0) + 1; }
    return;
  }
  f.goal = { x: clamp(s.x + (s.x < 240 ? 90 : -90), 20, 460), y: 216 };
  if (r === 'local') fire(s, CD.CLOSED.local);
}

const roadNow = n => { const ST = __ST(); const r = ST && (n === 1 ? ST.road1 : ST.road2); return r ? NAMES[r] : null; };

export const FIGHT = {
  id: 'ch19', script: caudillo, st: __ST, bot, friend, danger: cdDanger,
  intro: 'Chapter 19: the Iron Caudillo rules the plaza. Watch for red lanes.',
  phase: {
    1: 'Phase 1: get out of the red lane when he charges. When his horse skids, hit the gold sash.',
    get 2() {
      const r = roadNow(1);
      return r ? `Phase 2: the team took the ${r} road.` : 'Phase 2: the first fork. Both heroes stand on one plate to pick a road.';
    },
    get 3() {
      const r = roadNow(2);
      return r ? `Phase 3: the ${r} road. At the end he runs for the palace door.` : 'Phase 3: the second fork. Export boom or local trade?';
    }
  },
  won: 'The palace door closes on the Caudillo. Next fight the bots try other roads.'
};

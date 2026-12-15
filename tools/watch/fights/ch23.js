// Bots for chapter 23's boss, the Architect of Order, on the watch page.
// YOU mostly builds: when the meter is near the line, stand on a site until it
// is done, then shoot while the shield is broken. Now and then YOU steps on a
// tariff plate when his fire gets thick, and the meter visibly climbs faster.
// FRIEND joins YOU on the same site (two heroes build twice as fast), shoots
// when the shield is down, and raises a wall once in a while too.
import { architect, __ST } from '../../../src/chapters/ch23/architect.js';
import { clamp, dist, inReach, drive, shootFrom } from '../kit.js';

const onSite = (s, h) => ((h.x - s.x) / 22) ** 2 + ((h.y - s.y) / 12) ** 2 <= 1;
const onPad = (w, h) => ((h.x - w.x) / 15) ** 2 + ((h.y - w.base - 10) / 9) ** 2 <= 1;
const wantBuild = ST => ST.shield || ST.M > ST.line - 2;
const nearest = (list, p) => list.slice().sort((a, b) => dist(a, p) - dist(b, p))[0];

// where his fire will be soon: leaflet shadows, the aimed line, bolts, fans, banner rows
function danger(G, F, x, y) {
  const ST = F.st();
  if (!ST || !ST.bullets) return null;
  let ax = 0, ay = 0, hot = false, soon = false;
  const cy = y - 10, M = ST.mouth;
  for (const b of ST.bullets) {
    if (b.key === 'leaf') {
      if (b.warn > 650) continue;
      const dx = x - b.tx, dy = (y - b.ty) * 1.8, d = Math.hypot(dx, dy);
      if (d < 26) { hot = true; ax += (dx || 1) / (d || 1); ay += dy / (d || 1); if (b.warn + b.fly < 380) soon = true; }
      continue;
    }
    if (b.key === 'aim') {
      if (b.warn > 380) continue;
      const vx = b.tx - M.x, vy = b.ty - M.y, L = Math.hypot(vx, vy) || 1;
      const side = ((x - M.x) * vy - (cy - M.y) * vx) / L;   // distance from the line, signed
      if (Math.abs(side) < 14) { hot = true; ax += (side >= 0 ? 1 : -1) * vy / L; ay += (side >= 0 ? -1 : 1) * vx / L; if (b.warn < 160) soon = true; }
      continue;
    }
    if (b.key === 'banner') continue;
    for (const k of [0.08, 0.2, 0.35]) {
      const dx = x - (b.x + b.vx * k), dy = cy - (b.y + b.vy * k), d = Math.hypot(dx, dy);
      if (d < 15) { hot = true; ax += dx / (d || 1) - b.vy / 200; ay += dy / (d || 1); if (k < 0.1) soon = true; break; }
    }
  }
  // a banner row coming down: run sideways for its gap
  for (const r of ST.rows) {
    const ahead = cy - r.y;
    if (ahead > -4 && ahead < 46 && Math.abs(x - r.gap) > 14) { hot = true; ax += Math.sign(r.gap - x) * 2.5; if (ahead < 12) soon = true; }
  }
  return hot ? { ax, ay, soon } : null;
}

function bot(G, F) {
  const ST = F.st(), h = G.hero;
  if (!ST || !ST.sites) return;
  if (F.scene !== G) { F.scene = G; F.lastWall = G.clock - 6000; F.goWall = null; }   // a new fight
  const open = ST.sites.filter(s => s.state === 'open');
  let goal = null;
  // now and then, a tariff wall: a real save from a banner row, but the meter climbs faster
  if (F.goWall != null) {
    const w = ST.walls[F.goWall];
    if (w.up || !w.ready) F.goWall = null; else goal = { x: w.x, y: w.base + 10 };
  } else if (G.clock - F.lastWall > 20000 && ST.rows.some(r => r.y < h.y - 60)) {
    // a banner row is coming: duck behind a wall if a plate is close
    const w = nearest(ST.walls.filter(w => w.ready && !w.up && dist(w, h) < 110), h);
    if (w) { F.goWall = w.i; F.lastWall = G.clock; goal = { x: w.x, y: w.base + 10 }; }
  }
  if (!goal) {
    const s = wantBuild(ST) && nearest(open, h);
    if (s) goal = { x: s.x, y: s.y };
    else goal = { x: clamp(h.x, 190, 290), y: 178 + Math.sin(G.clock / 700) * 10 };
  }
  drive(G, F, goal);
}

function friend(G, F, f, dt) {
  const ST = F.st();
  if (!ST || !ST.sites) return;
  f.o.b = f.o.b || {}; f.o.w = f.o.w || [0, 0];
  f.shotIn -= dt;
  f.wallIn = (f.wallIn == null ? 22000 : f.wallIn) - dt;
  const open = ST.sites.filter(s => s.state === 'open');
  if (f.wallI != null) {
    const w = ST.walls[f.wallI];
    f.goal = { x: w.x, y: w.base + 10 };
    if (onPad(w, f)) { f.o.w[f.wallI]++; f.wallI = null; f.wallIn = 30000; }
    else if (w.up) f.wallI = null;
  } else if (f.wallIn <= 0 && ST.shield) {
    const w = nearest(ST.walls.filter(w => w.ready && !w.up), f);
    if (w) f.wallI = w.i; else f.wallIn = 2000;
  } else if (wantBuild(ST) && open.length) {
    const s = open.find(s => onSite(s, G.hero)) || nearest(open, f);   // join YOU when YOU builds
    f.goal = { x: s.x + 6, y: s.y + 2 };
  } else f.goal = { x: 292, y: 180 + Math.cos(G.clock / 800) * 10 };
  const risk = danger(G, F, f.x, f.y);
  if (risk && f.wallI == null) { const n = Math.hypot(risk.ax, risk.ay) || 1; f.goal = { x: f.x + risk.ax / n * 40, y: f.y + risk.ay / n * 40 }; }
  // their own computer counts their own building, capped at double for two heroes
  const heroes = G.heroes();
  open.forEach(s => {
    if (!onSite(s, f)) return;
    const n = Math.max(1, heroes.filter(h => onSite(s, h)).length);
    f.o.b[s.id] = Math.round((f.o.b[s.id] || 0) + dt * Math.min(1, 2 / n));
  });
  const body = G.script.targets(G)[0];
  if (body.open && f.shotIn <= 0 && inReach(f, body)) { f.shotIn = 480; shootFrom(f, body); f.dl += 5; }
}

export const FIGHT = {
  id: 'ch23', script: architect, st: __ST, bot, friend, danger,
  intro: 'Chapter 23: the Architect of Order. YOU are the knight, FRIEND is the archer.',
  phase: {
    1: 'Phase 1: the jobless meter climbs on its own. Stand on a build site to bring it down and break his shield.',
    2: 'Phase 2: banner rows sweep the square. A tariff wall blocks them, but the meter climbs faster.',
    3: 'Phase 3: he swaps the signs. The tall walls now say JOBS. Go by what they do, not what they say.'
  },
  won: 'The lights come back on. Next: chapter 29.'
};

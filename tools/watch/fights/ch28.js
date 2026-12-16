// Bots for chapter 28's boss, the Border Drawer, on the watch page.
// YOU runs to the nearest colonial anchor on a soft line and stands right next
// to it, so the shot goes there and not into a well or a shrine. FRIEND takes
// another anchor on their own computer, so their hits add up with ours. When the
// pen opens, both shoot it. Both go round hardened walls through the gap.
import { drawer, __ST, BD } from '../../../src/chapters/ch28/drawer.js';
import { clamp, dist, danger } from '../kit.js';
import { W } from '../../../src/config.js';

const { LAYS, PEN_HIT, PEN_DMG, SPLASH, wallHit, segD, along, normal, sideOf, aimOf, FLOOR } = BD;
let FR = null, MY = null;

// The soft anchors still standing.
function anchors(ST) {
  const out = [];
  ST.lines.forEach(l => { if (l.state === 'soft') l.props.forEach(p => { if (p.anchor && !p.broken) out.push({ p, l }); }); });
  return out;
}

// Where to stand to hit anchor p: right beside it, on our side of its line.
function spot(l, p, from) {
  const n = normal(l.L), s = sideOf(l.L, from);
  return { x: clamp(p.x + n.x * s * 16, 20, W - 20), y: clamp(p.y + n.y * s * 16, FLOOR.top + 2, FLOOR.bottom - 2) };
}

// Go round a hardened wall: first to the gap on our side, then through it.
function route(from, goal) {
  const w = wallHit(from, goal);
  if (!w) return goal;
  const g = along(w.lay, w.lay.gap), n = normal(w.lay), s = sideOf(w.lay, from);
  const near = { x: g.x + n.x * s * 12, y: g.y + n.y * s * 12 }, far = { x: g.x - n.x * s * 14, y: g.y - n.y * s * 14 };
  return dist(from, near) < 6 || !wallHit(from, far) ? far : near;
}

function pick(ST, from, other) {
  const list = anchors(ST).sort((a, b) => dist(a.p, from) - dist(b.p, from));
  const mine = list.find(a => !other || a.p.id !== other) || list[0];
  return mine || null;
}

function lineDanger(G, F, x, y) {
  const ST = __ST();
  if (!ST) return null;
  let ax = 0, ay = 0, hot = false, soon = false;
  const sw = ST.sweep;
  if (sw && sw.left < 1200 && Math.abs(y - sw.y) < 20) { hot = true; ay += y >= sw.y ? 1.5 : -1.5; if (sw.left < 380 || sw.run >= 0) soon = true; }
  ST.shots.forEach(s => {
    const dx = x - s.x, dy = y - 10 - s.y, d = Math.hypot(dx, dy);
    if (d < 40 && (dx * s.vx + dy * s.vy) > 0) { hot = true; const v = Math.hypot(s.vx, s.vy) || 1; const k = (-s.vy * dx + s.vx * dy) >= 0 ? 1 : -1; ax += -s.vy / v * k; ay += s.vx / v * k; if (d < 24) soon = true; }
  });
  ST.lines.forEach(l => {
    if (l.state !== 'mark' || l.left > 900) return;
    const s = segD({ x, y }, l.a, l.b);
    if (s.d < 14) { const n = normal(l.L), k = sideOf(l.L, { x, y }); hot = true; ax += n.x * k; ay += n.y * k; if (l.left < 300) soon = true; }
  });
  return hot ? { ax, ay, soon } : null;
}

// Steer like kit.drive, but only fire when the shot would go to an anchor or
// the pen, never into a village thing.
function steer(G, F, goal) {
  const h = G.hero, A = G.script.area;
  goal = route(h, goal);
  const risk = danger(G, F, h.x, h.y);
  if (risk) {
    const n = Math.hypot(risk.ax, risk.ay) || 1;
    goal = { x: h.x + risk.ax / n * 40, y: h.y + risk.ay / n * 40 };
  }
  G.target = { x: clamp(goal.x, 18, W - 18), y: clamp(goal.y, A.top, A.bottom) };
  if (Math.hypot(G.target.x - h.x, G.target.y - h.y) < 4) G.target = null;
  if (risk && risk.soon && G.dashCool <= 0) {
    const n = Math.hypot(risk.ax, risk.ay) || 1;
    G.face = { x: risk.ax / n, y: risk.ay / n };
    G.dash();
  }
  const t = aimOf(G, h);
  if (G.shotCool <= 0 && t && t.open && (t.pen || (t.prop && t.prop.anchor))) G.shoot();
}

function bot(G, F) {
  const ST = __ST(), h = G.hero;
  if (!ST) return;
  const a = pick(ST, h, FR && FR.pick);
  MY = a ? a.p.id : null;
  let goal;
  if (a) goal = spot(a.l, a.p, h);
  else if (ST.penLeft > 0) goal = { x: PEN_HIT.x - 22, y: FLOOR.top + 10 };
  else goal = { x: 240 + Math.sin(G.clock / 900) * 60, y: 190 };
  steer(G, F, goal);
}

function friend(G, F, f, dt) {
  const ST = __ST();
  if (!ST) return;
  FR = f;
  if (f.cph !== G.phase) { f.cph = G.phase; f.wash = 0; }
  f.o.ah = f.o.ah || {};
  // their computer washes the same lines, and its splash counts too
  if (ST.washed > f.wash) { f.dl += (ST.washed - f.wash) * SPLASH / G.teamSize(); f.wash = ST.washed; }
  const a = pick(ST, f, MY);
  f.pick = a ? a.p.id : null;
  let goal;
  if (a) goal = spot(a.l, a.p, f);
  else if (ST.penLeft > 0) goal = { x: PEN_HIT.x + 24, y: FLOOR.top + 12 };
  else goal = { x: 300 + Math.cos(G.clock / 1100) * 50, y: 206 };
  goal = route(f, goal);
  const risk = lineDanger(G, F, f.x, f.y);
  if (risk) { const n = Math.hypot(risk.ax, risk.ay) || 1; goal = { x: f.x + risk.ax / n * 40, y: f.y + risk.ay / n * 40 }; }
  f.goal = goal;
  f.shotIn -= dt;
  if (f.shotIn > 0) return;
  const from = { x: f.x, y: f.y - 14 }, reach = t => Math.hypot(t.x - from.x, t.y - from.y) < 124 && !wallHit(from, t);
  if (a && reach({ x: a.p.x, y: a.p.y - 9 })) {
    f.shotIn = 480;
    f.k++; f.tx = Math.round(a.p.x); f.ty = Math.round(a.p.y - 9);
    f.o.ah[a.p.id] = (f.o.ah[a.p.id] || 0) + 1;
  } else if (ST.penLeft > 0 && reach(PEN_HIT)) {
    f.shotIn = 480;
    f.k++; f.tx = PEN_HIT.x; f.ty = PEN_HIT.y;
    f.dl += PEN_DMG;
  }
}

export const FIGHT = {
  id: 'ch28', script: drawer, st: __ST, bot, friend, danger: lineDanger,
  intro: 'Chapter 28: the Border Drawer. It inks lines across a colonial map.',
  phase: {
    1: 'Phase 1: break the road, railway and school before the ink sets. Leave wells and shrines alone.',
    2: 'Phase 2: two lines at once. Stay out of the favored side, where its shots hit harder.',
    3: 'Phase 3: one partition line through the middle. Break all three anchors, then hit the pen.'
  },
  won: 'The pen snaps and the ink drains away.'
};

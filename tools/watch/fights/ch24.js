// Bots for chapter 24's boss, the Axis of Aggression, on the watch page.
// YOU steps out of the red lane (and stays out until the bomber has passed),
// carries factories east across the Urals in phase 1, then breaks the nearest
// depot on the supply line and runs to the machine's front while it stalls.
// FRIEND carries its own factories (on its own computer), then takes the depot
// furthest from YOU, so the team splits along the line.
import { axis, __ST, AX } from '../../../src/chapters/ch24/axis.js';
import { clamp, dist, inReach, danger, drive, shootFrom } from '../kit.js';

const { AREA, EAST, LANE, BOMB_R } = AX;

// The rush lane while it aims and charges, the bomber's lane behind it, and bombs.
function axDanger(G, F, x, y) {
  const ST = __ST();
  if (!ST || !ST.b) return null;
  let ax = 0, ay = 0, hot = false, soon = false;
  const b = ST.b;
  const away = lane => (lane < (AREA.top + AREA.bottom) / 2 ? 1 : -1);
  if ((b.mode === 'aim' || b.mode === 'rush') && x > b.x - 70 && Math.abs(y - b.lane) < LANE.half + 12) {
    hot = true; ay += away(b.lane) * 2;
    if (b.mode === 'rush' ? x - b.x < 170 : b.mt > b.warn - 350) soon = true;
  }
  const p = ST.bomber;
  if (p && x > p.x - 30 && Math.abs(y - p.y) < LANE.half + 10) { hot = true; ay += away(p.y) * 1.5; }
  ST.bombs.forEach(o => {
    if (o.warn > 900) return;
    const dx = x - o.x, dy = (y - o.y) * 1.6, d = Math.hypot(dx, dy);
    if (d < BOMB_R + 14) { hot = true; ax += (dx || 1) / (d || 1); ay += dy / (d || 1); if (o.warn < 260) soon = true; }
  });
  return hot ? { ax, ay, soon } : null;
}

function bot(G, F) {
  const ST = __ST(), h = G.hero;
  if (!ST || !ST.b) return;
  const b = ST.b;
  let goal;
  if (ST.phase === 1) {
    if (ST.carry) goal = { x: EAST + 18, y: h.y };
    else {
      const f = ST.facs.slice().sort((a, c) => dist(a, h) - dist(c, h))[0];
      goal = f ? { x: f.x, y: f.y } : { x: 380, y: 200 };
    }
  } else if (b.mode === 'stall' && (ST.phase === 2 || ST.dark > 0)) {
    goal = { x: b.x + 104, y: clamp(b.y + 4, AREA.top, AREA.bottom) };
  } else {
    const d = ST.depots.filter(d => !d.broken).sort((a, c) => dist(a, h) - dist(c, h))[0];
    goal = d ? { x: d.x + 46, y: clamp(d.y + 16, AREA.top, AREA.bottom) } : { x: b.x + 110, y: 220 };
  }
  drive(G, F, goal);
}

function friend(G, F, f, dt) {
  const ST = __ST();
  if (!ST || !ST.b) return;
  f.shotIn -= dt;
  const b = ST.b, risk = danger(G, F, f.x, f.y);
  const dodge = () => { f.goal = { x: f.x + (risk.ax || 0) * 20, y: clamp(f.y + Math.sign(risk.ay || 1) * 44, AREA.top, AREA.bottom) }; };
  if (ST.phase === 1) {
    // its own factories, on its own computer: walk west for one, carry it east
    if (!f.car) { f.goal = { x: 250, y: f.goal ? f.goal.y : 200 }; if (f.x < 256) { f.car = true; f.goal = { x: EAST + 16, y: 150 + Math.random() * 90 }; } }
    else if (f.x >= EAST + 4) { f.o.sv = (f.o.sv || 0) + 1; f.car = false; f.goal = { x: 250, y: 150 + Math.random() * 90 }; }
    else f.goal = { x: EAST + 16, y: f.goal ? f.goal.y : 200 };
    if (risk) dodge();
    return;
  }
  f.car = false;
  const fire = t => { if (f.shotIn > 0 || !inReach(f, t)) return false; f.shotIn = 450; shootFrom(f, t); return true; };
  if (b.mode === 'stall' && (ST.phase === 2 || ST.dark > 0)) {
    const t = AX.front();
    f.goal = { x: clamp(b.x + 96, 20, 460), y: clamp(b.y + 34, AREA.top, AREA.bottom) };
    if (fire(t)) f.dl += ST.dark > 0 ? AX.DMG[ST.phase].dark : AX.DMG[ST.phase].open;
    if (risk) dodge();
    return;
  }
  const d = ST.depots.filter(d => !d.broken).sort((a, c) => dist(c, G.hero) - dist(a, G.hero))[0];
  if (d) {
    const t = { x: d.x + 2, y: d.y - 14 };
    f.goal = { x: clamp(d.x + 40, 20, 460), y: clamp(d.y + 22, AREA.top, AREA.bottom) };
    if (fire(t)) { f.o.dh = f.o.dh || {}; f.o.dh[d.i] = (f.o.dh[d.i] || 0) + 1; }
  } else f.goal = { x: 400, y: 220 };
  if (risk) dodge();
}

export const FIGHT = {
  id: 'ch24', script: axis, st: __ST, bot, friend, danger: axDanger,
  intro: 'Chapter 24: the Axis of Aggression rolls out of the west. Watch for red lanes.',
  phase: {
    1: 'Phase 1: get out of the red lane and stay out while the bomber passes. Carry the factories east.',
    2: 'Phase 2: its supply line is stretched thin. Break a depot, then hit the front while it stalls.',
    3: 'Phase 3: winter slows everyone. Break every depot at once and the whole line goes dark.'
  },
  won: 'The supply line went dark and the machine stalled in the snow.'
};

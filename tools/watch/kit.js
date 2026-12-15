// Shared bits for the watch page's bots: steering, dodging and shooting.
// Each boss's bots live in tools/watch/fights/ and use these.
import { W } from '../../src/config.js';

export const REACH = 130;
// ---------------------------------------------------------------- helpers

export const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
export const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
export const inReach = (from, t) => Math.hypot(t.x - from.x, t.y - (from.y - 14)) <= REACH - 4;

// Where it is unsafe to stand soon: shells about to land, steam, the arm.
export function danger(G, F, x, y) {
  let ax = 0, ay = 0, hot = false, soon = false;
  for (const s of G.shells) {
    const t = s.left + Math.max(0, s.fly);
    if (t > 1300) continue;
    const dx = x - s.x, dy = (y - s.y) * 1.7, d = Math.hypot(dx, dy);
    if (d < 30) { hot = true; ax += (dx || 1) / (d || 1); ay += dy / (d || 1); if (t < 420) soon = true; }
  }
  // a boss's own hazards (steam, the arm, rings...) come from its fight's danger()
  if (F.danger) {
    const r = F.danger(G, F, x, y);
    if (r) { hot = true; ax += r.ax; ay += r.ay; if (r.soon) soon = true; }
  }
  return hot ? { ax, ay, soon } : null;
}

// Steer the real hero toward a spot, dodging, and shoot what is open in reach.
export function drive(G, F, goal) {
  const h = G.hero, A = G.script.area;
  const risk = danger(G, F, h.x, h.y);
  if (risk) {
    const n = Math.hypot(risk.ax, risk.ay) || 1;
    goal = { x: h.x + risk.ax / n * 44, y: h.y + risk.ay / n * 44 };
  }
  G.target = { x: clamp(goal.x, 18, W - 18), y: clamp(goal.y, A.top, A.bottom) };
  if (Math.hypot(G.target.x - h.x, G.target.y - h.y) < 4) G.target = null;
  if (risk && risk.soon && G.dashCool <= 0) {
    const n = Math.hypot(risk.ax, risk.ay) || 1;
    G.face = { x: risk.ax / n, y: risk.ay / n };
    G.dash();
  }
  if (G.shotCool <= 0 && G.script.targets(G).some(t => t.open && inReach(h, t))) G.shoot();
}


export function shootFrom(f, t) {
  f.k++;
  f.tx = Math.round(t.x); f.ty = Math.round(t.y);
}

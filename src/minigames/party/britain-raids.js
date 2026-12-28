// The Battle of Britain (chapter 24): the raids. Where every German plane is follows from the shared clock and the seed, and what
// happened to it from everybody's notes (who hit what, who shot it down and when). So all screens in a room show the same night.
export const W = 1200, ROUND = 16, ASKS = 5, ASK_AT = 8.5, FINALE = ROUND * ASKS + 1, DAWN = FINALE + 25, ROOF = 214, FALL = 1.25, MAX = 16;
export const RINGS = [600, 400, 800, 480, 700], HIGH = 126, LOW = 179, HOLE = 23;
export const HP = [6, 2], SPEED = [58, 122], DROPS = [330, 600, 870];
const SIZES = [2, 3, 3, 4, 4];
export function plan(rnd) {
  const foes = [], add = (t, d, y, kind, w) => foes.push({ i: foes.length, t, d, y, kind, w, ph: rnd() * 6 });
  for (let r = 0; r < ASKS; r++) { const d = rnd() < 0.5 ? 1 : -1; for (let k = 0; k < SIZES[r]; k++) add(r * ROUND + 0.8 + k * 1.1, r > 1 && k % 2 ? -d : d, 94 + ((k * 37 + r * 23) % 78), 0, r); if (r > 1) for (let k = 0; k < r - 1; k++) add(r * ROUND + 4 + k * 2.4, k % 2 ? d : -d, 100 + rnd() * 56, 1, r); }
  for (let k = 0; k < 8; k++) add(FINALE + (k >> 1) * 1.7, k % 2 ? 1 : -1, 92 + ((k * 29) % 84), 0, 5); for (let k = 0; k < 2; k++) add(FINALE + 6 + k * 4, k % 2 ? 1 : -1, 108 + k * 36, 1, 5);
  return foes;
}
export const where = (f, t) => { const u = t - f.t, s = u * SPEED[f.kind]; return { x: f.d > 0 ? -60 + s : W + 60 - s, y: f.y + Math.sin(u * (f.kind ? 2.6 : 0.9) + f.ph) * (f.kind ? 26 : 4), on: u > 0 && s < W + 120 }; };
export const dropsOf = f => (f.kind ? [] : DROPS.map(x => f.t + ((f.d > 0 ? x : W - x) + 60) / SPEED[0]));
export const downAt = (P, f) => { let t = 1e9, who = null; for (const p of P.players) { const k = p.kills && p.kills[f.i]; if (k && k < t) { t = k; who = p; } } return { t, who }; };
export const hurt = (P, f) => P.players.reduce((n, p) => n + ((p.hits && p.hits[f.i]) || 0), 0);
// All bombs that have fallen or are falling: { x, y0, t (when let go), id }
export function bombs(P, foes, t, down) { const out = []; for (const f of foes) dropsOf(f).forEach((td, k) => { if (td < t && down[f.i].t > td) { const q = where(f, td); out.push({ x: q.x + f.d * 34, y0: q.y + 10, t: td, id: f.i * 3 + k }); } }); return out; }

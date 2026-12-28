// Find the Spy (chapter 18): the rules without pictures. The camp of the nawab of Bengal at night, 1757. Everybody in the
// camp walks from place to place, and one of them is paid by Clive. Where each person walks follows only from the seed, the
// night and the clock, so all computers in a room see the same camp.
import { rng } from '../../fight/paint.js';

export const PLACES = [
  { k: 'elephants', x: 74, y: 152, say: 'at the elephants', secret: 'counted the elephants' },
  { k: 'tent', x: 240, y: 148, say: 'at the great tent', secret: 'heard the officers quarrel' },
  { k: 'cannons', x: 408, y: 152, say: 'at the cannons', secret: 'counted the cannons' },
  { k: 'pay', x: 346, y: 208, say: 'at the pay chest', secret: 'saw that the soldiers are not paid' },
  { k: 'fire', x: 132, y: 208, say: 'at the cooking fire', secret: 'heard the soldiers complain' },
];
export const NIGHTS = 4, CROWD = [6, 7, 8, 9], SLOT = 10, TELL = 7.4, LIGHT = 62, FIRE = 40, NEAR = 34, FULL = 13, WRONG = 3, PACE = 62, CAP = 5;
const SPOTS = [[0, 0], [-20, 3], [20, 3], [-9, 11], [11, 11], [-28, 10]], d = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);

// One night: who the spy is, and at which place everybody stands in every slot.
export class Night {
  constructor(seed, night, faces = 12) {
    const r = this.r = rng(seed * 7 + night * 131 + 5); this.n = CROWD[Math.min(night, CROWD.length - 1)]; this.plan = []; this.spy = Math.floor(r() * this.n);
    const f = Array.from({ length: faces }, (_, i) => i); for (let i = faces - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [f[i], f[j]] = [f[j], f[i]]; } this.faces = f.slice(0, this.n); this.late = this.faces.map(() => r() * 1.1);
  }
  row(k) {
    while (this.plan.length <= k) {
      const r = this.r, old = this.plan[this.plan.length - 1], full = [0, 0, 0, 0, 0], row = [];
      for (let i = 0; i < this.n; i++) { let p; for (let g = 0; g < 20; g++) { p = old ? (old[i].p + (r() < 0.2 ? 0 : r() < 0.5 ? 1 : 4)) % 5 : Math.floor(r() * 5); if (full[p] < 3) break; } row.push({ p, s: full[p]++ }); }
      this.plan.push(row);
    } return this.plan[k];
  }
  spot(k, i) { const q = this.row(k)[i], P = PLACES[q.p], o = SPOTS[q.s]; return { x: P.x + o[0], y: P.y + o[1], p: q.p }; }
  // Where person i is, t seconds into the night.
  at(i, t) {
    t = Math.max(0, t); const k = Math.floor(t / SLOT), b = this.spot(k, i); if (!k) return { ...b, mv: 0, dir: 1 }; const a = this.spot(k - 1, i), L = d(a, b), u = L < 2 ? 1 : Math.min(1, Math.max(0, (t - k * SLOT - this.late[i]) * PACE / L));
    return { x: a.x + (b.x - a.x) * u, y: a.y + (b.y - a.y) * u, p: u < 1 ? -1 : b.p, mv: u > 0 && u < 1 ? 1 : 0, dir: b.x < a.x ? -1 : 1 };
  }
}
// Whom a report clears. `people` are {x, y}, `lights` the lantern bearers. Somebody whom a light showed at another place cannot
// be the spy, and a light at the place itself shows who was there, so everybody else is cleared.
export function clears(people, place, lights) {
  const P = PLACES[place], here = q => d(q, P) < NEAR, all = lights.some(l => d(l, P) < LIGHT - 14) || PLACES[place].k === 'fire', fire = PLACES[4];
  return people.map(q => !here(q) && (all || d(q, fire) < FIRE || lights.some(l => d(l, q) < LIGHT)));
}

// The whole story so far, from the notebooks of all players. A note is ['s', night, place, time] (a secret) or
// ['t', night, person, time, who] (somebody was taken to the nawab). The notes may arrive late or in any order: the same
// notes always give the same story, so nobody has to be the referee.
export const PAUSE = 5.5, DAWN = 75;
export function story(notes, seed, room, nights, t) {
  const out = { lost: 0, caught: 0, list: [], over: false, points: {} }; let start = 0;
  for (let n = 0; n < nights; n++) {
    const w = new Night(seed, n), q = notes.filter(a => a[1] === n && a[3] >= start - 0.5).sort((a, b) => a[3] - b[3]), s = { n, start, w, stolen: 0, reports: [], taken: [], end: null, how: null }; out.list.push(s);
    for (const a of q) {
      if (s.end != null) break;
      if (a[0] === 's') { s.stolen++; out.lost++; s.reports.push(a); if (room ? s.stolen >= CAP : out.lost >= FULL) { s.end = a[3]; s.how = 'full'; } }
      else if (a[2] === w.spy) { s.end = a[3]; s.how = 'caught'; s.by = a[4]; out.caught++; }
      else { s.taken.push(a[2]); out.points[a[4]] = (out.points[a[4]] || 0) - 5; if (!room) { out.lost += WRONG; if (out.lost >= FULL) { s.end = a[3]; s.how = 'full'; } } }
    }
    if (s.end == null && room && t - start > DAWN) { s.end = start + DAWN; s.how = 'dawn'; }
    if (s.end == null) break; if (!room && s.how === 'full') { out.over = true; out.at = s.end; break; }
    if (n === nights - 1) { out.over = true; out.at = s.end; break; } if (t < s.end + PAUSE) break; start = s.end + PAUSE;
  }
  out.now = out.list[out.list.length - 1]; return out;
}

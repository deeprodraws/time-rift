// The rules of Last Truck South, with no pictures in them, so a test can play a thousand rounds in seconds (tools/shots/koreasim.mjs).
// The road runs north (left, small x) to south (right). The front, where the fighting is, sweeps along it the way it did from 1950 to 1953:
// far south, then almost to China, then south again, and it stops near the old border. Families are only safe in a camp the front will
// not reach again. That is the whole game: knowing where the front goes next. History: textbook PDF pages 890 and 891.
export const WORLD = 3260, BORDER = 1350, CHINA = 210, TIME = 84, CAP = 6, LANE = [199, 231], TOP = 188;
export const CAMPS = [{ x: 760, name: 'North camp' }, { x: 1570, name: 'Border camp' }, { x: 1990, name: 'Middle camp' }, { x: 3020, name: 'South camp' }];
// where the front stands: [second, place]. It moves in straight lines between them.
export const PATH = [[0, 1350], [3, 1350], [22, 2560], [25, 2560], [40, 300], [51, 300], [62.5, 1790], [66, 1790], [73, 1400], [99, 1400]];
export const front = t => { for (let i = 1; i < PATH.length; i++) if (t < PATH[i][0]) { const [a, p] = PATH[i - 1], [b, q] = PATH[i]; return p + (q - p) * Math.max(0, (t - a) / (b - a)); } return PATH[PATH.length - 1][1]; };
export const heading = t => Math.sign(front(t + 0.2) - front(t));      // 1 = rolling south, -1 = pushed back north
// what the radio says, and when
export const NEWS = [
  { t: 0, say: 'June 1950: North Korea attacks the South', sub: 'It wants one Korea. The front rolls south', way: 1 },
  { t: 24, say: 'U.S. and UN troops push the front back north', sub: 'General MacArthur drives on toward China', way: -1 },
  { t: 41, say: 'The front is almost at the border with China', sub: 'China does not want this army so near', way: 0 },
  { t: 50, say: 'China sends in soldiers! Get everyone south!', sub: 'They force the Americans back south', way: 1 },
  { t: 66, say: '1952: The front settles near the old border', sub: 'Neither side can win. Border camp is safe', way: -1 },
  { t: 75, say: '1953: The fighting is about to stop', sub: 'A truce is coming. Bring the last families', way: 0 },
];
export const newsAt = t => { let i = 0; while (i + 1 < NEWS.length && t >= NEWS[i + 1].t) i++; return i; };
// will the front still roll over this place?
export const doomed = (x, t) => { for (let s = t; s < TIME; s += 0.5) if (front(s) > x - 20) return true; return false; };

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
export function newRun(rnd) {
  const R = { t: 0, rnd, x: 1560, y: 216, vx: 0, vy: 0, load: [], stun: 0, bump: 0, burn: 0, groups: [], shells: [], camps: CAMPS.map((c, i) => ({ ...c, i, n: 0, lost: false })), rocks: [], nextG: 0, nextS: 3, id: 0, saved: 0, lostOnce: 0, out: [] };
  // drifts and rocks lie on the road, never by a camp and never two abreast
  for (let x = 420; x < WORLD - 120; x += 120 + rnd() * 110) if (Math.abs(x - 1560) > 150 && !CAMPS.some(c => Math.abs(c.x - x) < 95)) R.rocks.push({ x, y: LANE[0] + 3 + rnd() * (LANE[1] - LANE[0] - 6), k: Math.floor(rnd() * 3), hit: -9 });
  for (const d of [150, 330, 560]) addGroup(R, 1560 + d, 1 + Math.floor(rnd() * 3)); return R;
}
export function addGroup(R, x, n, from) { const g = { id: ++R.id, x: clamp(x, CHINA + 40, WORLD - 60), y: R.rnd() < 0.6 ? 191 : 246, n, kind: [0, 2, 4].slice(0, n).map(q => (q + Math.floor(R.x + R.id * 3)) % 5), t: 0, from }; R.groups.push(g); R.out.push(['group', g]); return g; }
export const people = R => R.camps.reduce((a, c) => a + c.n, 0);
// what the round is worth: everyone safe, less everyone left in a camp the front took
export const net = R => Math.max(0, people(R) - R.lostOnce);
export const topSpeed = R => 200 - R.load.length * 5;

// one step of time. ix, iy: arrows. go: SPACE was pressed. Returns what happened, for sounds and pictures.
export function step(R, dt, ix, iy, go) {
  R.out = []; const t0 = R.t; R.t += dt; const F = front(R.t), h = heading(R.t), rnd = R.rnd;
  // the truck goes where the arrows point
  if (R.stun > 0) { R.stun -= dt; ix = iy = 0; } if (R.bump > 0) R.bump -= dt; const m = Math.hypot(ix, iy) || 1, top = topSpeed(R) * (R.bump > 0 ? 0.5 : 1), k = 1 - Math.exp(-(ix ? 4.2 : 5.5) * dt);
  R.vx += (ix / m * top - R.vx) * k; R.vy += (iy / m * 92 - R.vy) * (1 - Math.exp(-9 * dt)); R.x = clamp(R.x + R.vx * dt, CHINA + 60, WORLD - 90); R.y = clamp(R.y + R.vy * dt, LANE[0], LANE[1]);
  for (const o of R.rocks) if (R.t - o.hit > 1.5 && Math.abs(o.x - R.x) < 32 && Math.abs(o.y - R.y) < 8 && Math.abs(R.vx) > 70) { o.hit = R.t; R.bump = 0.55; R.vx *= 0.45; R.out.push(['rock', o]); }
  // the front carries the truck along and shakes people out
  if (R.x < F + 84) { R.x = Math.min(WORLD - 90, F + 84); R.vx = Math.max(R.vx, 30); if (R.t > R.burn) { R.burn = R.t + 1.3; spill(R, 'front'); R.out.push(['burn']); } }
  // SPACE: the nearest family climbs in, or everyone climbs out at a camp
  if (go && R.stun <= 0) {
    const c = R.camps.find(q => Math.abs(q.x - R.x) < 62), g = R.groups.filter(q => Math.abs(q.x - R.x) < 58).sort((a, b) => Math.abs(a.x - R.x) - Math.abs(b.x - R.x))[0];
    if (c && R.load.length && !(c.x < F + 30)) { const n = R.load.length; c.n += n; c.lost = false; R.load = []; R.out.push(['drop', c, n]); }
    else if (g) { const room = CAP - R.load.length; if (room <= 0) R.out.push(['full']); else { const n = Math.min(room, g.n), who = g.kind.splice(0, n); R.load.push(...who); g.n -= n; if (!g.n) R.groups.splice(R.groups.indexOf(g), 1); R.out.push(['pick', g, n]); } }
  }
  // families: they walk south, away from the fighting. One the front catches has to hide in the hills.
  for (const g of [...R.groups]) { g.t += dt; const near = g.x - F < 160 && h > 0; g.x += (near ? 34 : 9) * dt; g.near = near; if (g.x < F + 74 || g.x > WORLD - 50) { R.groups.splice(R.groups.indexOf(g), 1); R.out.push(['hide', g]); } }
  if (R.t >= R.nextG && R.t < TIME - 5) {
    R.nextG = R.t + (R.t > 64 ? 2.4 : 1.5); const on = R.groups.filter(g => g.x > F + 60).length;
    if (on < (R.t > 64 ? 3 : 5)) { const south = R.t < 24 ? 620 : R.t < 66 ? 950 : 700, x = F + 130 + rnd() * south; if (x < WORLD - 240 && !R.camps.some(c => Math.abs(c.x - x) < 80) && !R.groups.some(g => Math.abs(g.x - x) < 70) && !(Math.abs(x - R.x) < 90)) addGroup(R, x, 1 + Math.floor(rnd() * 3)); else R.nextG = R.t + 0.2; }
  }
  // a camp the front rolls over: everyone there scatters into the hills, and all that driving was for nothing
  for (const c of R.camps) if (F > c.x - 24 && front(t0) <= c.x - 24) { const n = c.n; c.n = 0; c.lost = true; R.lostOnce += n; R.out.push(['lost', c, n]); } else if (c.lost && F < c.x - 90) { c.lost = false; R.out.push(['open', c]); }
  // shells fall near the front: a mark on the snow first, then the bang
  if (R.t >= R.nextS && R.t < 74) { const d = R.x - F; R.nextS = R.t + (d < 420 ? (R.t > 51 && R.t < 66 ? 0.6 : 0.95) : 1.2); if (d < 560) { const x = clamp(R.x + R.vx * (0.75 + rnd() * 0.35) + (rnd() - 0.5) * 90, F + 40, WORLD - 60), s = { x, y: LANE[0] + rnd() * (LANE[1] - LANE[0]), t: 1.05 }; R.shells.push(s); R.out.push(['aim', s]); } }
  for (const s of [...R.shells]) if ((s.t -= dt) <= 0) { R.shells.splice(R.shells.indexOf(s), 1); const hit = Math.abs(s.x - R.x) < 34 && Math.abs(s.y - R.y) < 10; R.out.push(['bang', s, hit]); if (hit && R.stun <= 0) { R.stun = 0.6; R.vx *= 0.2; spill(R, 'shell'); } }
  R.saved = people(R); return R.out;
}
// one rider tumbles off into the snow and has to be picked up again
function spill(R, why) { if (!R.load.length) return; const k = R.load.pop(), g = addGroup(R, R.x + 46, 1, why); g.kind = [k]; g.y = R.y > 215 ? 246 : 191; R.out.push(['spill', g]); }
export const over = R => R.t >= TIME;

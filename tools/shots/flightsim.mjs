// node flightsim.mjs [rounds] [marks] [only] : many ways to fly Voting Day Flight, no browser. Prints how many places get a box.
import * as F from '../../src/minigames/party/flight-rules.js';
import { rng } from '../../src/fight/paint.js';
const N = +(process.argv[2] || 200), MARKS = (process.argv[3] || '4,5,6,7').split(',').map(Number), ONLY = (process.argv[4] || '').split(',').filter(Boolean), G = r => Math.sqrt(-2 * Math.log(r() + 1e-9)) * Math.cos(6.283 * r());
// know: tells a real place from an old one. aim: how far off the drop is, in pixels. wind: how much of the wind is taken into account
export function play(seed, o) {
  const R = F.newRun(rng(seed)), r = rng(seed + 9), dt = 1 / 30, mind = new Map(); let ix = 0, iy = 0, think = 0, sent = new Map(), dodge = 0;
  while (!F.over(R)) {
    let press = false; const C = F.cam(R.t);
    if (o.mash) { press = r() < 0.03; ix = R.x < C + 200 ? 1 : 0; } else if (!o.idle && R.t >= think) {
      think = R.t + 0.1; for (const s of R.st) if (!mind.has(s.i)) mind.set(s.i, o.all || s.last ? true : r() < (s.i < 4 && !o.deaf ? Math.max(o.know, 0.9) : o.know) ? !s.fake : s.fake);
      const q = R.truck?.on && (R.boxes === 0 || o.know > 0.75) ? R.truck : null; const can = q ? [] : R.st.filter(s => !s.got && mind.get(s.i) && s.x > C + 40 && s.x < C + 400 && !(sent.get(s.i) > R.t) && (R.boxes > 0) && (!s.last || R.t > F.STOP - 1)), s = can[0]; ix = 0; const g = s?.last ? F.LY : F.GY, high = s?.last ? 100 : 112; iy = R.y > high + 6 ? -1 : R.y < high - 6 ? 1 : 0;
      if (q) { ix = Math.abs(q.x - R.x) > 10 ? Math.sign(q.x - R.x) : 0; iy = 1; }
      if (s) { if (s.off == null) s.off = G(r) * o.aim; const keep = R.wind; R.wind *= o.wind; const w0 = R.t < F.STORM ? 0.45 : 1; const p = -s.off * (1 - w0) + F.lands(R, R.x, R.y, R.vx, g); R.wind = keep; const d = s.x + s.off - p; if (Math.abs(d) < 5 && s.x < C + 380) { press = true; sent.set(s.i, R.t + 5); s.off = null; } else ix = Math.abs(d) > 4 ? Math.sign(d) : 0; }
      if (R.bolt && Math.abs(R.bolt.x - R.x) < 34 && r() < o.know) { ix = R.x > R.bolt.x ? 1 : -1; press = false; }
    }
    F.step(R, dt, ix, iy, press);
  }
  return R;
}
const WAYS = { best: { know: 1, aim: 5, wind: 1 }, good80: { know: 0.8, aim: 12, wind: 0.8 }, know80: { know: 0.8, aim: 18, wind: 0.7 }, kid: { know: 0.7, aim: 26, wind: 0.5 }, nowind: { know: 0.8, aim: 14, wind: 0 }, guess: { know: 0.5, deaf: true, aim: 18, wind: 0.6 }, half: { know: 0.5, aim: 18, wind: 0.7 }, everyone: { know: 1, all: true, aim: 18, wind: 0.7 }, mash: { mash: true }, idle: { idle: true } };
for (const k in WAYS) { if (ONLY.length && !ONLY.includes(k)) continue; const L = []; let w = 0, m = 0, z = 0, l = 0, LO = 0; for (let i = 0; i < N; i++) { const R = play(i * 13 + 5, WAYS[k]); L.push(R.saved); w += R.wasted; m += R.missed; z += R.zapped; LO += R.loads; l += R.st[F.COUNT].got; } console.log(k.padEnd(9), 'places', (L.reduce((a, b) => a + b) / N).toFixed(1), 'wasted', (w / N).toFixed(1), 'missed', (m / N).toFixed(1), 'loads', (LO / N).toFixed(1), 'struck', (z / N).toFixed(1), 'last', Math.round(l / N * 100) + '%', ` wins at ${MARKS.join('/')}: ` + MARKS.map(n => Math.round(L.filter(v => v >= n).length / N * 100) + '%').join(' ')); }

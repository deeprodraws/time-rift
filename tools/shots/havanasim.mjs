// node havanasim.mjs [rounds] [marks] : many ways to play Road to Havana, no browser. Prints people in the line at the end.
import * as H from '../../src/minigames/party/havana-rules.js';
import { rng } from '../../src/fight/paint.js';
const N = +(process.argv[2] || 200), MARKS = (process.argv[3] || '9,10,11,12,13,14').split(',').map(Number);
function play(seed, trust, o = {}) {
  const R = H.newRun(rng(seed)), r = rng(seed + 5), dt = 1 / 30, mind = new Map(); let ix = 0, iy = 0, think = 0, low = false, seen = 0;
  while (!H.over(R)) {
    if (R.t >= think) {
      think = R.t + (o.slow ?? 0.12) + r() * 0.08; const C = H.cam(R.t); ix = iy = 0;
      const next = R.who.filter(w => !w.gone && w.x > R.x - 14 && w.x < C + 400).sort((a, b) => a.x - b.x); for (const w of next) if (!mind.has(w)) mind.set(w, trust(w, r));
      const f = next.find(w => mind.get(w)), foe = next.find(w => !mind.get(w) && Math.hypot(w.x - R.x, w.y - R.y) < 62); let tx = C + 215, ty = 200; if (f) { tx = f.x; ty = f.y; } if (foe && (!f || Math.abs(f.y - foe.y) > 20)) ty = foe.y < 197 ? 236 : 158;
      if (Math.abs(tx - R.x) > 7) ix = Math.sign(tx - R.x); if (Math.abs(ty - R.y) > 5) iy = Math.sign(ty - R.y);
      const near = R.jeeps.some(j => H.shining(R, j) && [R, ...R.line].some(p => Math.hypot((p.x - j.px) / (H.RX + 14), (p.y - j.py) / (H.RY + 11)) < 1 && !H.hidden(R, p.x, p.y))); if (near && !seen) seen = R.t + (o.eye ?? 0.12) + (r() < (o.sleep ?? 0.08) ? 0.7 : 0); if (!near) seen = 0; low = !!seen && R.t >= seen && !o.never;
    }
    H.step(R, dt, ix, iy, low);
  }
  return R;
}
const knows = p => (w, r) => r() < p ? !w.spy : w.spy, U = { slow: 0.22, eye: 0.26, sleep: 0.22 };
const WAYS = { fastAll: [knows(1)], fast80: [knows(0.8)], fastGuess: [knows(0.5)], humanAll: [knows(1), U], human80: [knows(0.8), U], human65: [knows(0.65), U], humanGuess: [knows(0.5), U], humanEveryone: [() => true, U], humanNobody: [() => false, U], neverDrops: [knows(1), { ...U, never: true }] };
const ONLY = (process.argv[4] || '').split(',').filter(Boolean);
for (const k in WAYS) { if (ONLY.length && !ONLY.includes(k)) continue; const L = []; let sp = 0, ran = 0; for (let i = 0; i < N; i++) { const R = play(i * 13 + 5, ...WAYS[k]); L.push(H.count(R)); sp += R.spies; ran += R.ran; } L.sort((a, b) => a - b); const q = p => L[Math.floor(p * (N - 1))]; console.log(k.padEnd(14), 'spies', (sp / N).toFixed(1), 'ran', (ran / N).toFixed(1), ' 10%', q(0.1), 'half', q(0.5), '90%', q(0.9), ` wins at ${MARKS.join('/')}: ` + MARKS.map(n => Math.round(L.filter(v => v >= n).length / N * 100) + '%').join(' ')); }
{ const R = H.newRun(rng(1)); while (!H.over(R)) H.step(R, 1 / 30, 0, 0, false); console.log('idle', H.count(R), 'strangers', R.who.length, 'spies', R.who.filter(w => w.spy).length, 'friends bring', R.who.filter(w => !w.spy).reduce((a, w) => a + w.n, 0)); }

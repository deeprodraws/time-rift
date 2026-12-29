// node berlinsim.mjs [rounds] [marks] [only] : many ways to play Jump to Freedom, no browser. Prints how many people are saved.
import * as B from '../../src/minigames/party/berlin-rules.js';
import { rng } from '../../src/fight/paint.js';
const N = +(process.argv[2] || 200), MARKS = (process.argv[3] || '16,18,20,22,24').split(',').map(Number), ONLY = (process.argv[4] || '').split(',').filter(Boolean);
// know: tells guards from people. time: hits the beat this often. pick: how the next window is chosen
function play(seed, o) {
  const R = B.newRun(rng(seed)), r = rng(seed + 9), dt = 1 / 30, mind = new Map(); let think = 0, ix = 0, goal = null, plan = null, wait = 0;
  while (!B.over(R)) {
    let press = false;
    if (R.air) { if (plan?.a !== R.air || plan.b !== R.air.bounce) plan = { a: R.air, b: R.air.bounce, hit: r() < o.time, off: r() * 0.13 }; const left = R.air.T - R.air.t; if (o.mash ? r() < 0.2 : !plan.done && plan.hit && left < 0.16 - plan.off * 0.8) { press = true; plan.done = true; } }
    if (R.t >= think) {
      think = R.t + 0.1 + r() * 0.08; for (const w of R.open) if (!mind.has(w)) { const p = w.plain ? o.know : Math.max(o.know, o.cap ?? 0.95); mind.set(w, { bad: r() < p ? !!w.guard : !w.guard, at: R.t + (o.eye ?? 0.45) * (0.7 + r() * 0.6) }); }
      const L = R.open.filter(w => R.t >= mind.get(w).at && (o.all || !mind.get(w).bad)), need = w => Math.abs(w.x - R.x) / B.RUN + 0.2, ok = L.filter(w => w.p - w.t > need(w)); if (o.pick === 'none') ix = 0; else {
        if (!goal || !R.open.includes(goal) || !L.includes(goal)) { if (goal) wait = R.t + (o.slow ?? 0.15); goal = o.pick === 'near' ? [...L].sort((a, b) => need(a) - need(b))[0] : o.pick === 'any' ? L[Math.floor(r() * L.length)] : [...ok].sort((a, b) => (a.p - a.t - b.p + b.t) + (need(a) - need(b)) * 2)[0]; }
        const d = goal ? goal.x - R.x : 0; ix = goal && R.t > wait && Math.abs(d) > 6 ? Math.sign(d) : 0; }
    }
    B.step(R, dt, ix, press);
  }
  return R;
}
const WAYS = { best: { know: 1, time: 0.97, eye: 0.3, slow: 0.05 }, good80: { know: 0.8, time: 0.75, slow: 0.2 }, know80: { know: 0.8, time: 0.6, eye: 0.55, slow: 0.25 }, kid: { know: 0.7, time: 0.4, eye: 0.7, slow: 0.35, pick: 'near' }, guess: { know: 0.5, cap: 0.5, time: 0.35, pick: 'any', slow: 0.3 }, everyone: { know: 1, all: true, time: 0.6, pick: 'near', slow: 0.2 }, neverTight: { know: 0.9, time: 0, slow: 0.2 }, mash: { know: 0.9, time: 0, mash: true, slow: 0.2 }, idle: { know: 1, time: 0, pick: 'none' } };
for (const k in WAYS) { if (ONLY.length && !ONLY.includes(k)) continue; const L = []; let f = 0, lost = 0, b = 0; for (let i = 0; i < N; i++) { const R = play(i * 13 + 5, WAYS[k]); L.push(R.saved); f += R.fooled; lost += R.lost; b += R.bounced; } L.sort((a, b) => a - b); const q = p => L[Math.floor(p * (N - 1))]; console.log(k.padEnd(10), 'fooled', (f / N).toFixed(1), 'lost', (lost / N).toFixed(1), 'bounces', (b / N).toFixed(1), ' 10%', q(0.1), 'half', q(0.5), '90%', q(0.9), ` wins at ${MARKS.join('/')}: ` + MARKS.map(n => Math.round(L.filter(v => v >= n).length / N * 100) + '%').join(' ')); }

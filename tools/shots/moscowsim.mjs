// node moscowsim.mjs [rounds] : many ways to play First Burger in Moscow, no browser. Prints how much food counted.
import * as M from '../../src/minigames/party/moscow-rules.js';
import { rng } from '../../src/fight/paint.js';
const N = +(process.argv[2] || 200), MARKS = (process.argv[3] || '16,18,20,22,24').split(',').map(Number);
function play(seed, boss, o = {}) {
  const R = M.newRun(rng(seed)), r = rng(seed + 9), dt = 1 / 30; let beat = -1, who = '', ix = 0, iy = 0, think = 0, wait = 0, aim = null, calm = 0;
  while (!M.over(R)) {
    let go = false; if (R.beat !== beat) { beat = R.beat; who = boss(R, r); think = R.t + (o.read ?? 0.8); ix = iy = 0; aim = null; }
    if (R.t >= think && R.t >= calm) {
      think = R.t + (o.slow ?? 0.14) + r() * 0.1; let tx, food = false; const at = c => Math.abs(c.x - R.x);
      if (who === 'plan') { if (R.held !== R.plan) { tx = M.FX[R.plan]; food = true; } else { const c = R.who.filter(q => q.wait < 0.5).sort((a, b) => at(a) - at(b))[0]; tx = c ? c.x : R.x; } }
      else { const L = R.who.filter(q => q.wait < 0.4); if (R.held >= 0) aim = L.filter(q => q.want === R.held).sort((a, b) => at(a) - at(b))[0]; if (R.held < 0 || !aim) { const c = L.sort((a, b) => Math.abs(M.FX[a.want] - R.x) + Math.abs(M.FX[a.want] - a.x) - Math.abs(M.FX[b.want] - R.x) - Math.abs(M.FX[b.want] - b.x))[0]; tx = c ? M.FX[c.want] : R.x; food = !!c; } else tx = aim.x; }
      const d = tx - R.x; ix = Math.abs(d) > 20 ? Math.sign(d) : 0; iy = food ? (R.y < 238 ? 1 : 0) : (R.y > 226 ? -1 : 0); if (!ix && !iy && R.t > wait) { go = r() > (o.miss || 0); wait = R.t + 0.25; if (go) { calm = R.t + (o.look || 0) * (0.7 + r() * 0.6); ix = iy = 0; } }
    }
    M.step(R, dt, ix, iy, go);
  }
  return R;
}
const right = R => R.news[R.beat].boss, other = b => b === 'plan' ? 'people' : 'plan', coin = (R, r) => r() < 0.5 ? 'plan' : 'people', knows = p => (R, r) => R.beat === 0 || r() < p ? right(R) : other(right(R)), H = { look: 0.42, miss: 0.2, read: 1.8 };
const WAYS = { fastAll: [right], fast80: [knows(0.8)], fastGuess: [coin], humanAll: [right, H], human80: [knows(0.8), H], human65: [knows(0.65), H], humanGuess: [coin, H], humanWishes: [() => 'people', H], humanPlan: [() => 'plan', H], slow80: [knows(0.8), { look: 0.8, miss: 0.3, read: 2.6 }], slowAll: [right, { look: 0.8, miss: 0.3, read: 2.6 }] };
for (const k in WAYS) { const L = [], S = []; for (let i = 0; i < N; i++) { const R = play(i * 13 + 5, ...WAYS[k]); L.push(M.net(R)); S.push(R.served); if (!i && k === 'humanAll') console.log('one round by beat', R.past.map(p => p.good).join(' ')); } L.sort((a, b) => a - b); const q = p => L[Math.floor(p * (N - 1))]; console.log(k.padEnd(12), 'served', (S.reduce((a, b) => a + b) / N).toFixed(0), ' 10%', q(0.1), ' half', q(0.5), ' 90%', q(0.9), ` wins at ${MARKS.join('/')}: ` + MARKS.map(n => Math.round(L.filter(v => v >= n).length / N * 100) + '%').join(' ')); }

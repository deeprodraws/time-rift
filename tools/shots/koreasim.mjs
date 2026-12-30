// node koreasim.mjs [rounds] : many ways to play Last Truck South, thousands of rounds, no browser. Prints people safe at the end.
import * as K from '../../src/minigames/party/korea-rules.js';
import { rng } from '../../src/fight/paint.js';
const N = +(process.argv[2] || 300);
// a driver: slow eyes (it thinks four times a second), dodges some shells, picks a camp by `choose`
function play(seed, choose, o = {}) {
  const R = K.newRun(rng(seed)), r = rng(seed + 9), dt = 1 / 30; let ix = 0, iy = 0, think = 0, camp = null, wait = 0;
  while (!K.over(R)) {
    let go = false;
    if (R.t >= think) {
      think = R.t + (o.slow || 0.22) + r() * 0.12; ix = iy = 0; const F = K.front(R.t);
      if (!R.load.length) camp = null; if (R.load.length && !camp) camp = choose(R, r);
      if (camp && camp.x < F + 40) camp = choose(R, r);
      const fams = R.groups.filter(g => g.x > F + 70), g = fams.sort((a, b) => Math.abs(a.x - R.x) - Math.abs(b.x - R.x))[0], left = K.TIME - R.t, trip = camp ? Math.abs(camp.x - R.x) / 160 : 0;
      const full = R.load.length >= (o.fill || 5) || (camp && trip > left - 3) || (K.heading(R.t) > 0 && R.x - F < 150 && R.load.length);
      let to = null; if (camp && (full || !g || (Math.abs(g.x - camp.x) > Math.abs(R.x - camp.x) + 260))) to = camp; else if (g) to = g; else if (camp) to = camp;
      let tx = to ? to.x : R.x; if (!to) tx = F + 330; if (R.x - F < 90 && K.heading(R.t) >= 0) tx = R.x + 200;
      const d = tx - R.x; if (Math.abs(d) > 24) ix = Math.sign(d);
      if (to && Math.abs(d) < 48 && R.t > wait) { go = true; wait = R.t + 0.3; if (r() < (o.miss || 0)) go = false; }
      const s = R.shells.find(q => Math.abs(q.x - (R.x + R.vx * q.t)) < 60 && Math.abs(q.y - R.y) < 14), k = R.rocks.find(q => (q.x - R.x) * ix > 0 && Math.abs(q.x - R.x) < 130 && Math.abs(q.y - R.y) < 11);
      const w = s || k; if (w && r() < (o.dodge ?? 0.75)) iy = w.y > 215 ? -1 : 1;
    }
    K.step(R, dt, ix, iy, go);
  }
  return R;
}
const open = R => R.camps.filter(c => c.x > K.front(R.t) + 60), nearest = (R, L) => L.sort((a, b) => Math.abs(a.x - R.x) - Math.abs(b.x - R.x))[0];
const wise = R => nearest(R, open(R).filter(c => !K.doomed(c.x, R.t + 1))) || R.camps[3], random = (R, r) => { const L = open(R); return L[Math.floor(r() * L.length)] || R.camps[3]; }, close = R => nearest(R, open(R)) || R.camps[3];
const WAYS = { knowsAll: [wise], knows80: [(R, r) => r() < 0.8 ? wise(R) : random(R, r)], knows50: [(R, r) => r() < 0.5 ? wise(R) : random(R, r)], guesses: [random], alwaysNearest: [close], alwaysSouth: [R => R.camps[3]], clumsy80: [(R, r) => r() < 0.8 ? wise(R) : random(R, r), { dodge: 0.3, fill: 4 }], human80: [(R, r) => r() < 0.8 ? wise(R) : random(R, r), { slow: 0.42, dodge: 0.45, miss: 0.35 }], humanGuess: [random, { slow: 0.42, dodge: 0.45, miss: 0.35 }], humanSouth: [R => R.camps[3], { slow: 0.42, dodge: 0.45, miss: 0.35 }], smallLoads: [wise, { fill: 2 }] };
for (const k in WAYS) { const L = []; let lost = 0; for (let i = 0; i < N; i++) { const R = play(i * 13 + 5, ...WAYS[k]); L.push(K.net(R)); lost += R.lostOnce; } L.sort((a, b) => a - b); const q = p => L[Math.floor(p * (N - 1))]; console.log(k.padEnd(14), 'mean', (L.reduce((a, b) => a + b) / N).toFixed(1).padStart(5), ' 10%', q(0.1), ' 25%', q(0.25), ' half', q(0.5), ' 90%', q(0.9), ' ran again', (lost / N).toFixed(1), ' wins at 31/34/37/40: ' + [31, 34, 37, 40].map(n => Math.round(L.filter(v => v >= n).length / N * 100) + '%').join(' ')); }
{ const R = K.newRun(rng(1)); while (!K.over(R)) K.step(R, 1 / 30, 0, 0, false); console.log('idle', R.saved); }

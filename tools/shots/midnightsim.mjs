// plays The Midnight Ride hundreds of times without pictures: node tools/shots/midnightsim.mjs [rounds]
import * as F from '../../src/minigames/party/midnight-rules.js';
// [knows the field, dodges in time, jumps in time]
const N = +process.argv[2] || 300, WAYS = { best: [1, 1, 1], good80: [0.8, 0.85, 0.85], kid: [0.7, 0.7, 0.65], knowsbad: [0.85, 0.5, 0.5], guess: [0.5, 0.8, 0.8], all: ['all', 0.85, 0.85], never: ['no', 0.9, 0.9], mash: 'm', idle: 'i' };
for (const [name, K] of Object.entries(WAYS)) { let S = { flags: 0, wrong: 0, hits: 0, caught: 0, missed: 0, t: 0 }, w = [0, 0, 0, 0];
  for (let n = 0; n < N; n++) { const R = F.newRun(); let nxt = 0, mind = new Map(); while (!F.over(R)) { let turn = 0, press = false; if (R.t >= nxt) { nxt = R.t + 0.15; if (K === 'm') { turn = Math.floor(Math.random() * 3) - 1; press = Math.random() < 0.5; } else if (K !== 'i') {
      const f = R.ask; if (f && !f.state && R.x > f.x - 40) { if (!mind.has(f)) mind.set(f, K[0] === 'all' ? true : K[0] === 'no' ? false : f.i < 2 || Math.random() < K[0] ? f.good : !f.good); if (mind.get(f)) press = true; }
      const a = R.things.filter(o => o.x > R.x - 5 && o.x < R.x + 170); if (a.length) { const o = a[0]; if (!mind.has(o)) mind.set(o, Math.random() < K[o.kind === 'wall' ? 2 : 1]); if (mind.get(o)) { if (o.kind === 'wall') { if (o.x - R.x < 75) press = true; } else { const bad = a.filter(q => Math.abs(q.x - o.x) < 40).map(q => q.lane), go = [0, 1, 2].filter(l => !bad.includes(l)).sort((p, q) => Math.abs(p - R.lane) - Math.abs(q - R.lane))[0]; turn = Math.sign(go - R.lane); } } } } } F.step(R, 1 / 60, turn, press); }
    for (const k in S) S[k] += R[k]; [5, 6, 7, 8].forEach((m, i) => { if (R.flags >= m) w[i]++; }); }
  console.log(name.padEnd(9), Object.entries(S).map(([k, v]) => k + ' ' + (v / N).toFixed(1)).join('  '), ' wins at 5/6/7/8:', w.map(v => Math.round(v / N * 100) + '%').join(' ')); }

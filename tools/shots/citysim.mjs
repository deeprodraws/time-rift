// node citysim.mjs [rounds] : plays Save the City without pictures. Which ways of ordering keep Berlin going?
import { City, cargo, lands, burn, foggy, winter, PLANES, FIN, LOAD, MONTH } from '../../src/minigames/party/city-rules.js';
const N = +process.argv[2] || 400, WAYS = {
  'never orders (food)': () => 'food', 'only coal': () => 'coal', 'takes turns': (c, t, s) => (Math.floor(t / 9.2) % 2 ? 'coal' : 'food'), 'at random': (c, t, s) => (Math.random() < 0.02 ? (Math.random() < 0.5 ? 'coal' : 'food') : s.now),
  'whatever is lowest': c => (c.coal < c.food ? 'coal' : 'food'), 'lowest, looks every 12 s': (c, t, s) => (t - (s.at || -99) > 12 ? ((s.at = t), c.coal < c.food ? 'coal' : 'food') : s.now),
  'stocks coal for winter': (c, t) => (t < MONTH * 4 && t > MONTH * 1.5 ? (c.food < 45 ? 'food' : 'coal') : c.coal - (winter(t + 9) ? 14 : 0) < c.food ? 'coal' : 'food'), 'too late': c => (c.coal < 15 ? 'coal' : c.food < 15 ? 'food' : 'food'),
};
for (const [crew, miss, slow] of [['good crew', 0, 5], ['slow crew', 0.12, 9]]) for (const w in WAYS) {
  let ok = 0, low = 0; const outs = {}, when = [];
  for (let i = 0; i < N; i++) {
    const c = new City(LOAD / 3), orders = [], came = [], s = { now: 'food' };
    for (let k = 0; k < PLANES; k++) if (Math.random() > (foggy(k) ? miss * 1.5 : 0)) for (let j = 0; j < 3; j++) if (Math.random() > miss * 0.6) came.push([lands(k) + 5 + slow * (0.5 + Math.random()) + j, k]);
    for (let t = 0; t < FIN && !c.out; t += 0.5) { const real = came.filter(x => x[0] <= t).map(([a, k]) => [a, cargo(k, orders)]); c.to(t, real); const o = WAYS[w](c, t, s); if (o !== s.now) { s.now = o; orders.push([t, o]); } }
    if (c.out) { outs[c.out] = (outs[c.out] || 0) + 1; when.push(c.t); } else { ok++; low += c.low; }
  }
  console.log(crew, '|', w.padEnd(26), `saved ${Math.round(ok / N * 100)}%`, ok ? `lowest ${Math.round(low / ok)}` : '', JSON.stringify(outs), when.length ? `around ${Math.round(when.reduce((a, b) => a + b) / when.length)} s` : '');
}
console.log('planes', PLANES, 'round', FIN);

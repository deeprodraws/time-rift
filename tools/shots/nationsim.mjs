// node nationsim.mjs [rounds] : plays Run the Country thousands of times without pictures and counts how each way of ruling ends.
import { Nation } from '../../src/minigames/party/nation-rules.js';
const N = +process.argv[2] || 3000, SITES = ['school', 'clinic', 'factory', 'farm', 'market', 'statue', 'rivals', 'police', 'barracks'];
const buy = (n, s) => { const o = n.offer(s); if (o.no != null || n.coins < o.cost - (n.put[s] || 0)) return false; for (let k = 0; k < 9; k++) if (n.pay(s) === 'done') return true; return false; };
const want = list => n => { let k = 0; for (const s of list(n)) if (k < 4 && buy(n, s)) k++; };
const WAYS = {
  'does nothing': () => {},
  'spends at random': n => { for (let k = 0; k < 4; k++) buy(n, SITES[Math.floor(Math.random() * SITES.length)]); },
  'random, never police': n => { for (let k = 0; k < 4; k++) buy(n, SITES[Math.floor(Math.random() * 7)]); },
  'only what people ask': want(() => ['school', 'clinic', 'school', 'clinic', 'factory', 'rivals']),
  'factory first': want(n => (n.year < 1960 ? ['factory', 'school', 'clinic', 'factory'] : ['factory', 'school', 'clinic', 'rivals'])),
  'careful planner': want(n => (n.trust < 5 ? ['clinic', 'school', 'rivals', 'factory'] : ['factory', 'clinic', 'school', n.trust < 7 ? 'rivals' : '-'])),
  'more and more cocoa': want(n => (n.year < 1960 ? ['farm', 'farm', 'school'] : ['school', 'clinic', 'rivals'])),
  'statues': want(() => ['statue', 'statue', 'statue', 'school', 'rivals']),
  'bans in 1957': want(n => [n.banned ? '-' : 'police', 'factory', 'school', 'clinic']),
  'bans when it gets hard': want(n => [n.trust < 5 && !n.banned ? 'police' : '-', 'factory', 'school', 'clinic', 'rivals']),
  'bans, then pays soldiers': want(n => [n.trust < 5 && !n.banned ? 'police' : '-', n.army > 1 ? 'barracks' : '-', n.army > 2 ? 'barracks' : '-', 'factory', 'school', 'clinic']),
  'listens a lot': want(n => (n.year < 1959 ? ['factory', 'clinic', 'rivals'] : n.year < 1961 ? ['factory', 'rivals', 'school'] : ['factory', 'rivals', n.coins > 7 ? 'school' : '-'])),
  'keeps a reserve': want(n => { const save = n.year < 1960 ? 0 : 3; return ['factory', 'factory', 'clinic', 'school', 'rivals'].filter((s, i) => i === 0 || n.coins - (n.offer(s).cost || 0) >= save); }),
  'one good statue': want(n => (n.year === 1960 || n.year === 1965 ? ['factory', 'statue', 'rivals', 'school'] : ['factory', 'clinic', 'rivals', 'school'])),
  'bans, frees before a vote': want(n => [n.trust < 4 && !n.banned ? 'police' : '-', 'factory', 'rivals', 'school', 'clinic']),
  'borrows late': want(n => [n.year >= 1963 ? 'market' : '-', 'factory', 'factory', n.year < 1961 ? 'school' : '-', 'clinic', 'rivals']),
  'borrows early': want(() => ['market', 'factory', 'school', 'clinic', 'rivals']),
};
for (const w in WAYS) {
  const c = {}, y = []; let last;
  for (let i = 0; i < N; i++) { const n = new Nation(); while (!n.end) { WAYS[w](n); if (i === 0) y.push(`${n.year % 100}:${n.trust}/${n.army}/${n.coins}`); n.next(); } const k = n.end + (n.end === 'voted' || n.end === 'coup' ? ' ' + n.year : ''); c[k] = (c[k] || 0) + 1; last = n; }
  console.log(w.padEnd(26), Object.entries(c).sort((a, b) => b[1] - a[1]).slice(0, 5).map(([k, v]) => `${k} ${Math.round(v / N * 100)}%`).join(', '), WAYS[w].length && !/random/.test(w) ? '| ' + y.join(' ') : '');
}

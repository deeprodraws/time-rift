// node tools/test_bossteam.mjs : 1 to 4 pretend players through team.js, with a
// pretend database that is slow and a host who leaves. No browser.
import { Team } from '../src/bossfight/team.js'; import { Emitter } from '../src/core/util.js';
import ch1 from '../src/bossfight/bosses/ch1.js'; import ch2 from '../src/bossfight/bosses/ch2.js'; import ch3 from '../src/bossfight/bosses/ch3.js'; import ch4 from '../src/bossfight/bosses/ch4.js'; import ch15 from '../src/bossfight/bosses/ch15.js';
let bad = 0; const ok = (c, m, more = '') => { console.log((c ? 'ok   ' : 'FAIL ') + m + (c ? '' : ' ' + JSON.stringify(more))); if (!c) bad++; };
const nap = ms => new Promise(r => setTimeout(r, ms));
function net(n) {
  const db = { state: null, actions: {} }, kids = [], vals = []; let id = 0, host = 'u1'; const lag = () => 1 + Math.random() * 4;
  const players = Object.fromEntries(Array.from({ length: n }, (_, i) => ['u' + (i + 1), {}]));
  const rooms = Object.keys(players).map(uid => { const r = new Emitter(); r.uid = uid; r.players = players; r.ref = p => p; Object.defineProperty(r, 'isHost', { get: () => host === uid });
    r.fb = { api: {
      set: async (p, v) => { if (host !== uid) throw new Error('denied'); db.state = v; vals.forEach(f => setTimeout(() => f({ exists: () => !!db.state, val: () => db.state }), lag())); },
      push: async (p, v) => { const k = 'k' + String(++id).padStart(5, '0'); db.actions[k] = v; kids.forEach(f => setTimeout(() => { if (k in db.actions) f({ key: k, val: () => v }); }, lag())); },
      remove: async p => { delete db.actions[p.split('/')[1]]; },
      onValue: (p, f) => { vals.push(f); if (db.state) setTimeout(() => f({ exists: () => true, val: () => db.state }), 1); return () => vals.splice(vals.indexOf(f), 1); },
      onChildAdded: (p, f) => { kids.push(f); Object.entries(db.actions).forEach(([k, v]) => setTimeout(() => f({ key: k, val: () => v }), 1)); return () => kids.splice(kids.indexOf(f), 1); } } }; return r; });
  return { rooms, players, leave(uid, blip) { delete players[uid]; db.state = null; db.actions = {}; host = Object.keys(players)[0]; rooms.filter(r => r.uid !== uid || blip).forEach(r => r.emit('newhost')); } };
}
async function run(def, n, acc, leaveAt) {
  const w = net(n), people = w.rooms.map((r, i) => ({ id: r.uid, name: 'P' + (i + 1), cls: 'knight' })), levels = ['easy', 'normal', 'hard', 'normal'];
  const teams = w.rooms.map(r => new Team({ mode: 'firebase', room: r, localPlayerId: r.uid, players: [...people, { id: 'bot1', isBot: true }] }, def));
  const heard = teams.map(() => []); let left = false;
  teams.forEach((t, i) => { t.on('round', x => { heard[i].push(x.round); setTimeout(() => go(t, i), 1); }); });
  const go = (t, i) => { if (t.dead || !t.fight || t.fight.state.over) return; const s = t.fight.state, me = s.players[t.me]; if (!me) return;
    const o = t.fight.open(), part = s.core ? 'core' : i === 0 && s.count <= 1 ? s.glow : (o.find(p => p.id !== s.glow) || o[0]).id;
    const q = t.fight.ask(t.me, part); t.send({ k: 'pick', part }); t.send({ k: 'turn', part, n: q.n, ok: Math.random() < acc }); };
  await nap(5); teams.forEach((t, i) => t.send({ k: 'level', v: levels[i] }));
  let alive = teams, t0 = Date.now();
  while (Date.now() - t0 < 9000) { await nap(4);
    if (leaveAt && !left && teams[0].fight && teams[0].fight.state.round >= leaveAt) { left = true; teams[0].dead = 1; teams[0].destroy(); w.leave('u1'); alive = teams.slice(1); const h = alive[0], now = Date.now; Date.now = () => now() + 7000; h.away.u1 = now(); h.tick(); Date.now = now; }
    const h = alive.find(t => t.host); if (h && h.fight && h.fight.state.over === 'lost') { if (acc < 0.3) break; alive.at(-1).send({ k: 'again' }); }
    if (alive.every(t => t.fight && t.fight.state.over === 'won')) break; }
  await nap(20);
  const out = { over: alive.map(t => t.fight && t.fight.state.over), same: new Set(alive.map(t => JSON.stringify(t.fight.state))).size === 1, rounds: alive[0].fight.state.round, players: Object.keys(alive[0].fight.state.players).length, dup: heard.some(h => { const r = h.filter(Boolean); return new Set(r).size !== r.length; }) };
  alive.forEach(t => t.destroy()); return out;
}
const jobs = [];
for (const d of [ch1, ch2, ch3, ch4, ch15]) for (const n of [2, 3, 4]) { jobs.push([`${d.name}, ${n} players`, run(d, n, 0.85), n]); jobs.push([`${d.name}, ${n} players, host leaves`, run(d, n, 0.9, 4), n - 1]); }
for (const [m, p, n] of jobs) { const r = await p; ok(r.over.every(x => x === 'won') && r.same && r.players === n && !r.dup, `${m}: won together in ${r.rounds} rounds`, r); }
const l = await run(ch3, 3, 0.1); ok(l.over.every(x => x === 'lost') && l.same, 'a team that keeps missing loses together', l);
process.exit(bad ? 1 : 0);

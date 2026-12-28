// node cityfast.mjs [rounds] : the real code of Save the City (city.js) without a browser or pictures. One leader who plays in different
// ways, with the game's own helpers, or with 2 to 4 people. Which ways save Berlin? Takes a few seconds.
const any = () => { const f = function () {}; const p = new Proxy(f, { get: (t, k) => (k === Symbol.toPrimitive ? () => 0 : k === 'then' ? undefined : k in t ? t[k] : p), set: (t, k, v) => { t[k] = v; return true; }, apply: () => p, construct: () => p, has: () => false }); return p; };
globalThis.window = globalThis; globalThis.document = any(); globalThis.Phaser = any(); globalThis.localStorage = { getItem: () => null, setItem() {} }; try { globalThis.Audio = any(); globalThis.AudioContext = any(); } catch (e) { /* fine */ }
const { city } = await import('../../src/minigames/party/city.js'); const { lands, burn, FIN, PLANES } = await import('../../src/minigames/party/city-rules.js');
const N = +process.argv[2] || 40, DT = 1 / 20;
const go = (me, x, y) => { const dx = x - me.x, dy = y - me.y; me.ix = dx > 5 ? 1 : dx < -5 ? -1 : 0; me.iy = dy > 4 ? 1 : dy < -4 ? -1 : 0; return Math.abs(dx) <= 6 && Math.abs(dy) <= 6; };
const WANT = { 'follows the hints': (c, t, now, m, P) => P.need || now, idle: (c, t, now) => now, 'only coal': () => 'coal', turns: (c, t) => (Math.floor(t / 9.2) % 2 ? 'coal' : 'food'), 'turns the other way': (c, t) => (Math.floor((t + 2) / 9.2) % 2 ? 'food' : 'coal'), lowest: c => (c.coal < c.food ? 'coal' : 'food'), 'looks now and then': (c, t, now, m) => (t - (m.at || -99) > 14 ? ((m.at = t), (m.w = c.coal < c.food ? 'coal' : 'food')) : m.w), 'too late': (c, t, now) => (c.coal < 25 ? 'coal' : c.food < 25 ? 'food' : now), 'thinks ahead': (c, t, now, m, P) => { const s = { coal: c.coal, food: c.food }; for (let u = t; u < Math.min(FIN, t + 22); u += 0.5) for (const k of ['coal', 'food']) s[k] -= burn(k, u) * 0.5; for (let k = 0; k < PLANES; k++) if (lands(k) > t - 3 && lands(k) < t + 9) s[city.kind(P, k)] += 22; return Math.abs(s.coal - s.food) < 4 ? now : s.coal < s.food ? 'coal' : 'food'; },
  planner: (c, t) => (t < 50 && t > 14 ? (c.food < 42 ? 'food' : 'coal') : c.coal - (t > 48 && t < 94 ? 14 : 0) < c.food ? 'coal' : 'food') };
function round(way, { lamp = true, carry = true, humans = 1 }) {
  const P = { S: any(), t: -0.01, rnd: Math.random, net: null, tween() {}, puff() {}, float() {}, fit() {}, tell() {}, ask() {}, text: () => any(), parts: [], actors: any(), floor: any(), fx: any(), hud: any(), signs: any(), sky: any(), bar: {}, passText: any() };
  P.players = Array.from({ length: Math.max(humans, 1 + city.rivals) }, (_, i) => ({ i, name: 'p' + i, me: i === 0, bot: i >= humans, dir: 0, ix: 0, iy: 0, vx: 0, vy: 0, cool: 0, score: 0, m: {}, next: 0 })); P.me = P.players[0]; city.build(P); if (way === 'idle' || way === 'follows the hints') P.me.say.o.push([0, 'food']);
  while (P.fin == null) {
    P.t += DT; city.step(P, DT); const t = P.t, c = P.city;
    for (const p of P.players) {
      p.ix = p.iy = 0;
      if (p.bot) city.bot(P, p, DT); else {
        const now = city.now(P), want = p.i ? now : WANT[way](c, t, now, p.m, P), hold = city.has(P, p), tap = () => { if (t > p.next) { p.next = t + 0.35; city.act(P, p); } };
        if (hold) { if (go(p, ...(hold.kind === 'coal' ? [340, 152] : [338, 217]))) { p.dir = 0; tap(); } }
        else if (!p.i && lamp && P.fogCall) { go(p, 40, 152); } else if (want !== now) { { if (Math.abs(p.x - 90) > 8 && p.x > 90) go(p, 90, want === 'coal' ? 184 : 215); else go(p, 60, want === 'coal' ? 184 : 215); } }
        else { const q = carry && way !== 'idle' ? P.list.filter(q => q.st === 'ground').sort((a, b) => Math.hypot(a.x - p.x, a.y - p.y) - Math.hypot(b.x - p.x, b.y - p.y)): null, near = q && (q[p.i % 2] || q[0]); if (near) go(p, near.x, near.y); else go(p, 110, 200); }
      }
      city.move(P, p, DT); city.mine(P, p, DT);
    }
    if (process.env.DBG && Math.floor(P.t * 2) !== Math.floor((P.t - DT) * 2)) console.log(P.t.toFixed(1), Math.round(P.city.coal) + '/' + Math.round(P.city.food), city.now(P), P.fogCall ? 'FOG' : '', P.players.map(p => { const h = city.has(P, p); return `${Math.round(p.x)},${Math.round(p.y)}${h ? '#' + h.id : ''}`; }).join(' | '), '|', P.list.filter(c => c.st === 'ground').map(c => `${c.id}@${c.x},${c.y}`).join(' '));
  }
  return P;
}
const show = (name, way, o = {}) => { let ok = 0, low = 0, stars = [0, 0, 0, 0]; const outs = {}, when = []; let crates = 0; for (let i = 0; i < N; i++) { const P = round(way, o); crates += P.players.reduce((a, p) => a + p.pts, 0); if (P.ok) { ok++; low += P.city.low; stars[city.stars(P)]++; } else { outs[P.city.out] = (outs[P.city.out] || 0) + 1; when.push(P.fin); } } console.log(name.padEnd(30), `saved ${String(Math.round(ok / N * 100)).padStart(3)}%`, `crates ${Math.round(crates / N)}`, ok ? `lowest ${Math.round(low / ok)} stars ${stars.slice(1)}` : '', when.length ? JSON.stringify(outs) + ` around ${Math.round(when.reduce((a, b) => a + b) / when.length)} s` : ''); };
const part = process.argv[3]; if (process.env.DBG) { round('planner', {}); process.exit(); } if (part !== 'b') for (const w in WANT) show(w, w); if (part === 'a') process.exit(); show('thinks ahead, never lights lamps', 'thinks ahead', { lamp: false }); show('thinks ahead, never carries', 'thinks ahead', { carry: false }); for (const n of [2, 3, 4]) show(`thinks ahead, ${n} people`, 'thinks ahead', { humans: n });

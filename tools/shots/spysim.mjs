// node spysim.mjs [rounds] : ways to play Find the Spy, on the bare rules. Which ways catch the spies in time?
import { Night, PLACES, clears, SLOT, TELL, LIGHT, NIGHTS, FULL, WRONG } from '../../src/minigames/party/spy-rules.js';
const N = +process.argv[2] || 3000, d = (a, b) => Math.hypot(a.x - b.x, a.y - b.y), R = Math.random;
const POSTS = [...PLACES.map(p => ({ x: p.x, y: p.y + 6 })), { x: 101, y: 182 }, { x: 378, y: 182 }, { x: 186, y: 180 }, { x: 294, y: 180 }];
// where to stand: post(night, slot, suspects)
const count = (q, ppl, s) => ppl.filter((p, i) => s[i] && d(p, q) < LIGHT).length;
const POST = { stands: () => POSTS[1], wanders: () => POSTS[Math.floor(R() * POSTS.length)], 'goes where people are': (p, s) => [...POSTS].sort((a, b) => count(b, p, p.map(() => 1)) - count(a, p, p.map(() => 1)))[0], 'goes where suspects are': (p, s) => [...POSTS].sort((a, b) => count(b, p, s) - count(a, p, s))[0] };
function game(post, brave, eye) {
  let lost = 0, slots = 0, wrong = 0; const seed = Math.floor(R() * 1e6);
  for (let n = 0; n < NIGHTS; n++) {
    const w = new Night(seed, n); let s = w.faces.map(() => true);
    for (let k = 0; k < 40; k++) {
      const t = k * SLOT + TELL, ppl = w.faces.map((_, i) => w.at(i, t)), me = POST[post](ppl, s), at = ppl[w.spy].p; if (at < 0) throw new Error('walks'); slots++; lost++; if (lost >= FULL) return { ok: false, lost, slots, wrong, n };
      const c = clears(ppl, at, [me]); s = s.map((v, i) => v && !c[i]); let pick = -1; if (d(me, ppl[w.spy]) < LIGHT && R() < eye) pick = w.spy; const left = s.flatMap((v, i) => (v ? [i] : [])); if (pick < 0 && left.length <= brave) pick = left[Math.floor(R() * left.length)];
      if (pick >= 0) { if (pick === w.spy) break; wrong++; s[pick] = false; lost += WRONG; if (lost >= FULL) return { ok: false, lost, slots, wrong, n }; }
    }
  } return { ok: true, lost, slots, wrong, n: NIGHTS };
}
for (const post in POST) for (const [brave, eye] of [[1, 0], [1, 0.6], [2, 0.6], [3, 0.6], [8, 0]]) { let ok = 0, l = 0, s = 0, w = 0; for (let i = 0; i < N; i++) { const g = game(post, brave, eye); if (g.ok) { ok++; l += g.lost; s += g.slots; } w += g.wrong; } console.log(post.padEnd(24), `accuses at ${brave}, sees the note ${eye}`.padEnd(34), `wins ${Math.round(ok / N * 100)}%`.padEnd(10), ok ? `secrets lost ${(l / ok).toFixed(1)}  seconds ${Math.round(s / ok * SLOT)}` : '', ` wrong ${(w / N).toFixed(1)}`); }

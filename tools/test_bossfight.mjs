// node tools/test_bossfight.mjs : checks the questions, then plays thousands of
// fights with different habits to see that they are fair.
import { readdirSync } from 'node:fs';
import { Fight } from '../src/bossfight/rules.js';
const only = process.argv[2], defs = [];           // node tools/test_bossfight.mjs ch4 : just that one
for (const f of readdirSync(new URL('../src/bossfight/bosses/', import.meta.url)).filter(f => /^ch\d+\.js$/.test(f) && (!only || f === only + '.js'))) defs.push((await import('../src/bossfight/bosses/' + f)).default);
let bad = 0; const no = m => { bad++; console.log('BAD', m); };
for (const d of defs) {
  const all = [...d.parts.flatMap(p => p.qs), ...d.core.qs]; const seen = new Set(); let longest = 0;
  for (const q of all) {
    if (seen.has(q.q)) no('twice: ' + q.q); seen.add(q.q);
    if (!q.page || !q.why) no('no page or why: ' + q.q);
    if (q.q.length > 66) no(q.q.length + ' long question: ' + q.q);
    if (q.why.length > 66) no(q.why.length + ' long why: ' + q.why);
    for (const set of [q.w, q.h]) { if (new Set([q.a, ...set]).size !== 4) no('options: ' + q.q); for (const o of [q.a, ...set]) if (o.length > 40) no(o.length + ' long option: ' + o); }
    if (q.h.every(o => o.length < q.a.length)) longest++;
  }
  if (all.length !== 28 || [...d.parts, d.core].some(p => p.qs.length !== 7)) no(d.name + ' needs 7 questions for each part and the core');
  for (const line of [d.line, d.rule]) if (line.length > 96) no(line.length + ' long line: ' + line);
  for (const p of d.parts) if (p.topic.length > 22) no('topic too long for its card: ' + p.topic);
  console.log(d.name, all.length, 'questions; right answer is the longest on hard in', longest);
}
const styles = {
  block: f => f.state.glow || f.open()[0].id,
  greedy: f => { const o = f.open().filter(p => p.id !== f.state.glow); return (o.sort((a, b) => a.hp - b.hp)[0] || f.open()[0]).id; },
  smart: f => { const s = f.state, me = s.players.p, g = f.part(s.glow), o = f.open().filter(p => p.id !== s.glow).sort((a, b) => a.hp - b.hp)[0];
    if (!g) return f.open()[0].id; if (!o) return s.glow; if (s.count > 1) return o.id; if (g.hp <= 1 || me.hearts <= f.def.dmg) return s.glow; if (o.hp <= 2) return o.id; return f.def.dmg > 1 || me.hearts <= 2 ? s.glow : o.id; },
  random: f => { const o = f.open(); return o[Math.floor(Math.random() * o.length)].id; }
};
for (const d of defs) for (const level of ['easy', 'normal', 'hard']) for (const [name, pick] of Object.entries(styles)) {
  const out = [];
  for (const acc of [0.95, 0.8, 0.6]) {
    let win = 0, rounds = 0, N = 100;
    for (let k = 0; k < N; k++) {
      const f = new Fight(d, [{ id: 'p', level }]); let r = 0;
      while (!f.state.over && r++ < 150) { const a = f.ask('p', f.state.core ? 'core' : pick(f)); f.resolve([{ pid: 'p', ask: a, correct: Math.random() < (a.scar ? Math.min(1, acc + 0.15) : acc) }]); }
      if (f.state.over === 'won') win++; rounds += r;
    }
    out.push(`${acc * 100}%: win ${Math.round(win / N * 100)} in ${(rounds / N).toFixed(1)}`);
  }
  console.log(d.art.padEnd(8), level.padEnd(7), name.padEnd(7), out.join(' | '));
}
// 1 to 4 friends on Normal, some blocking, some hitting
for (const d of defs) {
  const out = [];
  for (const n of [1, 2, 3, 4]) for (const acc of [0.8, 0.6]) {
    let win = 0, rounds = 0, N = 100;
    for (let k = 0; k < N; k++) {
      const ids = Array.from({ length: n }, (_, i) => 'p' + i), f = new Fight(d, ids.map(id => ({ id, level: 'normal' }))); let r = 0;
      while (!f.state.over && r++ < 150) f.resolve(ids.map((pid, i) => {
        f.state.players.p = f.state.players[pid]; const id = f.state.core ? 'core' : i ? styles.greedy(f) : styles.smart(f); delete f.state.players.p;
        const a = f.ask(pid, id); return { pid, ask: a, correct: Math.random() < (a.scar ? Math.min(1, acc + 0.15) : acc) };
      }));
      if (r >= 150) no(d.name + ' never ended'); if (f.state.over === 'won') win++; rounds += r;
    }
    out.push(`${n}p ${acc * 100}%: ${win} in ${(rounds / N).toFixed(0)}`);
  }
  console.log(d.art.padEnd(8), 'team', out.join(' | '));
}
process.exit(bad ? 1 : 0);

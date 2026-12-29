// Break the Boss: does every line of text fit its box? The game font is 6.4 pixels a letter.
import { readdirSync } from 'fs';
const L = 6.4, bad = []; let n = 0;
const lines = (s, w) => s.split(' ').reduce(([k, at], x) => at && at + 1 + x.length > Math.floor(w / L) ? [k + 1, x.length] : [k, at + (at ? 1 : 0) + x.length], [1, 0])[0];
const fits = (who, what, s, w, max) => { n++; if (lines(s, w) > max || s.split(' ').some(x => x.length * L > w)) bad.push(`${who} ${what} is over ${max} line${max > 1 ? 's' : ''}: "${s}"`); };
for (const f of readdirSync('src/bossfight/bosses').filter(f => /^ch\d+\.js$/.test(f))) {
  const d = (await import('../src/bossfight/bosses/' + f)).default, w = f.replace('.js', '');
  for (const p of d.parts) { fits(w, 'part name', `1  ${p.name}`, 142, 1); fits(w, 'topic', p.topic, 138, 1); fits(w, 'attack', `${p.attack}! Block it, or hit another part.`, 464, 1); }
  for (const b of [...d.parts, d.core]) for (const q of b.qs) for (const o of [q.a, ...q.w, ...q.h]) fits(w, 'choice', o, 206, 2);
}
console.log(bad.join('\n') || `All ${n} lines of text fit.`); process.exit(bad.length ? 1 : 0);

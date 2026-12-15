// Checks the Knowledge Arena's lists and its answer matching.
//   node tools/test_arena.mjs
import { readFileSync } from 'node:fs';
import { makeArchive, judge, norm, RARITIES } from '../src/arena/match.js';

const load = f => JSON.parse(readFileSync(new URL('../data/arena/' + f, import.meta.url), 'utf8'));
const entries = load('entries.json');
const prompts = load('prompts.json');
const archive = makeArchive(entries);
const errors = [];

// Two entries must never answer to the same spelling.
const owner = new Map();
for (const id in entries) {
  for (const name of [entries[id].name, ...entries[id].aliases]) {
    const key = norm(name);
    if (owner.has(key) && owner.get(key) !== id) errors.push(`"${name}" means both ${owner.get(key)} and ${id}`);
    owner.set(key, id);
  }
  if (!Number.isInteger(entries[id].page)) errors.push(id + ' has no textbook page');
}

const seen = new Set();
let spellings = 0;
for (const q of prompts) {
  const ids = RARITIES.flatMap(r => q.answers[r]);
  if (ids.length < 12) errors.push(`${q.id} has only ${ids.length} answers`);
  if (new Set(ids).size !== ids.length) errors.push(q.id + ' lists an answer twice');
  for (const [spelling, id] of Object.entries(q.also || {})) {
    if (judge(archive, q, spelling).id !== id) errors.push(`${q.id}: "${spelling}" should mean ${id}`);
  }
  for (const id of ids) {
    seen.add(id);
    if (!entries[id]) { errors.push(`${q.id} names unknown answer ${id}`); continue; }
    // Every listed spelling has to be accepted as typed.
    for (const name of [entries[id].name, ...entries[id].aliases]) {
      spellings++;
      const r = judge(archive, q, name);
      if (r.status !== 'ok' || r.id !== id) errors.push(`${q.id}: "${name}" gave ${r.status} ${r.id || ''}`);
    }
  }
}
for (const id in entries) if (!seen.has(id)) errors.push(id + ' is in no prompt');

// How typed answers should be treated: [prompt, typed, status, id]
const q = id => prompts.find(p => p.id === id);
const cases = [
  ['ocean-city', 'kilwa', 'ok', 'kilwa'], ['ocean-city', '  KILWA! ', 'ok', 'kilwa'],
  ['ocean-city', 'Calicutt', 'ok', 'calicut'], ['ocean-city', 'Mombassa', 'ok', 'mombasa'],
  ['ocean-city', 'Aden', 'no'], ['ocean-city', 'Kil', 'no'], ['ocean-city', 'London', 'no'], ['ocean-city', '', 'no'],
  ['ocean-city', 'Mali', 'no'], ['african-state', 'Mali', 'ok', 'mali'], ['african-state', 'Bali', 'no'],
  ['russia-ruler', 'ivan the terrible', 'ok', 'ivan-iv'], ['russia-ruler', 'Ivan III', 'ok', 'ivan-iii'],
  ['russia-ruler', 'Ivan II', 'no'], ['russia-ruler', 'Ivan', 'vague'], ['russia-ruler', 'Alexander', 'vague'],
  ['russia-ruler', 'Alexander III', 'no'], ['explorer', 'columbus', 'ok', 'columbus'],
  ['explorer', 'Magellen', 'ok', 'magellan'], ['explorer', 'Dias', 'no'],
  ['revolt', 'revolution', 'vague'], ['religion', 'sikhs', 'ok', 'sikhism'],
  ['colony', 'Australia', 'ok', 'australia'], ['colony', 'Austria', 'no'], ['ww1', 'Austria', 'ok', 'austria-hungary'],
  ['ww1', 'the Ottoman Empire', 'ok', 'ottoman-empire'],
  ['columbian', 'x'.repeat(60), 'no'],
  ['colony', 'Ghana', 'ok', 'gold-coast'], ['african-state', 'Ghana', 'ok', 'ghana'],
  ['reformer', 'Muhammad Ali', 'ok', 'muhammad-ali'], ['columbian', 'slaves', 'no'], ['columbian', 'pigs', 'no']
];
for (const [prompt, typed, status, id] of cases) {
  const r = judge(archive, q(prompt), typed);
  if (r.status !== status || (id && r.id !== id)) errors.push(`${prompt}: "${typed}" gave ${r.status} ${r.id || ''}, wanted ${status} ${id || ''}`);
}
const again = judge(archive, q('ocean-city'), 'Kilwa', new Set(['kilwa']));
if (again.status !== 'used') errors.push('a repeated answer was not caught');

console.log(`${prompts.length} prompts, ${Object.keys(entries).length} answers, ${spellings} spellings, ${cases.length + 1} typing cases`);
if (errors.length) { console.log(errors.join('\n')); process.exit(1); }
console.log('All passed');

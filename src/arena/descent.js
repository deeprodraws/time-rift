// The Descent: the solo game of the Knowledge Arena. Seven questions, 25
// seconds each, one accepted answer per question. A refused answer costs
// nothing but time. The rarer the answer, the further down through history.
//
// Engine-free and clock-free like rules.js: pass in the time in milliseconds.
//
//   const d = startDive(ctx, { chapters, seed, now, avoid });
//   tick(d, now);  answer(d, ctx, text, now);  next(d, now);
//
// d.phase is 'ready' (the question is showing), 'open' (the clock runs),
// 'found' (answered or out of time) or 'over'.

import { judge } from './match.js';
import { poolFor } from './rules.js';

export const DIVE = { questions: 7, ready: 1200, time: 25000, perfect: 700 };

// How rare an answer is, from obvious to the one treasure of the question.
export const TIERS = [
  { id: 'pebble', name: 'Surface Find', points: 10, color: '#b9b4c8', note: 'Almost everyone says that one.' },
  { id: 'clever', name: 'Nice Try', points: 15, color: '#ff9ac0', note: 'It feels rare. Lots of people think so.' },
  { id: 'shard', name: 'Good Dig', points: 30, color: '#9be79b', note: 'A solid answer.' },
  { id: 'rare', name: 'Rare Find', points: 60, color: '#7db8ff', note: 'Not many would say that.' },
  { id: 'relic', name: 'Deep Relic', points: 85, color: '#c98aff', note: 'You had to dig for that one.' },
  { id: 'treasure', name: 'Lost Treasure', points: 100, color: '#ffd75e', note: 'The hidden treasure of this question!' }
];
const tier = id => TIERS.find(t => t.id === id);

// A question lists common, uncommon and deep answers. On top of that it may name
// clever (uncommon, but a popular "rare" pick), relic (the hardest) and treasure.
export function tierOf(q, id) {
  if (q.treasure === id) return tier('treasure');
  if ((q.relic || []).includes(id)) return tier('relic');
  if ((q.clever || []).includes(id)) return tier('clever');
  if (q.answers.common.includes(id)) return tier('pebble');
  if (q.answers.uncommon.includes(id)) return tier('shard');
  return q.answers.deep.includes(id) ? tier('rare') : null;
}

// Each hundred points is one age further down.
export const AGES = [
  { year: 2026, name: 'Today' }, { year: 1900, name: 'The age of steam' }, { year: 1750, name: 'The age of sail' },
  { year: 1450, name: 'The gunpowder empires' }, { year: 1200, name: 'The Mongol age' }, { year: 600, name: 'The age of caravans' },
  { year: -500, name: 'The classical age' }, { year: -10000, name: 'The first farmers' }
];
export function yearAt(points) {
  const p = Math.max(0, Math.min(DIVE.perfect, points)), i = Math.min(AGES.length - 2, Math.floor(p / 100));
  return Math.round(AGES[i].year + (AGES[i + 1].year - AGES[i].year) * (p / 100 - i));
}
export const yearText = y => (y < 0 ? `${(-y).toLocaleString('en-US')} BCE` : `${y}${y < 1000 ? ' CE' : ''}`);
export const ageAt = points => AGES[Math.min(AGES.length - 1, Math.floor(points / 100))];

// The same seven for everyone on the same day.
export function daySeed(date = new Date()) {
  return date.getFullYear() * 10000 + (date.getMonth() + 1) * 100 + date.getDate();
}

export function startDive(ctx, { chapters, seed = 1, now = 0, avoid = [] } = {}) {
  let s = (Math.imul(seed >>> 0 || 1, 2654435761) ^ 0x5bd1e995) >>> 0;
  const random = () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; };
  const pool = poolFor(ctx, chapters).map(id => ({ id, r: random() + (avoid.includes(id) ? 1 : 0) })).sort((a, b) => a.r - b.r);
  if (!pool.length) throw new Error('no questions for those chapters');
  const list = pool.slice(0, DIVE.questions).map(p => p.id);
  list.sort((a, b) => ctx.prompts[a].level - ctx.prompts[b].level);     // easier ones first
  return { list, index: 0, points: 0, finds: [], phase: 'ready', since: now, deadline: now + DIVE.ready + DIVE.time };
}

export function tick(d, now) {
  if (d.phase === 'ready' && now >= d.since + DIVE.ready) d.phase = 'open';
  if (d.phase === 'open' && now >= d.deadline) {
    d.finds.push({ prompt: d.list[d.index], id: null, name: null, tier: null, points: 0 });
    d.phase = 'found';
    d.since = now;
    return 'late';
  }
  return null;
}

// Returns the find, or why it was refused: 'no', 'vague' (be more exact) or null (not now).
export function answer(d, ctx, text, now) {
  tick(d, now);
  if (d.phase !== 'open' && d.phase !== 'ready') return null;
  const id = d.list[d.index], q = ctx.prompts[id], r = judge(ctx.archive, q, text);
  if (r.status !== 'ok') return { refused: r.status };
  const t = tierOf(q, r.id), find = { prompt: id, id: r.id, name: r.name, tier: t.id, points: t.points };
  d.finds.push(find);
  d.points += t.points;
  d.phase = 'found';
  d.since = now;
  return find;
}

export function next(d, now) {
  if (d.phase !== 'found') return;
  d.index++;
  if (d.index >= d.list.length) { d.phase = 'over'; return; }
  d.phase = 'ready';
  d.since = now;
  d.deadline = now + DIVE.ready + DIVE.time;
}

// The textbook chapter an answer belongs to (the treasure's, when there was no answer).
// chapters is data/arena/chapters.json: { question: [its usual chapter, { answer: another one }] }.
export function chapterOf(ctx, chapters, prompt, id) {
  const q = ctx.prompts[prompt], [usual, others] = (chapters && chapters[prompt]) || [q.chapters[0]];
  return (others && others[id || q.treasure]) || usual;
}

// A few good answers nobody gave, rarest first: the treasure, then the relics.
export function missed(ctx, prompt, given, n = 3) {
  const q = ctx.prompts[prompt];
  return [q.treasure, ...(q.relic || []), ...q.answers.deep, ...q.answers.uncommon, ...q.answers.common]
    .filter((id, i, all) => id && id !== given && all.indexOf(id) === i).slice(0, n).map(id => ctx.archive.entries[id].name);
}

// The Descent: rules and question data.  node tools/test_descent.mjs
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { chaptersFor, coveredChapters, startedUnits } from '../src/arena/units.js';
import { shareText } from '../src/arena/share.js';
import { makeContext } from '../src/arena/rules.js';
import { DIVE, TIERS, AGES, tierOf, startDive, tick, answer, next, missed, chapterOf, yearAt, yearText, daySeed } from '../src/arena/descent.js';

const load = f => JSON.parse(readFileSync(new URL('../data/arena/' + f, import.meta.url), 'utf8'));
const ctx = makeContext(load('entries.json'), load('prompts.json')), all = Object.values(ctx.prompts);

for (const q of all) {
  const every = [...q.answers.common, ...q.answers.uncommon, ...q.answers.deep];
  assert.equal(new Set(every).size, every.length, q.id + ': an answer is listed twice');
  for (const id of every) { assert.ok(ctx.archive.entries[id], q.id + ': unknown ' + id); assert.ok(tierOf(q, id)); }
  assert.ok(q.answers.deep.includes(q.treasure), q.id + ': the treasure must be a deep answer');
  assert.ok(q.clever.length && q.clever.every(id => q.answers.uncommon.includes(id)), q.id + ': clever picks come from uncommon');
  assert.ok(q.relic.length && q.relic.every(id => q.answers.deep.includes(id) && id !== q.treasure), q.id + ': relics come from deep');
  for (const t of TIERS) if (t.id !== 'rare') assert.ok(every.some(id => tierOf(q, id).id === t.id), `${q.id}: no ${t.id}`);
}

const name = id => ctx.archive.entries[id].name;
let d = startDive(ctx, { seed: 5, now: 0 });
assert.equal(d.list.length, 7); assert.equal(new Set(d.list).size, 7);
assert.deepEqual(d.list, startDive(ctx, { seed: 5, now: 99 }).list, 'same seed, same seven');
assert.notDeepEqual(startDive(ctx, { seed: daySeed(new Date(2026, 11, 15)) }).list, startDive(ctx, { seed: daySeed(new Date(2026, 11, 16)) }).list);

// a perfect dive, with wrong tries that cost nothing
let now = 0;
for (let i = 0; i < 7; i++) {
  tick(d, now += 1300); assert.equal(d.phase, 'open');
  assert.deepEqual(answer(d, ctx, 'zzzz', now += 100), { refused: 'no' }); assert.equal(d.phase, 'open');
  const f = answer(d, ctx, name(ctx.prompts[d.list[d.index]].treasure), now += 100);
  assert.equal(f.points, 100, d.list[d.index]); assert.equal(answer(d, ctx, 'Goa', now), null, 'one answer only');
  next(d, now += 2000);
}
assert.equal(d.phase, 'over'); assert.equal(d.points, DIVE.perfect);

// running out of time scores nothing and moves on
d = startDive(ctx, { seed: 9, now: 0 }); now = 0;
for (let i = 0; i < 7; i++) { tick(d, now += DIVE.ready); assert.equal(tick(d, now += DIVE.time - 1), null); assert.equal(tick(d, now += 1), 'late'); next(d, now); }
assert.equal(d.phase, 'over'); assert.equal(d.points, 0); assert.equal(d.finds.length, 7);

// questions seen lately wait until the rest are used up
const first = startDive(ctx, { seed: 3 }).list, again = startDive(ctx, { seed: 4, avoid: first }).list;
assert.ok(all.length < 14 || again.every(id => !first.includes(id)));
assert.equal(startDive(ctx, { chapters: [3], seed: 1 }).list.every(id => ctx.prompts[id].chapters.includes(3)), true);

assert.equal(yearAt(0), 2026); assert.equal(yearAt(700), -10000); assert.equal(yearText(yearAt(700)), '10,000 BCE');
for (let p = 1; p <= 700; p++) assert.ok(yearAt(p) <= yearAt(p - 1));
assert.equal(AGES.length, 8); assert.equal(missed(ctx, 'japan', 'deshima').includes('Deshima'), false);
// Today's Dive stays inside what class has covered, whatever the day and chapter
for (let now = 2; now <= 30; now++) for (let day = 1; day <= 31; day++) {
  const l = startDive(ctx, { chapters: coveredChapters(now), seed: daySeed(new Date(2027, 0, day)) }).list;
  assert.equal(l.length, 7, 'chapter ' + now);
  assert.ok(l.every(id => ctx.prompts[id].chapters.some(c => c <= now)));
}
assert.deepEqual(startedUnits(15), [1, 2, 3, 4, 5]); assert.deepEqual(startedUnits(16), [1, 2, 3, 4, 5, 6]);
assert.deepEqual(chaptersFor([5, 6, 7], 16), [13, 14, 15, 16, 19, 20, 21]);

// every answer links to a chapter of the adventure
const homes = load('chapters.json');
for (const q of Object.values(ctx.prompts)) {
  assert.ok(homes[q.id], q.id + ' has no chapters: run check_arena.py with the textbook');
  for (const id of [null, ...Object.values(q.answers).flat()]) assert.ok(chapterOf(ctx, homes, q.id, id) >= 1 && chapterOf(ctx, homes, q.id, id) <= 30, q.id + ' ' + id);
}
assert.equal(chapterOf(ctx, homes, 'ch12-events', 'destruction-of-palmares'), 13);

// the text to share gives no answers away
const shared = shareText({ points: 115, finds: [{ tier: 'treasure' }, { tier: 'clever' }, { tier: null }] }, { title: 'Free Dive', scope: 'Units 1', url: '' });
assert.equal(shared, 'Time Rift: Free Dive\nI sank to 1878 with 115 of 700 points\n🟨🟧⬛\nUnits 1');
console.log(all.length + ' questions. All passed');

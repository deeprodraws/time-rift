// Plays the Knowledge Arena's rules without a screen.
//   node tools/test_rules.mjs
import { readFileSync } from 'node:fs';
import { RULES, makeContext, startMatch, tick, submit, setConnected, resume, view, summary } from '../src/arena/rules.js';

const load = f => JSON.parse(readFileSync(new URL('../data/arena/' + f, import.meta.url), 'utf8'));
const entries = load('entries.json'), prompts = load('prompts.json');
const ctx = makeContext(entries, prompts);

let checks = 0;
const bad = [];
function ok(cond, what) { checks++; if (!cond) bad.push(what); }

const NAMES = ['Ada', 'Kai', 'Zoe', 'Sam'];
// A match with its own clock, standing at the first turn.
function match(mode, players = 2, seed = 7) {
  const g = { now: 1000 };
  g.s = startMatch(ctx, { mode, names: NAMES.slice(0, players), now: g.now, seed });
  g.wait = ms => { g.now += ms; return tick(g.s, ctx, g.now); };
  g.say = (text, seat = g.s.seat, turn = g.s.turn) => submit(g.s, ctx, { seat, turn, text }, g.now);
  g.ready = () => { if (g.s.phase === 'reading') g.wait(g.s.readEnd - g.now); };
  g.answer = r => {                     // an answer not given yet, of one rarity if asked
    const q = ctx.prompts[g.s.prompt], used = g.s.used.map(u => u.id);
    const id = (r ? q.answers[r] : [...q.answers.common, ...q.answers.uncommon, ...q.answers.deep]).find(i => !used.includes(i));
    return ctx.archive.entries[id].name;
  };
  g.right = r => { g.ready(); g.wait(RULES.cooldown); return g.say(g.answer(r)); };
  g.ready();
  return g;
}
const types = events => events.map(e => e.type);
const me = g => g.s.players[g.s.seat];

for (const names of [['Solo'], ['a', 'b', 'c', 'd', 'e']]) {
  let threw = false;
  try { startMatch(ctx, { mode: 'archive', names, now: 0 }); } catch { threw = true; }
  ok(threw, names.length + ' players should be refused');
}

// ---- The Deep Archive
let g = match('archive', 3);
ok(g.s.phase === 'turn' && g.s.deadline - g.now === RULES.turnFirst, 'first turn has 20 seconds');
ok(ctx.prompts[g.s.prompt].level === 1, 'the first question is an easy one');

let first = g.s.seat, turn = g.s.turn;
ok(!types(g.say(g.answer(), (first + 1) % 3)).includes('accept'), 'only the player whose turn it is');
ok(!types(g.say(g.answer(), first, turn - 1)).includes('accept'), 'an old turn is ignored');
let given = g.answer();
ok(types(g.say(given)).includes('accept'), 'a right answer is accepted');
ok(g.s.seat !== first && g.s.turn === turn + 1 && g.s.used.length === 1, 'the turn passes');
ok(types(g.say(given)).includes('used') && me(g).lives === 3, 'a repeat bounces and costs nothing');
ok(types(g.say('zzz')).length === 0, 'typing again too fast is ignored');
g.wait(RULES.cooldown);
let holder = g.s.seat;
let ev = g.say('a rude word');
ok(types(ev).includes('miss') && g.s.players[holder].lives === 2, 'a wrong answer costs a life');
ok(!JSON.stringify(ev).includes('rude') && !JSON.stringify(view(g.s, g.now)).includes('rude'), 'wrong words are never passed on');
ok(g.s.phase === 'reading' && g.s.number === 2 && g.s.used.length === 0, 'a new question after a lost life');
g.ready();
ok(g.s.deadline - g.now === RULES.turnFirst - RULES.turnStep, 'the timer gets shorter');
ok(g.s.seat !== holder, 'the next player starts it');

holder = g.s.seat;
ev = g.wait(RULES.turnFirst);
ok(types(ev).includes('hurt') && g.s.players[holder].lives < 3, 'running out of time costs a life');

// Two laps, then a new question.
g = match('archive', 3);
const q1 = g.s.prompt;
for (let i = 0; i < 6; i++) g.right();
ok(g.s.prompt !== q1 && g.s.number === 2, 'new question after two laps');

// Later questions are narrower.
while (g.s.number < 5) g.right();
ok(ctx.prompts[g.s.prompt].level === 3, 'later questions are the harder level');

// Deep answers win a life back.
g = match('archive', 2);
g.ready(); g.wait(RULES.cooldown); g.say('not a thing');    // player A loses a life
g.ready(); g.right();                                       // B answers
let a = g.s.seat;
ok(g.s.players[a].lives === 2, 'set up: A is on two lives');
let healed = false;
for (let i = 0; i < 8 && !healed; i++) healed = types(g.right(g.s.seat === a ? 'deep' : 'common')).includes('heal');
ok(healed && g.s.players[a].lives === 3, 'two deep answers restore a life');

// Losing every life ends it.
g = match('archive', 2);
for (let i = 0; i < 20 && g.s.phase !== 'over'; i++) { g.ready(); g.wait(RULES.cooldown); g.say('nope'); }
ok(g.s.phase === 'over' && g.s.winner !== null && !g.s.players[g.s.winner].out, 'last one standing wins');
ok(g.s.players.filter(p => !p.out).length === 1, 'only the winner is left');
ok(!types(g.say('Kilwa', g.s.winner)).includes('accept') && g.wait(99999).length === 0, 'nothing happens after the end');

// Away from the keyboard: two silent turns and you are out.
g = match('archive', 2);
let sleeper = g.s.seat;
g.wait(RULES.turnFirst);            // sleeper times out
g.right();                          // the other answers
g.ready(); ok(g.s.seat === sleeper, 'set up: the sleeper is up again');
g.wait(RULES.turnFirst);
ok(g.s.phase === 'over' && g.s.winner !== sleeper, 'two silent turns removes a player');

// ---- Pass the Artifact
g = match('artifact', 4);
ok(g.s.fuseEnd - g.now >= RULES.fuseLow && g.s.fuseEnd - g.now <= RULES.fuseHigh, 'hidden fuse of 10 to 30 seconds');
let seen = view(g.s, g.now);
ok(!('fuseEnd' in seen) && !('fuseLength' in seen) && seen.deadline === null && seen.danger === 0, 'players cannot see the fuse');
ok(view(g.s, g.s.fuseEnd - 100).danger === 3, 'it looks dangerous near the end');

let end = g.s.fuseEnd = g.now + 25000;
holder = g.s.seat;
g.wait(1000);
ok(types(g.say('nope')).includes('miss') && me(g).lives === 3 && g.s.seat === holder, 'a wrong answer only costs time');
g.right();
ok(g.s.seat !== holder && g.s.fuseEnd === end, 'passing keeps the same fuse');
g.wait(g.s.fuseEnd - g.now - 1000);
g.say(g.answer());
ok(g.s.fuseEnd - g.now === RULES.handOver, 'a new holder gets at least 8 seconds');
holder = g.s.seat;
ev = g.wait(RULES.handOver);
ok(types(ev).includes('hurt') && g.s.players[holder].lives === 2, 'the holder loses a life when it bursts');
ok(g.s.phase === 'reading' && g.s.seat === holder, 'and starts the next question');

// Two deep answers win back a life here too.
g = match('artifact', 2);
holder = g.s.seat;
g.wait(g.s.fuseEnd - g.now);
ok(g.s.players[holder].lives === 2, 'set up: the holder is on two lives');
healed = false;
for (let i = 0; i < 6 && !healed; i++) { g.ready(); g.s.fuseEnd = g.now + 60000; healed = types(g.right(g.s.seat === holder ? 'deep' : 'common')).includes('heal'); }
ok(healed && g.s.players[holder].lives === 3, 'two deep answers restore a life in the artifact game');

// Lots of passes never change the question unless it is used up.
g = match('artifact', 2);
const q2 = g.s.prompt;
g.s.fuseEnd = g.now + 60000;
for (let i = 0; i < 10; i++) g.right();
ok(g.s.prompt === q2 && g.s.used.length === 10, 'the question stays until the burst');
while (g.s.prompt === q2) { if (g.s.phase === 'turn') g.s.fuseEnd = g.now + 60000; g.right(); }
ok(g.s.players.every(p => p.lives === 3), 'a used up question costs nobody a life');

// ---- connections and host changes
g = match('archive', 3);
holder = g.s.seat;
setConnected(g.s, ctx, holder, false, g.now);
ok(g.s.seat === holder, 'ten seconds to come back');
g.wait(RULES.skipAway);
ok(g.s.seat !== holder && g.s.players[holder].lives === 3, 'then skipped for free');
for (let i = 0; i < 4; i++) { g.right(); ok(g.s.seat !== holder, 'a player who is gone gets no turns'); }
g.ready(); g.wait(RULES.dropAway);
ok(g.s.players[holder].out, 'removed after a minute');

g = match('archive', 2);
setConnected(g.s, ctx, g.s.seat, false, g.now);
g.wait(5000);
setConnected(g.s, ctx, g.s.seat, true, g.now);
ok(g.s.players.every(p => p.away === null && !p.out) && g.s.phase === 'turn', 'coming back in time changes nothing');

g = match('artifact', 3);
g.right();
const moved = view(g.s, g.now);                 // all a new host is sure to have
resume(moved, 500000);
tick(moved, ctx, 500000 + RULES.reading);
ok(moved.phase === 'turn' && moved.fuseEnd > moved.turnStart && moved.used.length === 1, 'a new host carries on');
ok(moved.turn !== g.s.turn, 'answers meant for the old host are dropped');

// ---- chapters, and the end screen
const only = startMatch(ctx, { mode: 'archive', names: ['a', 'b'], chapters: [3], now: 0 });
ok(only.pool.length > 0 && only.pool.every(id => ctx.prompts[id].chapters.includes(3)), 'only the chapters picked');
g = match('archive', 2);
g.right('deep'); g.right('common');
const sum = summary(g.s, ctx);
ok(sum.rarest[0].rarity === 'deep' && sum.missed[0].names.length === 4, 'the end screen has best and missed answers');

// ---- many random games always finish with a winner
for (let seed = 1; seed <= 300; seed++) {
  g = match(seed % 2 ? 'archive' : 'artifact', 2 + (seed % 3), seed);
  let r = seed;
  for (let i = 0; i < 3000 && g.s.phase !== 'over'; i++) {
    r = (r * 48271) % 2147483647;
    g.wait(r % 9000);
    if (g.s.phase !== 'turn') continue;
    if (r % 5 < 2) g.say(g.answer()); else if (r % 5 === 2) g.say('wrong');
    if (r % 97 === 0) setConnected(g.s, ctx, r % g.s.players.length, r % 2 === 0, g.now);
    const p = me(g);
    if (g.s.phase === 'turn' && (p.out || p.lives < 1)) { bad.push('seed ' + seed + ': an eliminated player has the turn'); break; }
  }
  ok(g.s.phase === 'over', 'seed ' + seed + ' finishes');
}

console.log(`${checks} checks`);
if (bad.length) { console.log([...new Set(bad)].join('\n')); process.exit(1); }
console.log('All passed');

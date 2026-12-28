// Plays the Knowledge Arena's rules without a screen.
//   node tools/test_rules.mjs
import { readFileSync } from 'node:fs';
import { RULES, makeContext, startMatch, tick, submit, setConnected, resume, view, summary } from '../src/arena/rules.js';
import { RARITIES } from '../src/arena/match.js';

const load = f => JSON.parse(readFileSync(new URL('../data/arena/' + f, import.meta.url), 'utf8'));
const entries = load('entries.json'), prompts = load('prompts.json');
const ctx = makeContext(entries, prompts);

let checks = 0;
const bad = [];
function ok(cond, what) { checks++; if (!cond) bad.push(what); }

const NAMES = ['Ada', 'Kai', 'Zoe', 'Sam', 'Ben', 'Mia', 'Leo', 'Eva', 'Max', 'Ivy'];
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

for (const names of [['Solo'], Array(11).fill('x')]) {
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
ok(types(g.say(given)).includes('used') && me(g).lives === 2, 'a repeat bounces and costs nothing');
ok(types(g.say('zzz')).length === 0, 'typing again too fast is ignored');
g.wait(RULES.cooldown);
let holder = g.s.seat;
let ev = g.say('a rude word');
ok(types(ev).join() === 'miss' && g.s.players[holder].lives === 2 && g.s.seat === holder && g.s.phase === 'turn', 'a wrong answer may be tried again');
ok(!JSON.stringify(ev).includes('rude') && !JSON.stringify(view(g.s, g.now)).includes('rude'), 'wrong words are never passed on');
ev = g.wait(g.s.deadline - g.now);
ok(types(ev).includes('hurt') && g.s.players[holder].lives === 1, 'running out of time costs a heart');
ok(g.s.phase === 'reading' && g.s.number === 2 && g.s.used.length === 0, 'a new question after a lost life');
g.ready();
ok(g.s.deadline - g.now === RULES.turnFirst - RULES.turnStep, 'the timer gets shorter');
ok(g.s.seat !== holder, 'the next player starts it');

holder = g.s.seat;
ev = g.wait(RULES.turnFirst);
ok(types(ev).includes('hurt') && g.s.players[holder].lives < 2, 'and again for the next player');

// Two laps, then a new question.
g = match('archive', 3);
const q1 = g.s.prompt;
for (let i = 0; i < 6; i++) g.right();
ok(g.s.prompt !== q1 && g.s.number === 2, 'new question after two laps');

// Later questions are narrower.
while (g.s.number < 5) g.right();
ok(ctx.prompts[g.s.prompt].level === 3, 'later questions are the harder level');

// Rare answers fill a meter for an extra heart, up to five.
g = match('archive', 2);
let a = g.s.seat, healed = 0;
for (let i = 0; i < 40 && !healed; i++) { const deep = g.s.seat === a; if (types(g.right(deep ? 'deep' : 'common')).includes('heal')) healed = i; if (deep) g.count = (g.count || 0) + 1; }
ok(g.count === 6 && g.s.players[a].lives === 3 && g.s.players[a].meter === 0, 'six deep answers are an extra heart');
g.s.players.forEach(p => { p.lives = RULES.maxLives; p.meter = RULES.meter; });
g.right();
ok(g.s.players.every(p => p.lives === RULES.maxLives), 'never more than five hearts');

// Ten players: quick turns, once round, then a new question.
g = match('archive', 10);
ok(g.s.deadline - g.now === RULES.crowdFirst, 'a big room has ten seconds');
const big = g.s.prompt, order = [];
for (let i = 0; i < 10; i++) { order.push(g.s.seat); g.right(); }
ok(new Set(order).size === 10 && g.s.prompt !== big, 'everyone answers once, then a new question');
g.ready(); g.s.number = 30; g.right(); g.ready();
ok(g.s.deadline - g.now === RULES.crowdLeast, 'never less than eight seconds');
for (const q of prompts) ok(RARITIES.reduce((n, k) => n + q.answers[k].length, 0) >= RULES.maxPlayers, q.id + ' has an answer for everyone');

// Losing every life ends it.
g = match('archive', 2);
for (let i = 0; i < 20 && g.s.phase !== 'over'; i++) { g.ready(); g.wait(RULES.turnFirst); }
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

// ---- connections and host changes
g = match('archive', 3);
holder = g.s.seat;
setConnected(g.s, ctx, holder, false, g.now);
ok(g.s.seat === holder, 'ten seconds to come back');
g.wait(RULES.skipAway);
ok(g.s.seat !== holder && g.s.players[holder].lives === 2, 'then skipped for free');
for (let i = 0; i < 4; i++) { g.right(); ok(g.s.seat !== holder, 'a player who is gone gets no turns'); }
g.ready(); g.wait(RULES.dropAway);
ok(g.s.players[holder].out, 'removed after a minute');

// someone who left cannot win when the last player still here runs out of lives
g = match('archive', 2);
holder = g.s.seat;
setConnected(g.s, ctx, holder, false, g.now);
g.wait(RULES.skipAway);
g.s.players[1 - holder].lives = 1;
g.ready(); g.wait(RULES.turnFirst);
ok(g.s.phase === 'over' && g.s.winner === 1 - holder && g.s.players[holder].out, 'the one who stayed wins');

g = match('archive', 2);
setConnected(g.s, ctx, g.s.seat, false, g.now);
g.wait(5000);
setConnected(g.s, ctx, g.s.seat, true, g.now);
ok(g.s.players.every(p => p.away === null && !p.out) && g.s.phase === 'turn', 'coming back in time changes nothing');

g = match('archive', 3);
g.right();
const moved = view(g.s, g.now);                 // all a new host is sure to have
resume(moved, 500000);
tick(moved, ctx, 500000 + RULES.reading);
ok(moved.phase === 'turn' && moved.deadline > moved.turnStart && moved.used.length === 1, 'a new host carries on');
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
  g = match('archive', 2 + (seed % 3), seed);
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

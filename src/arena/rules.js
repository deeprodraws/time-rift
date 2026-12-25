// Knowledge Arena: the rules of both games. Engine-free and clock-free: the
// host passes in the time (milliseconds) and what each player typed, and this
// decides everything. Players never send a score or "correct".
//
//   const ctx = makeContext(entries, prompts);          // the two data files
//   const s = startMatch(ctx, { mode: 'archive', names: ['Ada', 'Kai'], now });
//   tick(s, ctx, now);                                  // a few times a second
//   submit(s, ctx, { seat: 0, turn: s.turn, text: 'Kilwa' }, now);
//   publish(view(s, now));                              // what everyone may see
//
// mode 'archive'  The Deep Archive: answer before your timer runs out
//
// s.phase is 'reading' (new question on screen), 'turn' or 'over'. The state is
// plain JSON, so a new host can carry on from it (see resume). tick and submit
// return a list of events for sounds and pictures. A refused answer's words are
// never stored or passed on, so nobody else can see what was typed.

import { makeArchive, judge, RARITIES, MAX_LENGTH } from './match.js';

export const MAX_TYPED = MAX_LENGTH;

export const RULES = {
  minPlayers: 2, maxPlayers: 10, lives: 2, maxLives: 5,
  reading: 3000, cooldown: 500,
  turnFirst: 20000, turnStep: 2000, turnLeast: 12000,
  laps: 2,                                              // then a new question
  crowd: 5,                                             // from this many players on, the quicker rules:
  crowdFirst: 10000, crowdStep: 500, crowdLeast: 8000, crowdLaps: 1,
  points: { common: 20, uncommon: 60, deep: 100 },      // rarer answers fill the heart meter faster
  meter: 600,                                           // a full meter is an extra heart
  idleOut: 2,                                           // silent turns before removal
  skipAway: 10000, dropAway: 60000                      // lost connection
};

export function makeContext(entries, prompts) {
  return { archive: makeArchive(entries), prompts: Object.fromEntries(prompts.map(q => [q.id, q])) };
}

// Only questions about chapters the host picked. No list means all of them.
export function poolFor(ctx, chapters) {
  return Object.values(ctx.prompts).filter(q => !chapters || q.chapters.some(c => chapters.includes(c))).map(q => q.id);
}

export function startMatch(ctx, { mode, names, chapters, now, seed = 1 }) {
  if (mode !== 'archive') throw new Error('unknown mode ' + mode);
  if (names.length < RULES.minPlayers || names.length > RULES.maxPlayers) throw new Error('2 to 10 players');
  const pool = poolFor(ctx, chapters);
  if (!pool.length) throw new Error('no questions for those chapters');
  const s = {
    mode, pool, asked: [], number: 0, seed: seed >>> 0 || 1,
    players: names.map((name, seat) => ({ seat, name, lives: RULES.lives, out: false, idle: 0, meter: 0, away: null, lastTry: -RULES.cooldown })),
    seat: 0, turn: 0, phase: 'reading', prompt: null, used: [], log: [], winner: null,
    readEnd: 0, turnStart: 0, deadline: null
  };
  s.seat = Math.floor(random(s) * names.length);
  nextPrompt(s, ctx, now, []);
  return s;
}

export function tick(s, ctx, now) {
  const events = [];
  if (s.phase === 'over') return events;
  for (const p of s.players) {
    if (!p.out && p.away !== null && now - p.away >= RULES.dropAway) remove(s, ctx, p, now, events);
  }
  if (s.phase === 'reading' && now >= s.readEnd) beginTurn(s, s.readEnd, events);
  if (s.phase !== 'turn') return events;

  const p = s.players[s.seat];
  const late = now >= s.deadline;
  if (p.away !== null && (late || now - Math.max(s.turnStart, p.away) >= RULES.skipAway)) {
    // Lost connection: the turn moves on and costs nothing.
    events.push({ type: 'skip', seat: p.seat });
    s.seat = nextSeat(s, p.seat, now);
    beginTurn(s, now, events);
  } else if (late) {
    p.idle++;
    loseLife(s, ctx, p, now, events, 'timeout');
  }
  return events;
}

export function submit(s, ctx, { seat, turn, text }, now) {
  const events = tick(s, ctx, now);
  const p = s.players[seat];
  // Not your turn, an old turn, or typing too fast: ignored.
  if (s.phase !== 'turn' || !p || seat !== s.seat || turn !== s.turn || p.out) return events;
  if (now - p.lastTry < RULES.cooldown) return events;
  p.lastTry = now;
  p.idle = 0;

  const r = judge(ctx.archive, ctx.prompts[s.prompt], text, new Set(s.used.map(u => u.id)));
  if (r.status === 'used' || r.status === 'vague') {      // try again, free
    events.push({ type: r.status, seat });
  } else if (r.status === 'no') {                         // the clock is the only danger
    events.push({ type: 'miss', seat });
  } else {
    accept(s, ctx, p, r, now, events);
  }
  return events;
}

export function setConnected(s, ctx, seat, connected, now) {
  const p = s.players[seat];
  if (!p || p.out) return [];
  p.away = connected ? null : p.away ?? now;
  return tick(s, ctx, now);
}

// A new host takes over: the turn in progress starts again.
export function resume(s, now) {
  if (s.phase === 'over') return s;
  for (const p of s.players) if (p.away !== null) p.away = now;
  s.phase = 'reading';
  s.readEnd = now + RULES.reading;
  return s;
}

// What players are sent.
export function view(s, now) {
  return JSON.parse(JSON.stringify(s));
}

// For the end screen: the best answers given, and some nobody thought of.
export function summary(s, ctx) {
  const rank = a => RARITIES.indexOf(a.rarity);
  const rarest = [...s.log].sort((a, b) => rank(b) - rank(a)).slice(0, 5);
  const given = new Set(s.log.map(a => a.prompt + ' ' + a.id));
  const missed = [...new Set(s.asked)].map(id => {
    const q = ctx.prompts[id];
    const names = RARITIES.flatMap(r => q.answers[r]).filter(a => !given.has(id + ' ' + a)).slice(0, 4).map(a => ctx.archive.entries[a].name);
    return { prompt: id, text: q.text, names };
  });
  return { winner: s.winner, rarest, missed };
}

// ---------------------------------------------------------------- inside

function random(s) {
  s.seed = (Math.imul(s.seed, 1664525) + 1013904223) >>> 0;
  return s.seed / 4294967296;
}

const alive = s => s.players.filter(p => !p.out);

function nextSeat(s, from, now) {
  const n = s.players.length;
  const order = Array.from({ length: n }, (_, i) => s.players[(from + 1 + i) % n]).filter(p => !p.out);
  const here = order.find(p => p.away === null || now - p.away < RULES.skipAway);
  return (here || order[0] || s.players[from]).seat;
}


// Easier questions first. A question only comes back once all have been asked.
function nextPrompt(s, ctx, now, events) {
  s.number++;
  let fresh = s.pool.filter(id => !s.asked.includes(id));
  if (!fresh.length) fresh = s.pool.filter(id => id !== s.prompt);
  if (!fresh.length) fresh = s.pool;
  const want = Math.min(3, 1 + Math.floor((s.number - 1) / 2));
  const gap = id => Math.abs(ctx.prompts[id].level - want);
  const best = Math.min(...fresh.map(gap));
  const choice = fresh.filter(id => gap(id) === best);
  s.prompt = choice[Math.floor(random(s) * choice.length)];
  s.asked.push(s.prompt);
  s.used = [];
  s.phase = 'reading';
  s.readEnd = now + RULES.reading;
  s.deadline = null;
  events.push({ type: 'prompt', prompt: s.prompt, number: s.number });
}

// Set by how many started, so the pace never slows down as players fall.
const crowded = s => s.players.length >= RULES.crowd;
function turnTime(s) {
  const [first, step, least] = crowded(s) ? [RULES.crowdFirst, RULES.crowdStep, RULES.crowdLeast] : [RULES.turnFirst, RULES.turnStep, RULES.turnLeast];
  return Math.max(least, first - step * (s.number - 1));
}

function beginTurn(s, now, events) {
  s.phase = 'turn';
  s.turn++;
  s.turnStart = now;
  s.deadline = now + turnTime(s);
  events.push({ type: 'turn', seat: s.seat, turn: s.turn });
}

function accept(s, ctx, p, r, now, events) {
  const answer = { id: r.id, name: r.name, rarity: r.rarity, seat: p.seat };
  s.used.push(answer);
  s.log.push({ ...answer, prompt: s.prompt });
  events.push({ type: 'accept', ...answer });
  p.meter = Math.min(RULES.meter, p.meter + RULES.points[r.rarity]);
  if (p.meter === RULES.meter && p.lives < RULES.maxLives) {
    p.lives++;
    p.meter = 0;
    events.push({ type: 'heal', seat: p.seat, lives: p.lives });
  }
  s.seat = nextSeat(s, p.seat, now);
  const q = ctx.prompts[s.prompt];
  const spent = s.used.length >= RARITIES.reduce((n, k) => n + q.answers[k].length, 0);
  const lapped = s.used.length >= (crowded(s) ? RULES.crowdLaps : RULES.laps) * alive(s).length;
  if (spent || lapped) nextPrompt(s, ctx, now, events);
  else beginTurn(s, now, events);
}

function loseLife(s, ctx, p, now, events, why) {
  p.lives--;
  events.push({ type: 'hurt', seat: p.seat, why, lives: p.lives });
  if (p.lives <= 0 || p.idle >= RULES.idleOut) return remove(s, ctx, p, now, events);
  s.seat = nextSeat(s, p.seat, now);
  nextPrompt(s, ctx, now, events);
}

function remove(s, ctx, p, now, events) {
  // Nobody wins by having left: the last one still here beats those who are gone.
  const others = alive(s).filter(o => o !== p);
  if (p.away === null && others.length && others.every(o => o.away !== null && now - o.away >= RULES.skipAway)) {
    p.lives = 1;
    others.forEach(o => { o.out = true; o.lives = 0; events.push({ type: 'out', seat: o.seat }); });
    s.phase = 'over';
    s.winner = p.seat;
    s.deadline = null;
    events.push({ type: 'over', winner: p.seat });
    return;
  }
  const theirs = s.seat === p.seat;
  p.out = true;
  p.lives = 0;
  events.push({ type: 'out', seat: p.seat });
  const left = alive(s);
  if (left.length <= 1) {
    s.phase = 'over';
    s.winner = left.length ? left[0].seat : null;
    s.deadline = null;
    events.push({ type: 'over', winner: s.winner });
  } else if (theirs) {
    s.seat = nextSeat(s, p.seat, now);
    nextPrompt(s, ctx, now, events);
  }
}

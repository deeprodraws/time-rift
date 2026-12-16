// "Make the Case": every rule of a courtroom round, with no drawing in it, so a
// room host can run the same rules and send the result to everyone.
//
// The other side makes claims. You answer each one with the evidence card that
// answers it, or press Object when the claim is false. Every card is a true fact
// from the chapter, so only knowing which fact answers which claim wins.
// The Scale runs from -100 (they hold the room) to +100 (you do).

export const RULES = {
  tableSize: 5,
  startScale: 0,
  // how far the Scale moves, before the streak multiplier
  right: 8,
  objection: 11,
  irrelevant: -7,
  overruled: -10,
  wrongObject: -7,     // played a card on a false claim, the claim stands for now
  timeout: -9,
  closingBoth: 20,
  closingOne: 8,
  closingNone: -12,
  maxStreak: 3,
  // seconds each claim stays open, by how many are open at once
  clock: { 1: 15, 2: 20, 3: 24 },
  // how many claims a round has, by players
  claimsFor: n => (n <= 1 ? 7 : 8),
  openFor: n => (n <= 1 ? 1 : n === 2 ? 2 : 3)
};

// A small seeded random, so the host and a replay deal the same cards.
function rng(seed) {
  let n = seed >>> 0 || 1;
  return () => (n = (Math.imul(n, 1664525) + 1013904223) >>> 0) / 4294967296;
}
function shuffled(list, r) {
  const a = list.slice();
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}
const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));

// Start a round. caseData is one data/courtroom/chNN.json. players is 1 to 4.
export function startCase(caseData, players = 1, seed = Date.now()) {
  const r = rng(seed);
  const pool = caseData.claims.filter(c => players > 1 || !c.coop);
  const wanted = Math.min(pool.length, RULES.claimsFor(players));
  // the first claim is always one you answer with a card, so the round opens gently
  const cardClaims = shuffled(pool.filter(c => !c.false), r);
  const falseClaims = shuffled(pool.filter(c => c.false), r);
  const nFalse = Math.min(falseClaims.length, players > 1 ? 3 : 2);
  const rest = shuffled(cardClaims.slice(1, wanted - nFalse).concat(falseClaims.slice(0, nFalse)), r);
  const queue = [cardClaims[0]].concat(rest).map(c => c.id);
  const st = {
    seed: seed >>> 0, rolls: 0,
    players,
    phase: 'claims',        // claims, closing, verdict
    scale: RULES.startScale,
    streak: 0, best: 0,
    queue,                  // claim ids still to come
    open: [],               // { id, left, max }
    table: [],              // card ids on the table
    used: [],               // card ids already played and taken away
    done: 0, total: queue.length,
    right: 0, wrong: 0,
    closingPick: null,
    events: [],             // what just happened, for the screen to show
    n: 0                    // counts every event, so screens never show one twice
  };
  fillOpen(st, caseData);
  fillTable(st, caseData);
  return st;
}

const claimOf = (cd, id) => cd.claims.find(c => c.id === id);
function roll(st) { const r = rng(st.seed + 977 * ++st.rolls); return r(); }

function say(st, ev) { ev.n = ++st.n; st.events.push(ev); if (st.events.length > 12) st.events.shift(); }

function fillOpen(st, cd) {
  const slots = RULES.openFor(st.players);
  while (st.open.length < slots && st.queue.length) {
    const id = st.queue.shift();
    const max = RULES.clock[slots];
    st.open.push({ id, left: max, max });
    say(st, { type: 'claim', claim: id });
  }
}

// Five cards on the table. Every open claim's answer is always among them, the
// rest are true facts that answer nothing open right now.
function fillTable(st, cd) {
  const need = st.open.map(o => claimOf(cd, o.id).answer).filter(Boolean);
  for (const a of need) {
    if (st.table.includes(a)) continue;
    if (st.table.length >= RULES.tableSize) {
      // swap out a card that answers nothing open
      const i = st.table.findIndex(c => !need.includes(c));
      if (i >= 0) st.table.splice(i, 1);
    }
    st.table.splice(Math.floor(roll(st) * (st.table.length + 1)), 0, a);
  }
  const spare = cd.cards.map(c => c.id).filter(id => !st.table.includes(id) && !st.used.includes(id));
  const order = spare.sort((a, b) => ((a.charCodeAt(0) * 31 + st.rolls) % 7) - ((b.charCodeAt(0) * 31 + st.rolls) % 7));
  while (st.table.length < RULES.tableSize && order.length) {
    const k = Math.floor(roll(st) * order.length);
    st.table.splice(Math.floor(roll(st) * (st.table.length + 1)), 0, order.splice(k, 1)[0]);
  }
}

const mult = st => 1 + Math.min(st.streak, RULES.maxStreak - 1);

function swing(st, amount) {
  st.scale = clamp(Math.round(st.scale + amount), -100, 100);
}

function closeClaim(st, cd, id) {
  st.open = st.open.filter(o => o.id !== id);
  st.done++;
  fillOpen(st, cd);
  fillTable(st, cd);
  if (!st.open.length && !st.queue.length) {
    st.phase = 'closing';
    say(st, { type: 'closing' });
  }
}

// Someone played a card on an open claim. who: a seat number for co-op marks.
export function playCard(st, cd, cardId, claimId, who = 0) {
  if (st.phase !== 'claims') return false;
  const open = st.open.find(o => o.id === claimId);
  if (!open || !st.table.includes(cardId)) return false;
  const claim = claimOf(cd, claimId);
  if (claim.false) {
    swing(st, RULES.wrongObject);
    st.streak = 0; st.wrong++;
    open.left = Math.max(2, open.left - 3);
    say(st, { type: 'notanswer', claim: claimId, card: cardId, who });
    return true;
  }
  if (claim.answer === cardId) {
    const m = mult(st);
    swing(st, RULES.right * m);
    st.streak++; st.best = Math.max(st.best, st.streak); st.right++;
    st.table = st.table.filter(c => c !== cardId);
    st.used.push(cardId);
    say(st, { type: 'right', claim: claimId, card: cardId, mult: m, who });
    closeClaim(st, cd, claimId);
  } else {
    swing(st, RULES.irrelevant);
    st.streak = 0; st.wrong++;
    say(st, { type: 'irrelevant', claim: claimId, card: cardId, who });
  }
  return true;
}

// Someone pressed Object on an open claim.
export function object(st, cd, claimId, who = 0) {
  if (st.phase !== 'claims') return false;
  const open = st.open.find(o => o.id === claimId);
  if (!open) return false;
  const claim = claimOf(cd, claimId);
  if (claim.false) {
    const m = mult(st);
    swing(st, RULES.objection * m);
    st.streak++; st.best = Math.max(st.best, st.streak); st.right++;
    say(st, { type: 'sustained', claim: claimId, mult: m, who });
    closeClaim(st, cd, claimId);
  } else {
    swing(st, RULES.overruled);
    st.streak = 0; st.wrong++;
    say(st, { type: 'overruled', claim: claimId, who });
  }
  return true;
}

// Time passes. dt in seconds. Claims nobody answered stand, and tip the Scale.
export function tick(st, cd, dt) {
  if (st.phase !== 'claims') return;
  for (const o of st.open.slice()) {
    o.left -= dt;
    if (o.left <= 0) {
      swing(st, RULES.timeout);
      st.streak = 0; st.wrong++;
      say(st, { type: 'timeout', claim: o.id });
      closeClaim(st, cd, o.id);
    }
  }
}

// The closing argument: two line ids.
export function closing(st, cd, picks) {
  if (st.phase !== 'closing' || !Array.isArray(picks) || picks.length !== 2) return false;
  const good = picks.filter(id => (cd.closing.lines.find(l => l.id === id) || {}).good).length;
  swing(st, good === 2 ? RULES.closingBoth : good === 1 ? RULES.closingOne : RULES.closingNone);
  st.closingPick = picks.slice();
  st.phase = 'verdict';
  say(st, { type: 'verdict', good, won: st.scale > 0 });
  return true;
}

export const won = st => st.scale > 0;

// Break the Boss: the rules every chapter shares, for 1 to 4 players. No
// drawing, no timers, plain data in `state`, so a room's host can run it.
//
// A round: the boss shows its next move (state.glow), each player picks a part
// and answers, resolve() works out what happened and returns a list of events.
//   Hitting the glowing part blocks the boss's move, for 1 crack.
//   Hitting any other part makes 2 cracks, but the move goes through.
//   A missed question comes back as a scar on its part, worth 1 extra crack.
//   Breaking a part gives back a heart. All three broken: the core opens.
//
// What a boss may do differently is set on its parts:
//   sleeps: 1   the part joins the fight once that many others are broken
//   sails: 2    it only attacks that many times, and each time costs it a crack
//   guard: 'x'  hits on it make 1 crack less (never under 1) while part x stands
//   mends: 'x'  when its attack lands, part x grows back a quarter ('all': every other part does)
//   fever: 1    its attack cannot be blocked, so hits on it always make 2 cracks
// or on the boss itself:
//   rest: 3     every third round it has no attack
//   order: 1    its parts attack in a fixed order, the order they are listed in
//   flees: 1    the next attack comes from a part nobody hit this round
//   swap: 'x'   part x guards the other two in turn, a different one each round
//   crew: 1    its men guard one part each round, in turn; a broken part wastes their turn
//
// In a team everyone takes a turn at once, each on their own difficulty. The
// boss is tougher. One player's block covers the team, but a wrong answer leaves
// you open. With no hearts you are down: you still answer, and a right answer
// gets you up. The fight is lost only when everyone is down.

export const LEVELS = {
  easy:   { id: 'easy',   name: 'Easy',   desc: '3 choices, 5 hearts, no timer',             choices: 3, hearts: 5, secs: 0, close: 0 },
  normal: { id: 'normal', name: 'Normal', desc: '4 choices, 4 hearts, 40 seconds',           choices: 4, hearts: 4, secs: 40, close: 2 },
  hard:   { id: 'hard',   name: 'Hard',   desc: '4 close choices, 3 hearts, 25 seconds',     choices: 4, hearts: 3, secs: 25, close: 3 }
};
export const PIPS = 4, SCAR_WAIT = 2;
export const teamHp = n => 4 * n;           // cracks a part (or the core) takes

export class Fight {
  // A copy to look at, for the players who are not the host.
  static from(def, state) { return Object.assign(Object.create(Fight.prototype), { def, state, decks: {}, rnd: Math.random }); }

  constructor(def, players, rnd = Math.random) {
    this.def = def;
    this.rnd = rnd;
    const hp = teamHp(players.length);
    const s = this.state = {
      round: 0, glow: null, count: 0, over: null, core: null, hp,
      parts: def.parts.map(p => ({ id: p.id, hp, idle: 0, broken: false, asleep: !!p.sleeps, left: p.sails || null })),
      players: {}
    };
    players.forEach(p => {
      const L = LEVELS[p.level];
      s.players[p.id] = { id: p.id, level: p.level, hearts: L.hearts, max: L.hearts, right: 0, total: 0, missed: [], scars: [], lost: 0 };
    });
    this.decks = {};
    this.nextRound();
  }

  // Someone left: the boss shrinks to fit who is still here.
  drop(pid) {
    const s = this.state;
    if (!s.players[pid]) return;
    delete s.players[pid];
    const was = s.hp, now = teamHp(Math.max(1, Object.keys(s.players).length)), fit = x => Math.ceil(x.hp / was * now);
    s.hp = now;
    s.parts.forEach(p => { p.hp = fit(p); });
    if (s.core) s.core.hp = fit(s.core);
  }
  shuffle(a) { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(this.rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
  open() { return this.state.parts.filter(p => !p.broken && !p.asleep); }
  broken() { return this.state.parts.filter(p => p.broken).length; }
  part(id) { return this.state.parts.find(p => p.id === id); }

  // The boss shows its next move. `count` is how many rounds until it lands.
  nextRound() {
    const s = this.state, d = this.def;
    s.round++;
    s.rest = false;
    if (s.core) { s.glow = 'core'; s.count = 1; return; }
    const open = this.open();
    if (d.every > 1 && s.count > 1 && open.some(p => p.id === s.glow)) { s.count--; return; }   // still loading
    if (d.rest && s.round % d.rest === 0) { s.rest = true; s.glow = null; s.count = 1; return; }
    const able = open.filter(p => p.left !== 0), other = able.filter(p => p.id !== s.glow);
    if (!able.length) { s.glow = null; s.count = 1; return; }          // nothing left to attack with
    if (d.order) {
      const ids = s.parts.map(p => p.id), at = ids.indexOf(s.last);
      s.glow = s.last = able.slice().sort((a, b) => (ids.indexOf(a.id) - at - 1 + ids.length) % ids.length - (ids.indexOf(b.id) - at - 1 + ids.length) % ids.length)[0].id;
    } else {
      const alone = d.flees && s.hit ? able.filter(p => !s.hit.includes(p.id)) : [], from = alone.length ? alone : other.length ? other : able;
      s.glow = from[Math.floor(this.rnd() * from.length)].id;
    }
    s.count = d.every;
  }

  // Who is guarding this part right now, if anyone.
  guardOf(id) {
    const x = this.def.swap;
    if (this.def.crew) return id !== 'core' && this.state.parts[this.state.round % this.state.parts.length].id === id && !this.part(id).broken ? 'crew' : null;
    if (x) return id !== x && id !== 'core' && !this.part(x).broken && this.state.parts.filter(p => p.id !== x)[this.state.round % 2].id === id ? x : null;
    const g = (this.def.parts.find(p => p.id === id) || {}).guard; return g && !this.part(g).broken ? g : null;
  }
  fever(id) { return !!(this.def.parts.find(p => p.id === id) || {}).fever; }
  // How many cracks a right answer makes on this part.
  cracks(id, scar) { return Math.max(1, (id === this.state.glow && !this.fever(id) ? 1 : 2) - (this.guardOf(id) ? 1 : 0)) + (scar ? 1 : 0); }

  scarOn(pid, id) { return this.state.players[pid].scars.find(c => c.part === id && this.state.round - c.round >= SCAR_WAIT); }

  // A question for this player on this part (or 'core').
  ask(pid, id) {
    const p = this.state.players[pid], L = LEVELS[p.level];
    const src = id === 'core' ? this.def.core : this.def.parts.find(x => x.id === id);
    const scar = this.scarOn(pid, id);
    const key = pid + ':' + id;
    let n;
    if (scar) n = scar.n;
    else {
      const waiting = p.scars.filter(c => c.part === id).map(c => c.n);
      const refill = () => this.shuffle(src.qs.map((_, i) => i)).filter(i => !waiting.includes(i));
      if (!this.decks[key] || !this.decks[key].length) this.decks[key] = refill();
      n = this.decks[key].pop();
    }
    const q = src.qs[n];
    // `close` of the wrong answers come from the tricky set, the rest from the easy one
    const near = this.shuffle(q.h).slice(0, L.close);
    const wrong = near.concat(this.shuffle(q.w.filter(o => !near.includes(o)))).slice(0, L.choices - 1);
    const options = this.shuffle([q.a, ...wrong]);
    return { part: id, n, q: q.q, options, answer: options.indexOf(q.a), right: q.a, why: q.why, page: q.page, scar: !!scar };
  }

  // turns: [{ pid, ask, correct }], ask null for someone who never answered.
  // Returns events in the order to show them.
  resolve(turns) {
    const s = this.state, ev = [], hitParts = new Set(), safe = new Set(), wasDown = new Set();
    let blocker = null;
    turns.forEach(t => {
      const p = s.players[t.pid], a = t.ask, down = p.hearts <= 0;
      if (down) wasDown.add(t.pid);
      if (!a) return;
      p.total++;
      if (!t.correct) {
        ev.push({ t: 'miss', pid: t.pid, part: a.part });
        if (!p.missed.some(m => m.q === a.q)) p.missed.push({ q: a.q, a: a.right });
        const old = p.scars.find(c => c.part === a.part && c.n === a.n);
        if (old) old.round = s.round; else p.scars.push({ part: a.part, n: a.n, round: s.round });
        return;
      }
      p.right++;
      safe.add(t.pid);
      p.scars = p.scars.filter(c => !(c.part === a.part && c.n === a.n));
      if (down) { p.hearts = 1; ev.push({ t: 'rise', pid: t.pid, hearts: 1 }); return; }
      if (a.part === s.glow && !blocker && !this.fever(a.part)) blocker = t.pid;
      if (a.part === 'core') {
        const dmg = a.scar ? 2 : 1;
        s.core.hp = Math.max(0, s.core.hp - dmg);
        ev.push({ t: 'hit', pid: t.pid, part: 'core', dmg, scar: a.scar, hp: s.core.hp });
        return;
      }
      hitParts.add(a.part);
      const dmg = this.cracks(a.part, a.scar);
      // A teammate just broke it: the hit carries on to the weakest part left.
      const part = this.part(a.part).broken ? this.open().sort((x, y) => x.hp - y.hp)[0] : this.part(a.part);
      if (!part) return;
      hitParts.add(part.id);
      part.hp = Math.max(0, part.hp - dmg);
      ev.push({ t: 'hit', pid: t.pid, part: part.id, dmg, scar: a.scar, hp: part.hp });
      if (!part.hp) {
        part.broken = true;
        ev.push({ t: 'break', part: part.id });
        const list = Object.values(s.players).filter(q => q.hearts < q.max).map(q => ({ pid: q.id, hearts: ++q.hearts }));
        if (list.length) ev.push({ t: 'heal', list });
        this.def.parts.forEach(d => {
          const q = this.part(d.id);
          if (q.asleep && this.broken() >= d.sleeps) { q.asleep = false; ev.push({ t: 'wake', part: d.id }); }
        });
      }
    });

    if (s.core && !s.core.hp) { s.over = 'won'; ev.push({ t: 'won' }); return ev; }

    // The boss's move lands when the count runs out.
    const gone = !!s.glow && s.glow !== 'core' && this.part(s.glow).broken;
    if (gone || (s.count <= 1 && blocker)) ev.push({ t: 'block', part: s.glow, broke: gone, pid: blocker });
    if (s.glow && !gone && s.count <= 1) {
      const dmg = s.core ? 1 : this.def.dmg, list = [];
      turns.forEach(({ pid }) => {
        const p = s.players[pid];
        if (p.hearts <= 0 || wasDown.has(pid) || (blocker && safe.has(pid))) return;
        p.lost += Math.min(dmg, p.hearts);
        p.hearts = Math.max(0, p.hearts - dmg);
        list.push({ pid, hearts: p.hearts });
      });
      if (list.length) ev.push({ t: 'hurt', part: s.glow, dmg, list });
      const mends = list.length && s.glow !== 'core' && this.def.parts.find(p => p.id === s.glow).mends;
      (mends ? s.parts.filter(p => mends === 'all' ? p.id !== s.glow : p.id === mends) : []).forEach(m => {
        if (m.broken || m.hp >= s.hp) return;
        m.hp = Math.min(s.hp, m.hp + Math.round(s.hp / PIPS));
        ev.push({ t: 'mend', part: m.id, hp: m.hp });
      });
    }
    const mover = s.glow && s.glow !== 'core' ? this.part(s.glow) : null;
    if (mover && mover.left && !gone && s.count <= 1) {
      mover.left--;
      mover.hp = Math.max(1, mover.hp - Math.round(s.hp / PIPS));
      ev.push({ t: 'storm', part: mover.id, hp: mover.hp, left: mover.left });
    }
    if (gone || s.count <= 1) s.count = 0;

    // Parts left alone grow back (only some bosses).
    if (this.def.mendAfter && !s.core) s.parts.forEach(p => {
      if (p.broken || p.asleep) return;
      if (hitParts.has(p.id) || p.hp === s.hp) { p.idle = 0; return; }
      if (++p.idle >= this.def.mendAfter) { p.idle = 0; p.hp = Math.min(s.hp, p.hp + Math.round(s.hp / PIPS)); ev.push({ t: 'mend', part: p.id, hp: p.hp }); }
    });

    if (Object.values(s.players).every(p => p.hearts <= 0)) { s.over = 'lost'; ev.push({ t: 'lost' }); return ev; }
    s.hit = [...hitParts];
    if (!s.core && !this.open().length) { s.core = { hp: s.hp }; ev.push({ t: 'core' }); }
    this.nextRound();
    return ev;
  }

  // After losing: hearts full again, broken parts stay broken.
  retry() {
    const s = this.state;
    s.over = null;
    Object.values(s.players).forEach(p => { p.hearts = p.max; });
    s.parts.forEach(p => { if (!p.broken) { p.hp = s.hp; p.idle = 0; } });
    if (s.core) s.core.hp = s.hp;
    s.glow = null; s.count = 0;
    this.nextRound();
  }
}

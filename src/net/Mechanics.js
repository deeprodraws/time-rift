// Boss phases with their own rules, plus the History Strike. Engine-free like
// FightState: it runs on the host only and everything it decides goes into
// state.mech / state.rift and out as events, so other players see it too.
//
// Mechanics (one per phase, chosen per boss in src/fight/bosses.js):
//   ward    : one class's right answers hit hard, the rest barely scratch it. The weak class rotates.
//   charge  : a charge is coming. The team needs enough right answers before it lands,
//             or it hits everyone. Stopping it staggers the boss (bonus damage).
//   adds    : helpers stand in front of the boss and soak right answers until beaten,
//             and they hit players while they stand.
//   drain   : a spreading danger grows and hurts everyone. Healer answers push it back.
//   windows : the boss opens up on a rhythm. Big damage while open, little while closed.
//
// History Strike: every so often everyone gets one textbook question with
// three choices. A right answer is a big hit that also counters the phase
// (two steps on a charge, beats a helper, pushes the danger back). Wrong or
// too slow hurts that player and goes on the review list.

const T = {
  wardShift: 9000,
  chargeFirst: 4000, chargeMs: 11000, chargeGap: 9000, chargeNeed: 4, chargeDmg: 12, staggerMs: 5000,
  addsFirst: 2000, addHp: 30, addCount: 3, addGap: 12000, addEvery: 4500, addDmg: 4,
  drainGrow: 6000, drainTick: 3000, drainMax: 6, drainPerStack: 1.2,
  windowClosed: 6500, windowOpen: 4000,
  riftFirst: 14000, riftEvery: 26000, riftMs: 12000, riftDamage: 40, riftWrong: 10, riftSlow: 6
};
export const MECH_TIMES = T;

const MULT = {
  ward: { weak: 1.6, other: 0.35 },
  stagger: 1.6,
  window: { open: 2.2, closed: 0.5 },
  drainPerStack: 0.07
};

function shuffle(a, rnd) { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }

export class Mechanics {
  constructor(fight, def, chapter, now, rnd = Math.random) {
    this.f = fight;
    this.def = def;
    this.chapter = chapter;
    this.rnd = rnd;
    this.riftN = 0;
    this.nextRift = now + T.riftFirst;
    fight.state.rift = null;
    this.start(1, now);
  }

  get st() { return this.f.state; }
  emit(type, data) { this.f.emit('mech', Object.assign({ type }, data || {})); }
  players() { return this.st.order.map(id => this.st.players[id]); }
  alive() { return this.players().filter(p => !p.down); }

  start(phase, now) {
    const ph = this.def.phases[phase - 1] || this.def.phases[this.def.phases.length - 1];
    const m = { phase, kind: ph.mech, name: ph.name, line: ph.line, foe: ph.foe || '', sprite: ph.sprite || '', hazard: ph.hazard || '', color: ph.color || 0 };
    this.st.mech = m;
    this.t = {};
    switch (m.kind) {
      case 'ward': m.weak = this.pickWeak(null); this.t.shift = now + T.wardShift; break;
      case 'charge': m.charge = null; m.staggerUntil = 0; this.t.next = now + T.chargeFirst; break;
      case 'adds': m.adds = []; this.t.spawn = now + T.addsFirst; this.t.attack = now + T.addEvery; break;
      case 'drain': m.stacks = 1; this.t.grow = now + T.drainGrow; this.t.tick = now + T.drainTick; break;
      case 'windows': m.open = false; m.until = now + T.windowClosed; break;
      default:
    }
    this.emit('start', { kind: m.kind });
  }

  classesPresent() {
    const seen = [];
    this.players().forEach(p => { if (!seen.includes(p.cls)) seen.push(p.cls); });
    return seen;
  }

  pickWeak(prev) {
    const cls = this.classesPresent();
    const up = cls.filter(c => this.players().some(p => p.cls === c && !p.down));
    const pool = up.length ? up : cls;
    if (!prev) return pool[Math.floor(this.rnd() * pool.length)];
    const i = pool.indexOf(prev);
    return pool[(i + 1) % pool.length];
  }

  // ---------------------------------------------------------- damage rules

  // How much of a right answer's damage reaches the boss.
  modify(p, amount, now) {
    const m = this.st.mech;
    switch (m.kind) {
      case 'ward': return amount * (p.cls === m.weak ? MULT.ward.weak : MULT.ward.other);
      case 'charge': return amount * (now < m.staggerUntil ? MULT.stagger : 1);
      case 'windows': return amount * (m.open ? MULT.window.open : MULT.window.closed);
      case 'drain': return amount * Math.max(0.5, 1 - m.stacks * MULT.drainPerStack);
      default: return amount;
    }
  }

  // Helpers soak damage first. Returns what is left for the boss.
  absorb(p, amount, now = Date.now()) {
    const m = this.st.mech;
    if (m.kind !== 'adds') return amount;
    const i = m.adds.findIndex(a => a.hp > 0);
    if (i < 0) return amount;
    const a = m.adds[i];
    a.hp = Math.max(0, a.hp - amount);
    this.emit('addHurt', { i, hp: a.hp, by: p ? p.id : null });
    if (a.hp === 0) {
      this.emit('addDown', { i });
      if (m.adds.every(x => x.hp === 0)) { m.adds = []; this.t.spawn = now + T.addGap; this.emit('addsCleared'); }
    }
    return 0;
  }

  onCorrect(p, now, weight = 1) {
    const m = this.st.mech;
    if (m.kind === 'charge' && m.charge) {
      m.charge.got = Math.min(m.charge.need, m.charge.got + weight);
      if (m.charge.got >= m.charge.need) {
        m.charge = null;
        m.staggerUntil = now + T.staggerMs;
        this.t.next = now + T.chargeGap;
        this.emit('chargeBroken', { by: p.id });
      } else this.emit('chargeProgress', { got: m.charge.got, need: m.charge.need });
    }
    if (m.kind === 'drain') {
      const hasHealer = this.players().some(q => q.cls === 'healer');
      const push = p.cls === 'healer' ? 2 : hasHealer ? 0 : 0.5;
      if (push * weight > 0 && m.stacks > 0) {
        m.stacks = Math.max(0, m.stacks - push * weight);
        this.emit('drain', { stacks: m.stacks, pushed: true });
      }
    }
  }

  // ---------------------------------------------------------- clock

  update(now) {
    const m = this.st.mech;
    let changed = false;
    if (m.kind === 'ward' && now >= this.t.shift) {
      m.weak = this.pickWeak(m.weak);
      this.t.shift = now + T.wardShift;
      this.emit('wardShift', { weak: m.weak });
      changed = true;
    }
    if (m.kind === 'charge') {
      if (!m.charge && now >= this.t.next) {
        m.charge = { got: 0, need: T.chargeNeed, startedAt: now, endsAt: now + T.chargeMs };
        this.emit('chargeStart', { need: T.chargeNeed, ms: T.chargeMs });
        changed = true;
      } else if (m.charge && now >= m.charge.endsAt) {
        m.charge = null;
        this.t.next = now + T.chargeGap;
        this.emit('chargeHit', { dmg: T.chargeDmg });
        this.alive().forEach(p => this.f.damagePlayer(p, T.chargeDmg, 'charge'));
        changed = true;
      }
    }
    if (m.kind === 'adds') {
      if (!m.adds.length && now >= this.t.spawn) {
        m.adds = new Array(T.addCount).fill(0).map(() => ({ hp: T.addHp, maxHp: T.addHp }));
        this.t.attack = now + T.addEvery;
        this.emit('addsSpawn', { n: T.addCount });
        changed = true;
      } else if (m.adds.length && now >= this.t.attack) {
        this.t.attack = now + T.addEvery;
        m.adds.forEach((a, i) => {
          if (a.hp <= 0) return;
          const targets = this.alive();
          if (!targets.length) return;
          const p = targets[Math.floor(this.rnd() * targets.length)];
          this.emit('addHit', { i, playerId: p.id });
          this.f.damagePlayer(p, T.addDmg, 'add');
        });
        changed = true;
      }
    }
    if (m.kind === 'drain') {
      if (now >= this.t.grow) {
        this.t.grow = now + T.drainGrow;
        m.stacks = Math.min(T.drainMax, m.stacks + 1);
        this.emit('drain', { stacks: m.stacks, pushed: false });
        changed = true;
      }
      if (now >= this.t.tick) {
        this.t.tick = now + T.drainTick;
        const dmg = Math.round(m.stacks * T.drainPerStack);
        if (dmg > 0) { this.emit('drainTick', { dmg }); this.alive().forEach(p => this.f.damagePlayer(p, dmg, 'hazard')); changed = true; }
      }
    }
    if (m.kind === 'windows' && now >= m.until) {
      m.open = !m.open;
      m.until = now + (m.open ? T.windowOpen : T.windowClosed);
      this.emit('window', { open: m.open });
      changed = true;
    }
    if (this.updateRift(now)) changed = true;
    return changed;
  }

  // ---------------------------------------------------------- History Strike

  makeRift(now) {
    const ch = this.chapter, keys = (this.def.riftKeys || []).map(k => k.toLowerCase());
    const pick = (list, text) => {
      const hits = list.filter(it => keys.some(k => text(it).toLowerCase().includes(k)));
      return hits.length ? hits : list;
    };
    const tryVocab = () => {
      const all = (ch.vocab || []).filter(v => v.term && v.definition);
      if (all.length < 3) return null;
      const pool = pick(all, v => v.term + ' ' + v.definition);
      const it = pool[Math.floor(this.rnd() * pool.length)];
      const others = shuffle(all.filter(v => v.term !== it.term), this.rnd).slice(0, 2);
      const options = shuffle([it.term, ...others.map(o => o.term)], this.rnd);
      return { kind: 'vocab', prompt: 'Which term fits? ' + it.definition, options, answer: options.indexOf(it.term), label: it.term, detail: it.definition };
    };
    const tryCause = () => {
      const all = (ch.causeEffect || []).filter(v => v.cause && v.effect);
      if (all.length < 3) return null;
      const pool = pick(all, v => v.cause + ' ' + v.effect);
      const it = pool[Math.floor(this.rnd() * pool.length)];
      const others = shuffle(all.filter(v => v.effect !== it.effect), this.rnd).slice(0, 2);
      const options = shuffle([it.effect, ...others.map(o => o.effect)], this.rnd);
      return { kind: 'causeEffect', prompt: it.cause + '. What did it lead to?', options, answer: options.indexOf(it.effect), label: it.cause, detail: it.effect };
    };
    const q = (this.riftN % 2 ? tryCause() || tryVocab() : tryVocab() || tryCause());
    if (!q) return null;
    this.riftN++;
    const bots = {};
    this.players().forEach(p => { if (p.isBot) bots[p.id] = now + 2500 + this.rnd() * 5500; });
    return Object.assign(q, { id: this.riftN, endsAt: now + T.riftMs, answered: {}, botAt: bots });
  }

  updateRift(now) {
    const st = this.st;
    if (!st.rift) {
      if (now < this.nextRift) return false;
      st.rift = this.makeRift(now);
      this.nextRift = now + T.riftEvery;
      if (!st.rift) return false;
      const r = st.rift;
      this.f.emit('riftCall', { id: r.id, prompt: r.prompt, options: r.options, ms: T.riftMs });
      return true;
    }
    const r = st.rift;
    let changed = false;
    this.players().forEach(p => {
      if (p.isBot && r.answered[p.id] == null && !p.down && now >= r.botAt[p.id]) {
        const right = this.rnd() < 0.7;
        this.answerRift(p, right ? r.answer : (r.answer + 1) % r.options.length, now);
        changed = true;
      }
    });
    const waiting = this.players().filter(p => !p.down && st.rift && r.answered[p.id] == null);
    if (st.rift && (now >= r.endsAt || !waiting.length)) {
      waiting.forEach(p => this.resolveRift(p, false, now, true));
      st.rift = null;
      this.nextRift = now + T.riftEvery;
      this.f.emit('riftEnd', { id: r.id, answer: r.answer });
      changed = true;
    }
    return changed;
  }

  answerRift(p, pick, now) {
    const r = this.st.rift;
    if (!r || r.answered[p.id] != null || p.down) return;
    this.resolveRift(p, pick === r.answer, now, false);
  }

  resolveRift(p, right, now, slow) {
    const r = this.st.rift;
    r.answered[p.id] = right ? 1 : 0;
    p.total++;
    this.f.emit('riftResult', { playerId: p.id, correct: right, slow, answer: r.answer });
    if (right) {
      p.correct++;
      p.streak++;
      p.bestStreak = Math.max(p.bestStreak, p.streak);
      const m = this.st.mech;
      if (m.kind === 'adds' && m.adds.some(a => a.hp > 0)) {
        const i = m.adds.findIndex(a => a.hp > 0);
        this.absorb(p, m.adds[i].hp, now);
      }
      this.onCorrect(p, now, 2);
      this.f.damageBoss(T.riftDamage, p, false, true);
      this.f.addCombo(10);
    } else {
      p.streak = 0;
      const key = r.kind + ':' + r.label;
      const prev = p.missed[key];
      p.missed[key] = { kind: r.kind, label: r.label, detail: r.detail, count: prev ? prev.count + 1 : 1 };
      this.f.damagePlayer(p, slow ? T.riftSlow : T.riftWrong, 'rift');
      this.f.addCombo(-8);
    }
  }
}

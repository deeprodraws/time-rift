// Who is in a Break the Boss fight, and what everyone has done this round.
//
// Alone or in a room, the scene talks only to this. One player's game (the host;
// alone, that is you) runs the rules in rules.js. The others send short notes to
// rooms/{CODE}/actions and read the whole fight back from rooms/{CODE}/state,
// the two places the old fight already used, so the database rules stay the same.
//
//   team.send({ k: 'level', v })              my difficulty
//   team.send({ k: 'pick', part })            the part I am going for (others see it)
//   team.send({ k: 'turn', part, n, ok })     my answer: question n, right or wrong
//   team.send({ k: 'again' })                 after losing
// Events: 'round' ({ round, ev }) something to show, 'sync' picks or answers came in.
//
// If the host leaves, Room.js hands the room on and the new host carries on from
// the last state it saw; everyone sends their latest note again. A host who only
// lost their connection for a moment comes back as an ordinary player.

import { Emitter } from '../core/util.js';
import { Fight, LEVELS } from './rules.js';

const WAIT = 75000;      // after the first answer, the others get this long
const GRACE = 6000;      // someone missing from the room this long is out

export class Team extends Emitter {
  constructor(cfg, def) {
    super();
    this.def = def;
    this.me = cfg.localPlayerId;
    this.room = cfg.mode === 'firebase' ? cfg.room : null;
    // bots sit out: every answer in this fight is a real player's
    this.people = cfg.players.filter(p => !p.isBot);
    this.host = !this.room || this.room.isHost;
    this.s = { seq: 0, last: null, levels: {}, picks: {}, turns: {}, idle: {}, gone: [], since: 0 };
    this.fight = null;
    this.seen = 0;
    this.away = {};
    this.mine = {};
    this.offs = [];
    if (this.room) this.join();
  }

  get many() { return this.here().length > 1; }
  name(pid) { return (this.people.find(p => p.id === pid) || { name: '?' }).name; }
  here() { return this.people.filter(p => !this.s.gone.includes(p.id)).map(p => p.id); }
  get waiting() { const done = this.fight ? this.s.turns : this.s.levels; return this.here().filter(id => !done[id] && !(this.s.idle[id] >= 2)); }

  // ---------- the room ----------

  join() {
    const { room } = this, { api } = room.fb;
    this.offs.push(api.onValue(room.ref('state'), snap => { if (snap.exists() && !this.host) this.adopt(JSON.parse(snap.val())); }));
    const lead = () => this.offs.push(api.onChildAdded(room.ref('actions'), snap => {
      if (!this.host) return;
      let a = null;
      try { a = JSON.parse(snap.val()); } catch (e) { /* ignore a broken note */ }
      api.remove(room.ref('actions/' + snap.key));
      if (a) this.apply(a);
    }));
    if (this.host) { lead(); this.publish(); }
    let alone = null;
    const moved = () => {
      clearTimeout(alone);
      if (!room.isHost && this.host) { this.host = false; this.back = true; }
      if (room.isHost && !this.host) { this.host = true; if (this.s.since) this.s.since = Date.now(); lead(); this.publish(); Object.values(this.mine).forEach(a => this.apply(a)); }
      else if (!this.host) Object.values(this.mine).forEach(a => this.post(a));
    };
    const shut = () => {           // nobody could take the room over: finish alone
      room.leave();
      this.room = null;
      this.host = true;
      this.here().forEach(id => { if (id !== this.me) this.drop(id); });
      this.check();
    };
    room.snapshot = () => this.pack();
    room.on('newhost', moved);
    const lost = () => { clearTimeout(alone); alone = setTimeout(shut, 12000); };   // it may still come back
    room.on('closed', lost);
    this.offs.push(() => { clearTimeout(alone); room.off('newhost', moved); room.off('closed', lost); room.snapshot = null; });
    const beat = setInterval(() => this.tick(), 1000);   // keeps going in a hidden tab
    this.offs.push(() => clearInterval(beat));
  }

  pack() { return { ...this.s, fight: this.fight && this.fight.state }; }
  publish() {
    if (this.room) this.room.fb.api.set(this.room.ref('state'), JSON.stringify(this.pack())).catch(() => {});
    this.news();
  }
  adopt({ fight, ...s }) {
    if (s.seq < this.s.seq && !this.back) return;
    this.s = s;
    if (fight) { if (this.fight) this.fight.state = fight; else this.fight = Fight.from(this.def, fight); }
    if (this.back) { this.back = false; this.seen = s.seq; this.emit('sync'); if (fight) this.emit('round', { round: 0, ev: [] }); return; }
    this.news();
  }
  news() {
    this.emit('sync');
    if (this.s.last && this.s.seq > this.seen) { this.seen = this.s.seq; this.emit('round', this.s.last); }
  }

  post(a) { this.room.fb.api.push(this.room.ref('actions'), JSON.stringify(a)).catch(() => {}); }
  send(a) {
    a = { ...a, pid: this.me, r: this.fight ? this.fight.state.round : 0 };
    this.mine[a.k] = a;
    this.sentAt = Date.now();
    if (this.host) this.apply(a); else this.post(a);
  }

  // ---------- the host ----------

  apply(a) {
    const { s, fight } = this;
    if (!this.here().includes(a.pid)) return;
    s.idle[a.pid] = 0;
    if (a.k === 'level') {
      if (fight || s.levels[a.pid] || !LEVELS[a.v]) return;
      s.levels[a.pid] = a.v;
    } else if (!fight) return;
    else if (a.k === 'again') { if (fight.state.over === 'lost' && a.r === fight.state.round) { fight.retry(); this.next([{ t: 'again' }]); } return; }
    else if (a.r !== fight.state.round || fight.state.over || s.turns[a.pid]) return;
    else if (a.k === 'pick') s.picks[a.pid] = a.part;
    else if (a.k === 'turn') s.turns[a.pid] = { part: a.part, n: a.n, ok: !!a.ok };
    if (a.k !== 'pick' && !s.since) s.since = Date.now();
    if (!this.check()) this.publish();
  }

  // Everyone has answered: move the fight on.
  check(force) {
    const { s, fight } = this;
    if (!this.host || !this.here().length || (this.waiting.length && !force) || (!force && !Object.keys(this.fight ? this.s.turns : this.s.levels).length)) return false;
    if (!fight) {
      this.fight = new Fight(this.def, this.here().map(id => ({ id, level: s.levels[id] || 'normal' })));
      this.next([{ t: 'start' }]);
      return true;
    }
    if (fight.state.over) return false;
    const round = fight.state.round;
    this.here().forEach(id => { if (!s.turns[id]) s.idle[id] = (s.idle[id] || 0) + 1; });   // twice in a row: stop waiting for them
    const ev = fight.resolve(this.here().map(pid => this.turn(pid, s.turns[pid])));
    this.next(ev, round);
    return true;
  }

  turn(pid, t) {
    if (!t) return { pid, ask: null, correct: false };      // ran out of time
    const src = t.part === 'core' ? this.def.core : this.def.parts.find(p => p.id === t.part), q = src && src.qs[t.n];
    if (!q) return { pid, ask: null, correct: false };
    const scar = this.fight.scarOn(pid, t.part);
    return { pid, correct: t.ok, ask: { part: t.part, n: t.n, q: q.q, right: q.a, scar: !!scar && scar.n === t.n } };
  }

  next(ev, round = 0) {
    Object.assign(this.s, { seq: this.s.seq + 1, last: { round, ev }, picks: {}, turns: {}, since: 0 });
    this.publish();
  }

  win() { if (this.host && this.fight) { this.fight.state.over = 'won'; this.next([{ t: 'won' }]); } }

  drop(pid) {
    if (this.s.gone.includes(pid)) return;
    this.s.gone.push(pid);
    if (this.fight) this.fight.drop(pid);
  }

  tick() {
    const { room, s } = this;
    if (!this.host && room && !room.migrating && Date.now() - this.sentAt > 4000) {   // my note never arrived: send it again
      const a = this.fight ? this.mine.turn : this.mine.level;
      if (a && (!this.fight || a.r === this.fight.state.round) && !(this.fight ? s.turns : s.levels)[this.me]) { this.sentAt = Date.now(); this.post(a); }
    }
    if (!this.host || !room || room.migrating) return;
    const now = Date.now();
    let left = false;
    this.here().forEach(id => {
      if (id === this.me || room.players[id]) { delete this.away[id]; return; }
      if (!this.away[id]) this.away[id] = now;
      else if (now - this.away[id] > GRACE) { this.drop(id); left = true; }
    });
    const late = s.since && now - s.since > WAIT;
    if (left || late) { if (!this.check(late)) this.publish(); }
  }

  destroy() {
    this.offs.forEach(f => f());
    this.offs = [];
    this.removeAllListeners();
  }
}

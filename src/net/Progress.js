// One quest progress for the whole room. Used by WorldPeers.
//
// The group plays the host's game: everyone who joins starts from the host's
// progress, and after that every change (a quest flag, a counter, something
// picked up, a scroll, time shards) is passed to the others.
//
// Changes travel as small text entries in /rooms/{CODE}/actions, which every
// seated player may already add to, so the database rules do not change. The
// boss fight clears that list before it uses it. Each change is found by
// comparing the state with what was last shared, so chapter code that writes
// to the state directly is covered too.
//
//   { u: who, i: id, f: {flag: value or null}, d: {counter: how much more},
//     t: {eid: value}, n: [scrolls], g: {source: shards from it}, c: combo }
//   A full copy (from the host) also has s: copy id, and its first part has
//   first: 1, total: shards, reset: 1 (after "Start over").

import { sfx } from '../core/sfx.js';

const PART_MAX = 650;   // the rules refuse entries of 800 letters or more

// What is in your own arms is yours alone, never the group's.
// (carrying, c18_carryItem, msg_carry, hold_rice, the ch8 relay you are running)
const PERSONAL = /(^|_)carry(ing|Item|Area)?$|^hold_|^relay_on$/;

const copy = s => ({ flags: { ...s.flags }, taken: { ...s.taken }, notes: [...(s.notes || [])], got: { ...(s.got || {}) }, charge: s.charge || 0 });
const newId = () => Math.random().toString(36).slice(2, 10);

// Cut a change into entries small enough for the database.
function parts(head, change) {
  const out = [];
  let part = null, size = 0;
  const put = (section, key, value) => {
    const n = JSON.stringify([key, value]).length + 4;
    if (!part || size + n > PART_MAX) { part = { ...head, i: newId() }; size = JSON.stringify(part).length + 40; out.push(part); }
    if (section === 'n') (part.n || (part.n = [])).push(value);
    else (part[section] || (part[section] = {}))[key] = value;
    size += n;
  };
  for (const s of ['f', 'd', 't', 'g']) for (const k in change[s]) put(s, k, change[s][k]);
  (change.n || []).forEach((text, i) => put('n', i, text));
  if (change.c != null) put('x', 'c', change.c);
  return out;
}

// What is in `now` that was not in `was`. null when nothing changed.
function diff(was, now) {
  const change = { f: {}, d: {}, t: {}, g: {}, n: [] };
  let any = false;
  for (const k in now.flags) {
    if (PERSONAL.test(k)) continue;
    const a = was.flags[k], b = now.flags[k];
    if (a === b) continue;
    any = true;
    if (typeof b === 'number' && (a === undefined || typeof a === 'number')) change.d[k] = b - (a || 0);
    else change.f[k] = b;
  }
  for (const k in was.flags) if (!(k in now.flags) && !PERSONAL.test(k)) { change.f[k] = null; any = true; }
  for (const k in now.taken) if (was.taken[k] !== now.taken[k]) { change.t[k] = now.taken[k]; any = true; }
  for (const k in now.got || {}) if (was.got[k] !== now.got[k]) { change.g[k] = now.got[k]; any = true; }
  for (const text of now.notes || []) if (!was.notes.includes(text)) { change.n.push(text); any = true; }
  if ((now.charge || 0) > was.charge) { change.c = now.charge; any = true; }
  return any ? change : null;
}

export class Progress {
  constructor(scene, room, float) {
    this.float = float;
    this.scene = scene;
    this.room = room;
    this.api = room.fb.api;
    this.queue = [];
    // Kept on the room, so it lasts while the world scene comes and goes.
    const p = this.p = room.progress || (room.progress = { base: null, done: new Set(), loading: null });
    if (room.isHost && (!p.base || room.restarted)) { this.sendAll(!!room.restarted); room.restarted = false; }
    this.off = this.api.onChildAdded(room.ref('actions'), snap => this.queue.push(snap.val()));
  }

  get synced() { return !!this.p.base; }

  push(entry) {
    this.p.done.add(entry.i);
    this.api.push(this.room.ref('actions'), JSON.stringify(entry)).catch(() => {});
  }

  // The host's whole progress, for whoever joins.
  sendAll(reset) {
    const s = this.scene.state;
    this.p.base = copy(s);
    const id = newId(), head = { u: this.room.uid, s: id };
    const f = { ...s.flags };
    for (const k in f) if (PERSONAL.test(k)) delete f[k];
    const list = parts(head, { f, t: s.taken, n: s.notes, g: s.got || {}, c: s.charge || 0 });
    if (!list.length) list.push({ ...head, i: newId() });
    Object.assign(list[0], { first: 1, total: s.shards }, reset ? { reset: 1 } : {});
    list.forEach(e => this.push(e));
  }

  // Send what changed here since last time.
  flush() {
    if (!this.synced || this.room.migrating) return;
    const change = diff(this.p.base, this.scene.state);
    if (!change) return;
    this.p.base = copy(this.scene.state);
    parts({ u: this.room.uid }, change).forEach(e => this.push(e));
  }

  step() {
    this.flush();
    if (!this.queue.length) return;
    const s = this.scene;
    const before = this.doneSteps();
    const open = s.state.shards >= s.need;
    let who = null, shards = 0, reset = false, changed = false;
    for (const text of this.queue.splice(0)) {
      let e;
      try { e = JSON.parse(text); } catch (err) { continue; }
      if (!e || !e.i || this.p.done.has(e.i)) continue;   // a fight action, or our own
      this.p.done.add(e.i);
      if (e.s) {
        // A full copy: taken by someone who has just arrived, or by everyone after "Start over".
        if (e.first && (!this.synced || e.reset)) {
          reset = this.synced;
          this.p.loading = e.s;
          Object.assign(s.state, { flags: {}, taken: {}, notes: [], got: {}, team: {}, shards: e.total || 0, charge: 0 });
          this.p.base = copy(s.state);
        }
        if (e.s !== this.p.loading) continue;
        this.apply(e, false);
      } else {
        if (!this.synced) continue;
        shards += this.apply(e, true);
        who = e.u;
      }
      changed = true;
    }
    if (!changed) return;
    if (reset) s.enterArea(s.world.start);   // everyone begins again at the beginning, with everything back on the map
    this.clearTaken();
    s.refresh();
    s.save();
    this.tell(who, shards, before, open);
  }

  // Put one entry into the state, and into the shared picture so it is not sent back.
  apply(e, live) {
    const s = this.scene.state, base = this.p.base;
    let shards = 0;
    for (const st of [s, base]) {
      for (const k in e.f || {}) {
        if (e.f[k] === null) delete st.flags[k]; else st.flags[k] = e.f[k];
      }
    }
    // Two players picking up the very same thing at once must not count it twice.
    const twice = e.t && Object.keys(e.t).every(k => s.taken[k]);
    for (const k in e.d || {}) {
      if (twice) break;
      for (const st of [s, base]) st.flags[k] = (st.flags[k] || 0) + e.d[k];
    }
    for (const st of [s, base]) Object.assign(st.taken, e.t);
    for (const text of e.n || []) for (const st of [s, base]) if (!st.notes.includes(text)) st.notes.push(text);
    s.got = s.got || {};
    s.team = s.team || {};
    for (const from in e.g || {}) {
      const n = Math.floor(e.g[from]) || 0, mine = s.got[from] || 0;
      if (n <= mine) continue;
      s.got[from] = base.got[from] = n;
      if (!live) continue;   // a full copy already has the total
      s.team[from] = (s.team[from] || 0) + n - mine;
      s.shards += n - mine;
      shards += n - mine;
    }
    const c = e.x && e.x.c;
    if (c > (s.charge || 0)) s.charge = base.charge = c;
    return shards;
  }

  // Take off our map what a teammate has picked up.
  clearTaken() {
    const s = this.scene;
    for (const list of [s.shards, s.wisps, s.items]) {
      if (!list) continue;
      for (let i = list.length - 1; i >= 0; i--) {
        if (!s.state.taken[list[i].eid]) continue;
        const [x] = list.splice(i, 1);
        x.img.destroy();
        if (x.sh) x.sh.destroy();
        if (x.glow) x.glow.destroy();
      }
    }
  }

  doneSteps() {
    const s = this.scene, out = new Set();
    for (const q of s.world.quests || []) for (const step of q.steps) if (s.ok(step.done)) out.add(step);
    return out;
  }

  // Say what a teammate just did.
  tell(who, shards, before, wasOpen) {
    const s = this.scene;
    if (!who) return;
    const name = (this.room.players[who] || {}).name || 'A friend';
    const step = [...this.doneSteps()].find(x => !before.has(x));
    const lines = [];
    if (step) lines.push(`${name} did: ${step.text}`);
    if (shards) lines.push(`${name} found a time shard +${shards}`);
    if (lines.length) {
      sfx.play('pickup');
      lines.forEach(this.float);
    }
    if (!wasOpen && s.state.shards >= s.need && !s.dialog.active) s.dialog.say([{ name: 'The rift stirs', text: 'Your team has enough shards. Whoever walks into the rift takes everyone to the boss.' }]);
  }

  destroy() {
    this.off();
  }
}

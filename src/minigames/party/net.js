// Party games with friends. Everything travels in two short texts under each
// player's own seat, so the database rules stay as they are:
//
//   players/{uid}/pgo   from whoever started a game: { g, st: 'lobby'|'go', ... }
//                       from a friend who joined it: { g, st: 'in' }
//   players/{uid}/pg    while playing: where my people are, and what just happened
//
// There is no referee. Each browser decides everything about its own player (and
// the starter's browser about the bots); what the course looks like comes from
// one shared seed and one shared clock, so all screens show the same game.

const SEND_MS = 120;
const parse = s => { try { return typeof s === 'string' ? JSON.parse(s) : null; } catch (e) { return null; } };

export class PartyNet {
  constructor(room, gid, starter) {
    this.room = room; this.uid = room.uid; this.gid = gid; this.starter = starter;
    this.offset = 0; this.seq = 0; this.events = []; this.seen = {}; this.lastAt = 0; this.lastText = ''; this.dead = false;
    this.onLive = null; this.onEvent = null;
    // the difference between this computer's clock and the server's
    try {
      const { api, db } = room.fb;
      if (api.onValue && db) this.offClock = api.onValue(api.ref(db, '.info/serverTimeOffset'), s => { this.offset = s.val() || 0; });
    } catch (e) { /* a pretend room in a test */ }
    this.onChange = () => this.read();
    room.on('change', this.onChange);
  }

  now() { return Date.now() + this.offset; }
  get isStarter() { return this.uid === this.starter; }
  seats() { return this.room.players || {}; }
  put(key, value) { return this.room.fb.api.set(this.room.ref('players/' + this.uid + '/' + key), value).catch(err => { if (!this.warned) { this.warned = true; console.warn('Party game:', err); } }); }

  setGo(o) { this.go = o; return this.put('pgo', JSON.stringify({ g: this.gid, at: this.now(), ...o })); }

  // Everyone who joined this game, the starter first.
  joined() {
    const s = this.seats();
    return Object.keys(s).filter(u => { const p = parse(s[u].pgo); return p && p.g === this.gid; })
      .sort((a, b) => (b === this.starter) - (a === this.starter) || (s[a].joinedAt || 0) - (s[b].joinedAt || 0) || (a < b ? -1 : 1));
  }
  // What the starter last said, or null once they have gone.
  order() { const s = this.seats()[this.starter], p = s && parse(s.pgo); return p && p.g === this.gid ? p : null; }
  here(uid) { return !!this.seats()[uid] && this.joined().includes(uid); }

  event(src, type, ...args) { this.events.push([++this.seq, src, type, ...args]); if (this.events.length > 14) this.events.shift(); this.lastAt = 0; }

  send(people) {
    const t = Date.now();
    if (this.dead || t - this.lastAt < SEND_MS || this.room.migrating) return;
    const text = JSON.stringify({ g: this.gid, p: people, e: this.events });
    if (text === this.lastText) return;
    this.lastText = text; this.lastAt = t;
    this.put('pg', text);
  }

  read() {
    if (this.dead) return;
    const s = this.seats();
    for (const uid in s) {
      if (uid === this.uid || typeof s[uid].pg !== 'string') continue;
      const box = this.seen[uid] || (this.seen[uid] = { text: '', n: 0 });
      if (box.text === s[uid].pg) continue;
      box.text = s[uid].pg;
      const m = parse(box.text);
      if (!m || m.g !== this.gid) continue;
      if (this.onLive) this.onLive(uid, m.p || {});
      for (const e of m.e || []) if (e[0] > box.n) { box.n = e[0]; if (this.onEvent) this.onEvent(e[1], e[2], e.slice(3)); }
    }
  }

  close() {
    if (this.dead) return;
    this.dead = true;
    this.room.off('change', this.onChange);
    if (this.offClock) this.offClock();
    this.put('pg', null); this.put('pgo', null);
  }
}

export const readOrder = seat => parse(seat && seat.pgo);

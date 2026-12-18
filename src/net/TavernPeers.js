// The other players in the tavern. Everyone who is inside The Lost Hour at
// the same time sees everyone else: where they stand, which way they face,
// whether they sit, and their emotes (wave, dance, toast, idle). No chat.
//
//   /tavern/{uid}  { n: name, c: class, x, y, d: facing (0-7), m: 1 while walking,
//                    e: emote, et: when it started, s: seat (-1 = standing),
//                    k: 1 while holding a drink, t: server time of the last update }
//
// You only ever write your own entry, and it is removed when you leave or
// close the tab. Updates go out at most 5 times a second and only when
// something changed (plus a small "still here" every 20 seconds), so it stays
// light for Chromebooks and inside Firebase's free plan.
//
// This needs the "tavern" part of firebase-rules.json to be published. Until
// it is, the database says no, and the tavern simply works solo. Nothing
// here may ever freeze or break the game: every call is guarded.

import { connect } from './firebase.js';

const SEND_EVERY_MS = 200;
const ALIVE_EVERY_MS = 20000;
const STALE_MS = 90000;      // an entry older than this is someone whose tab crashed
const MAX_SHOWN = 24;

export class TavernPeers {
  // me(): the local player's state, { n, c, x, y, d, m, e, et, s, k }
  constructor(scene, me) {
    this.scene = scene;
    this.me = me;
    this.peers = {};          // uid -> latest data
    this.ok = false;          // true once the database accepted us
    this.failed = false;
    this.lastSent = '';
    this.lastSendAt = 0;
    this.dead = false;
    this.offset = 0;          // server clock minus ours
    this.start();
    scene.events.once('shutdown', () => this.destroy());
  }

  async start() {
    try {
      const fb = await connect();
      if (this.dead) return;
      this.fb = fb;
      const api = fb.api;
      this.mine = api.ref(fb.db, 'tavern/' + fb.uid);
      try { api.onValue(api.ref(fb.db, '.info/serverTimeOffset'), s => { this.offset = s.val() || 0; }); } catch (e) { /* optional */ }
      await api.onDisconnect(this.mine).remove();
      await api.set(this.mine, this.packet());
      if (this.dead) { this.leave(); return; }
      this.ok = true;
      const q = api.query(api.ref(fb.db, 'tavern'), api.orderByChild('t'), api.limitToLast(MAX_SHOWN + 1));
      const put = snap => { if (snap.key !== fb.uid && snap.val()) this.peers[snap.key] = snap.val(); };
      this.offs = [
        api.onChildAdded(q, put, () => this.fail()),
        api.onChildChanged(q, put),
        api.onChildRemoved(q, snap => { delete this.peers[snap.key]; })
      ];
    } catch (err) {
      this.fail(err);
    }
  }

  fail(err) {
    if (this.failed) return;
    this.failed = true;
    this.ok = false;
    if (err) console.warn('Tavern multiplayer is off:', err.message || err);
  }

  packet() {
    const m = this.me();
    return {
      n: String(m.n || 'Traveler').slice(0, 12), c: String(m.c || 'knight').slice(0, 10),
      x: Math.round(m.x), y: Math.round(m.y), d: m.d | 0, m: m.m ? 1 : 0,
      e: String(m.e || '').slice(0, 8), et: m.et | 0, s: m.s ?? -1, k: m.k ? 1 : 0,
      t: this.fb.api.serverTimestamp()
    };
  }

  // Called every frame by the scene.
  update(time) {
    if (!this.ok || this.dead) return;
    try {
      const p = this.packet();
      const sig = [p.x, p.y, p.d, p.m, p.e, p.et, p.s, p.k, p.n, p.c].join(',');
      const due = time - this.lastSendAt;
      if ((sig !== this.lastSent && due >= SEND_EVERY_MS) || due >= ALIVE_EVERY_MS) {
        this.lastSent = sig;
        this.lastSendAt = time;
        this.fb.api.set(this.mine, p).catch(err => this.fail(err));
      }
    } catch (err) { this.fail(err); }
  }

  // The others to draw: [{ uid, ...data }], freshest last.
  list() {
    const now = Date.now() + this.offset;
    return Object.keys(this.peers)
      .map(uid => ({ uid, ...this.peers[uid] }))
      .filter(p => typeof p.x === 'number' && typeof p.y === 'number' && (!p.t || now - p.t < STALE_MS))
      .slice(-MAX_SHOWN);
  }

  leave() {
    try { if (this.fb && this.mine) this.fb.api.remove(this.mine).catch(() => {}); } catch (e) { /* leaving anyway */ }
  }

  destroy() {
    if (this.dead) return;
    this.dead = true;
    try { (this.offs || []).forEach(off => off && off()); } catch (e) { /* ignore */ }
    this.leave();
  }
}

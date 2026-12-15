// Co-op for the action arena: 1 to 4 players in one boss fight.
//
// Every player runs the whole fight on their own computer, boss and all, and
// steers their own hero. What the team shares is small, and each player writes
// only their own part, under their own seat:
//
//   /rooms/{CODE}/players/{uid}/fight
//     { x, y, d, m, h, dn, ph, dl, k, tx, ty, o, n }
//     x y d m   where the hero is, its facing and whether it is moving
//     h dn      hearts left, and 1 while knocked down
//     ph dl     the phase this player is in, and the damage they dealt in it
//     k tx ty   how many shots they fired, and where the last one went
//     o         a few numbers the boss script shares (like levers or valves)
//     n         a counter, so a player standing still still shows as here
//
// So nobody hosts the boss. Its health in a phase is 100 minus everyone's damage
// in that phase, and whoever sees it reach 0 moves on, and the others follow.
// A player whose data stops changing for a while (left, or their tab is asleep)
// stops counting. The same seat is where WorldPeers and coop.js write, so this
// needs no change to the database rules. No Phaser here, so node can test it.

const SEND_MS = 150;       // at most about 6 sends a second, only when something changed
const BEAT_MS = 2000;      // and once in a while anyway, to say "still here"
const STALE_MS = 6000;     // no news for this long: not in the fight any more

export class ArenaTeam {
  constructor(room, now = () => Date.now()) {
    this.room = room;
    this.uid = room.uid;
    this.now = now;
    this.lastText = '';
    this.lastAt = -1e9;
    this.beat = 0;
    this.seen = {};          // uid -> { text, at, data }
    this.dead = false;
  }

  // ---------- sending ----------

  // Called every frame with this player's numbers. Sends only when they changed.
  send(me, force = false) {
    if (this.dead || this.room.migrating) return false;
    const t = this.now();
    if (!force && t - this.lastAt < SEND_MS) return false;
    const data = { ...me, x: Math.round(me.x), y: Math.round(me.y), dl: Math.round((me.dl || 0) * 10) / 10 };
    const text = JSON.stringify(data);
    if (!force && text === this.lastText && t - this.lastAt < BEAT_MS) return false;
    data.n = ++this.beat;
    this.lastText = text;
    this.lastAt = t;
    this.room.fb.api.set(this.room.ref('players/' + this.uid + '/fight'), data).catch(() => { this.lastText = ''; });
    return true;
  }

  // The room came back under a new host: our seat is new, so send it all again.
  resend() { this.lastText = ''; this.lastAt = -1e9; }

  // ---------- reading ----------

  // The other players in the fight: their seat (name, cls, tone) and numbers.
  peers() {
    const seats = this.room.players || {}, t = this.now(), out = [];
    for (const uid in seats) {
      if (uid === this.uid) continue;
      const f = seats[uid] && seats[uid].fight;
      if (!f || typeof f !== 'object') { delete this.seen[uid]; continue; }
      const text = JSON.stringify(f);
      const s = this.seen[uid];
      if (!s || s.text !== text) this.seen[uid] = { text, at: t, data: f };
      if (t - this.seen[uid].at > STALE_MS) continue;
      out.push({ uid, name: seats[uid].name || '?', cls: seats[uid].cls, tone: seats[uid].tone, ...f });
    }
    for (const uid in this.seen) if (!seats[uid]) delete this.seen[uid];
    return out;
  }

  size() { return 1 + this.peers().length; }

  // Damage the others dealt in this phase.
  dealt(phase) { return this.peers().filter(p => p.ph === phase).reduce((a, p) => a + (+p.dl || 0), 0); }

  // The furthest phase anyone has reached (past the last one means won).
  topPhase() { return this.peers().reduce((a, p) => Math.max(a, +p.ph || 0), 0); }

  // True when everyone else in the fight is knocked down (or nobody else is here).
  othersDown() { return this.peers().every(p => p.dn); }

  // One shared number from everyone else in this phase, like a lever they hold.
  vals(key, phase) {
    return this.peers().filter(p => p.ph === phase && p.o && p.o[key] != null).map(p => p.o[key]);
  }

  destroy() {
    if (this.dead) return;
    this.dead = true;
    this.room.fb.api.remove(this.room.ref('players/' + this.uid + '/fight')).catch(() => {});
  }
}

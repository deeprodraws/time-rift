// Multiplayer session over Firebase Realtime Database. Implements the same
// Session interface as LocalSession (see ./index.js), so BattleScene and the
// mini-games do not know which one they are talking to.
//
//   Host   : runs the one FightState (and the bots for empty seats), exactly
//            like LocalSession. It publishes the state a few times a second
//            and every fight event as it happens, and applies the actions the
//            other players push.
//   Client : pushes its actions, mirrors the host's state, and replays the
//            host's events locally so all the animations fire.
//
// Everything on the wire is a JSON string, because the database silently drops
// empty lists and null values, which would change the shape of the data.

import { Emitter } from '../core/util.js';
import { FightState } from './FightState.js';
import { Bot } from './Bots.js';

const STATE_EVERY_MS = 200;

export class FirebaseSession extends Emitter {
  constructor(cfg) {
    super();
    this.cfg = cfg;
    this.room = cfg.room;
    this.api = cfg.room.fb.api;
    this.localPlayerId = cfg.localPlayerId;
    this.isHost = cfg.room.isHost;
    this.fight = null;
    this.bots = [];
    this.unsubs = [];
    this.dirty = false;
    this.lastWrite = 0;
    this._state = null;
  }

  get state() { return this._state; }

  start() {
    if (this.isHost) this.startHost();
    else this.startClient();
  }

  startHost() {
    const { api, room } = this;
    this.fight = new FightState(this.cfg, (evt, data) => {
      if (evt === 'state') {
        this.dirty = true;
      } else {
        api.push(room.ref('events'), JSON.stringify({ n: evt, d: data === undefined ? null : data }));
        if (evt === 'end') this.writeState();   // the last state must not wait for the throttle
      }
      this.emit(evt, data);
    });
    this._state = this.fight.state;
    const send = a => this.fight.apply(a);
    this.bots = this.cfg.players.filter(p => p.isBot).map(p => new Bot(p, this.cfg.chapter, () => this.fight.state, send));
    this.unsubs.push(api.onChildAdded(room.ref('actions'), snap => {
      try { this.fight.apply(JSON.parse(snap.val())); } catch (e) { /* ignore a malformed action */ }
      api.remove(snap.ref);
    }));
    this.writeState();
    // Browsers stop drawing frames for a hidden tab, which would freeze the
    // fight for everyone if the host looks at another tab. This timer keeps
    // the fight running (more slowly) while the host's tab is hidden.
    this.keepAlive = setInterval(() => { if (document.hidden) this.update(Date.now()); }, 250);
  }

  startClient() {
    const { api, room } = this;
    // Same starting state the host builds; replaced by the host's as soon as it arrives.
    this._state = new FightState(this.cfg, () => {}).state;
    this.unsubs.push(api.onValue(room.ref('state'), snap => {
      if (!snap.exists()) return;
      this._state = JSON.parse(snap.val());
      this.emit('state');
    }));
    // The host's browser deletes the room when it disconnects.
    this.unsubs.push(api.onValue(room.ref('meta'), snap => {
      if (!snap.exists() && !this.over) this.emit('hostLeft');
    }));
    this.unsubs.push(api.onChildAdded(room.ref('events'), snap => {
      const { n, d } = JSON.parse(snap.val());
      if (n === 'end') this.over = true;
      this.emit(n, d === null ? undefined : d);
    }));
  }

  writeState() {
    this.dirty = false;
    this.lastWrite = Date.now();
    this.api.set(this.room.ref('state'), JSON.stringify(this.fight.state));
  }

  send(action) {
    const a = { playerId: this.localPlayerId, ...action };
    if (this.isHost) this.fight.apply(a);
    else this.api.push(this.room.ref('actions'), JSON.stringify(a));
  }

  update(now) {
    if (!this.isHost || !this.fight) return;
    this.fight.update(now);
    for (let i = 0; i < this.bots.length; i++) this.bots[i].update(now);
    if (this.dirty && now - this.lastWrite > STATE_EVERY_MS) this.writeState();
  }

  destroy() {
    clearInterval(this.keepAlive);
    this.unsubs.forEach(off => off());
    this.unsubs = [];
    this.removeAllListeners();
    this.bots = [];
  }
}

// Single-player session: this browser is the host, the other players are bots.
// Implements the Session interface documented in ./index.js.

import { Emitter } from '../core/util.js';
import { FightState } from './FightState.js';
import { Bot } from './Bots.js';

export class LocalSession extends Emitter {
  constructor(cfg) {
    super();
    this.cfg = cfg;
    this.localPlayerId = cfg.localPlayerId;
    this.isHost = true;
    this.fight = null;
    this.bots = [];
  }

  get state() { return this.fight.state; }

  start() {
    this.fight = new FightState(this.cfg, (evt, data) => this.emit(evt, data));
    const send = a => this.fight.apply(a);
    this.bots = this.cfg.players
      .filter(p => p.isBot)
      .map(p => new Bot(p, this.cfg.chapter, () => this.fight.state, send));
  }

  send(action) {
    this.fight.apply({ playerId: this.localPlayerId, ...action });
  }

  update(now) {
    if (!this.fight) return;
    this.fight.update(now);
    for (let i = 0; i < this.bots.length; i++) this.bots[i].update(now);
  }

  destroy() {
    this.removeAllListeners();
    this.bots = [];
  }
}

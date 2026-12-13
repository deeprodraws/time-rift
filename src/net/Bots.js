// A bot is just a fake player that sends the same actions a real client would.
// It draws real items from the chapter so its "answers" look like the real thing.

import { BALANCE as B, CLASSES } from '../config.js';
import { QuestionDeck } from '../data/QuestionDeck.js';
import { describeItem } from '../data/chapters.js';
import { rand } from '../core/util.js';

export class Bot {
  constructor(player, chapter, getState, send) {
    this.id = player.id;
    this.kind = CLASSES[player.cls].kind;
    this.deck = new QuestionDeck(chapter[this.kind]);
    this.getState = getState;
    this.send = send;
    this.nextAt = Date.now() + rand(2500, 5000);
  }

  update(now) {
    if (now < this.nextAt) return;
    const state = this.getState();
    const me = state.players[this.id];
    const pace = B.timeScale[state.boss.phase - 1];
    this.nextAt = now + rand(B.bot.minMs, B.bot.maxMs) * pace;
    if (!me || me.down) return;

    const e = this.deck.next();
    const correct = Math.random() < B.bot.accuracy;
    this.deck.mark(e.id, correct);
    const d = describeItem(this.kind, e.it);
    this.send({ type: 'answer', playerId: this.id, correct, kind: this.kind, label: d.label, detail: d.detail, power: 1 });
    if (!correct) {
      this.nextAt += B.dodgeMs[state.boss.phase - 1];   // a bot "dodges" too
      if (Math.random() < B.bot.hitChance) this.send({ type: 'hit', playerId: this.id, dmg: B.bulletDamage });
    }
  }
}

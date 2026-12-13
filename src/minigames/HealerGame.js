// Healer - cause and effect. A cause is shown; pick its effect (click or 1-3).
// Correct heals the whole team, wrong damages everyone (handled by FightState).

import { Minigame } from './Minigame.js';
import { txt } from '../core/ui.js';
import { shuffle } from '../core/util.js';

export class HealerGame extends Minigame {
  nextRound() {
    this.clear();
    this.locked = false;
    const b = this.box;
    const e = this.ctx.deck.next();
    this.entry = e;
    const wrong = this.ctx.deck.distractors(e.id, 2, it => it.effect).map(d => d.it.effect);
    this.opts = shuffle([e.it.effect, ...wrong]);
    this.answer = this.opts.indexOf(e.it.effect);

    const prompt = txt(this.scene, b.x + 6, b.y + 2, 'CAUSE: ' + e.it.cause, { wrap: b.w - 12, color: '#ffd75e', spacing: -3 });
    if (prompt.height > 34) prompt.setFontSize(12);
    this.root.add(prompt);
    this.bar = this.timerBar(b.y + 36);

    this.T = 12000 * this.ctx.timeScale();
    this.t = 0;
    this.rows = this.makeRows(this.opts, b.y + 41, 40, i => this.pick(i));
  }

  tick(dt) {
    if (this.locked) return;
    this.t += dt;
    const f = Math.min(1, this.t / this.T);
    this.bar.scaleX = 1 - f;
    if (f > 0.7) this.bar.setFillStyle(0xff6b6b);
    if (f >= 1) this.pick(-1);
  }

  onKey(n) { if (n >= 1 && n <= this.opts.length) this.pick(n - 1); }

  pick(i) {
    if (this.locked || !this.active) return;
    this.locked = true;
    const ok = i === this.answer;
    this.markRow(this.rows[this.answer], 0x1f6b3a);
    if (!ok && i >= 0) this.markRow(this.rows[i], 0x7a1f2a);
    if (ok) this.after(550, () => this.nextRound());
    this.report(ok, this.entry, 1);
  }
}

// Knight - vocab. A term charges across the top of the box toward the knight;
// slash the matching definition (click it or press 1-3) before it arrives.

import { Minigame } from './Minigame.js';
import { txt, burst } from '../core/ui.js';
import { shuffle, lerp } from '../core/util.js';

export class KnightGame extends Minigame {
  nextRound() {
    this.clear();
    this.locked = false;
    const b = this.box;
    const e = this.ctx.deck.next();
    this.entry = e;
    const wrong = this.ctx.deck.distractors(e.id, 2, it => it.definition).map(d => d.it.definition);
    this.opts = shuffle([e.it.definition, ...wrong]);
    this.answer = this.opts.indexOf(e.it.definition);

    this.hero = this.scene.add.image(b.x + 14, b.y + 14, 'knight');
    this.term = txt(this.scene, 0, b.y + 14, e.it.term, { oy: 0.5, color: '#ffd75e' });
    this.x1 = b.x + 28;
    this.x0 = Math.max(this.x1 + 60, b.x + b.w - 6 - this.term.width);
    this.term.x = this.x0;
    this.root.add([this.hero, this.term]);

    this.T = 10000 * this.ctx.timeScale();
    this.t = 0;
    this.rows = this.makeRows(this.opts, b.y + 28, 44, i => this.pick(i));
  }

  tick(dt) {
    if (this.locked) return;
    this.t += dt;
    const f = Math.min(1, this.t / this.T);
    this.term.x = Math.round(lerp(this.x0, this.x1, f));
    if (f > 0.7) this.term.setColor('#ff6b6b');
    if (f >= 1) this.pick(-1);
  }

  onKey(n) { if (n >= 1 && n <= this.opts.length) this.pick(n - 1); }

  pick(i) {
    if (this.locked || !this.active) return;
    this.locked = true;
    const ok = i === this.answer;
    if (i >= 0) this.slash(this.rows[i]);
    this.markRow(this.rows[this.answer], 0x1f6b3a);
    if (!ok && i >= 0) this.markRow(this.rows[i], 0x7a1f2a);
    if (ok) {
      burst(this.scene, this.term.x + 10, this.term.y, 0xffd75e, 6, 20);
      this.term.setVisible(false);
      this.after(500, () => this.nextRound());
    }
    this.report(ok, this.entry, 1);
  }

  slash(row) {
    const b = this.box;
    const cut = this.scene.add.rectangle(b.x + b.w / 2, row.y + row.h / 2, b.w - 20, 2, 0xffffff).setAngle(-8).setScale(0, 1);
    this.root.add(cut);
    this.scene.tweens.add({ targets: cut, scaleX: 1, duration: 90, onComplete: () => {
      this.scene.tweens.add({ targets: cut, alpha: 0, duration: 200 });
    } });
  }
}

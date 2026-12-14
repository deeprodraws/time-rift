// Mage - match-up. Three terms on the left, empires/regions on the right.
// The highlighted term is linked to whichever region you click (or 1-4), then
// the next term lights up, so a good mage just fires off regions rapidly.

import { Minigame } from './Minigame.js';
import { txt } from '../core/ui.js';
import { shuffle } from '../core/util.js';

const COL_W = 132;

export class MageGame extends Minigame {
  nextRound() {
    this.clear();
    this.locked = false;
    const b = this.box;
    const scene = this.scene;

    // Pick 3 terms.
    const used = new Set();
    const picks = [];
    while (picks.length < 3) {
      const e = this.ctx.deck.next(used);
      if (!e) break;
      used.add(e.id);
      picks.push(e);
    }
    // Their regions plus random others, up to 4 choices.
    const all = [...new Set(this.ctx.chapter.regions.map(r => r.region))];
    const regions = [...new Set(picks.map(e => e.it.region))];
    shuffle(all).forEach(r => { if (regions.length < 4 && !regions.includes(r)) regions.push(r); });
    shuffle(regions);

    this.root.add(txt(scene, b.x + 6, b.y + 1, 'Link each term to where it belongs!', { color: '#9c96c8' }));
    this.bar = this.timerBar(b.y + 19);
    this.lines = scene.add.graphics();
    this.root.add(this.lines);

    const tx = b.x + 5, rx = b.x + b.w - 5 - COL_W;
    this.terms = picks.map((e, i) => {
      const y = b.y + 24 + i * 45, h = 42;
      const bg = scene.add.rectangle(tx, y, COL_W, h, 0x14102a).setOrigin(0).setStrokeStyle(1, 0x8a84b8);
      const label = txt(scene, tx + COL_W / 2, y + h / 2, e.it.term, { ox: 0.5, oy: 0.5, wrap: COL_W - 8, align: 'center', spacing: -3 });
      bg.setInteractive({ useHandCursor: true }).on('pointerdown', () => this.selectTerm(i));
      this.root.add([bg, label]);
      return { e, bg, label, done: false, ax: tx + COL_W, ay: y + h / 2 };
    });
    this.regions = regions.map((name, j) => {
      const y = b.y + 24 + j * 34, h = 31;
      const bg = scene.add.rectangle(rx, y, COL_W, h, 0x14102a).setOrigin(0).setStrokeStyle(1, 0x8a84b8);
      const num = txt(scene, rx + 5, y + Math.round(h / 2), String(j + 1), { oy: 0.5, color: '#ffd75e' });
      const label = txt(scene, rx + 18, y + Math.round(h / 2), name, { oy: 0.5, wrap: COL_W - 22, spacing: -3 });
      bg.setInteractive({ useHandCursor: true })
        .on('pointerdown', () => this.pickRegion(j))
        .on('pointerover', () => { if (!this.locked) bg.setFillStyle(0x2a2356); })
        .on('pointerout', () => { if (!this.locked) bg.setFillStyle(0x14102a); });
      this.root.add([bg, num, label]);
      return { name, bg, ax: rx, ay: y + h / 2 };
    });

    this.T = 13000 * this.ctx.timeScale();
    this.t = 0;
    this.cur = 0;
    this.highlight();
  }

  highlight() {
    this.terms.forEach((t, i) => {
      if (t.done) return;
      const on = i === this.cur;
      t.bg.setStrokeStyle(on ? 2 : 1, on ? 0xffd75e : 0x8a84b8);
      t.bg.setFillStyle(on ? 0x2a2356 : 0x14102a);
    });
  }

  selectTerm(i) {
    if (this.locked || !this.active || this.terms[i].done) return;
    this.cur = i;
    this.highlight();
  }

  tick(dt) {
    if (this.locked) return;
    this.t += dt;
    const f = Math.min(1, this.t / this.T);
    this.bar.scaleX = 1 - f;
    if (f > 0.7) this.bar.setFillStyle(0xff6b6b);
    if (f >= 1) this.fail(-1);
  }

  onKey(n) { if (n >= 1 && n <= this.regions.length) this.pickRegion(n - 1); }

  pickRegion(j) {
    if (this.locked || !this.active) return;
    const term = this.terms[this.cur];
    const region = this.regions[j];
    if (term.e.it.region !== region.name) { this.fail(j); return; }

    term.done = true;
    term.bg.setStrokeStyle(1, 0x3fae63).setFillStyle(0x1f6b3a);
    this.lines.lineStyle(2, 0x6fa8ff, 1).lineBetween(term.ax, term.ay, region.ax, region.ay);
    const next = this.terms.findIndex(t => !t.done);
    if (next < 0) {
      this.locked = true;
      this.after(400, () => this.nextRound());
    } else {
      this.cur = next;
      this.highlight();
    }
    this.report(true, term.e, 0.5);
  }

  fail(j) {
    this.locked = true;
    const term = this.terms[this.cur];
    if (j >= 0) this.regions[j].bg.setFillStyle(0x7a1f2a);
    const right = this.regions.find(r => r.name === term.e.it.region);
    if (right) right.bg.setFillStyle(0x1f6b3a);
    this.report(false, term.e, 1);
  }
}

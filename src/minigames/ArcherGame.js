// Archer - timeline. A wave of events falls toward the red line. Shoot them
// oldest first (click a note or press its number). Only the order matters; no
// years are shown. The wave grows from 3 to 5 notes as the boss changes phase.

import { Minigame } from './Minigame.js';
import { txt, burst } from '../core/ui.js';

const NOTE_W = 250, NOTE_H = 18, NOTE_GAP = 21;

export class ArcherGame extends Minigame {
  nextRound() {
    this.clear();
    this.locked = false;
    const b = this.box;
    const scene = this.scene;
    const count = [3, 4, 5][this.ctx.phase() - 1];

    // Pick events with different years.
    const used = new Set(), years = new Set(), picks = [];
    for (let guard = 0; picks.length < count && guard < 60; guard++) {
      const e = this.ctx.deck.next(used);
      if (!e) break;
      used.add(e.id);
      if (years.has(e.it.year)) continue;
      years.add(e.it.year);
      picks.push(e);
    }

    this.root.add(txt(scene, b.x + 6, b.y + 1, 'Shoot the events OLDEST first!', { color: '#9c96c8' }));
    const groundY = b.y + b.h - 7;
    this.root.add(scene.add.rectangle(b.x + 6, groundY, b.w - 12, 1, 0xff6b6b).setOrigin(0));
    this.hero = scene.add.image(b.x + b.w - 14, b.y + 12, 'archer');
    this.root.add(this.hero);

    const y0 = b.y + 22;
    this.notes = picks.map((e, i) => {
      const x = b.x + 8 + (i % 2) * 12;
      const c = scene.add.container(x, y0 + i * NOTE_GAP);
      const bg = scene.add.rectangle(0, 0, NOTE_W, NOTE_H, 0x1d2a1d).setOrigin(0).setStrokeStyle(1, 0x6fcf6f);
      const num = txt(scene, 4, NOTE_H / 2, String(i + 1), { oy: 0.5, color: '#ffd75e' });
      const label = txt(scene, 16, NOTE_H / 2, e.it.event, { oy: 0.5 });
      c.add([bg, num, label]);
      const note = { e, c, bg, baseY: y0 + i * NOTE_GAP, done: false };
      bg.setInteractive({ useHandCursor: true })
        .on('pointerdown', () => this.shoot(note))
        .on('pointerover', () => { if (!this.locked && !note.done) bg.setFillStyle(0x2f4a2f); })
        .on('pointerout', () => { if (!this.locked && !note.done) bg.setFillStyle(0x1d2a1d); });
      this.root.add(c);
      return note;
    });
    this.order = this.notes.slice().sort((a, c) => a.e.it.year - c.e.it.year);

    const bottom = y0 + (picks.length - 1) * NOTE_GAP + NOTE_H;
    this.dist = Math.max(8, groundY - bottom);
    this.T = (12000 + picks.length * 2000) * this.ctx.timeScale();
    this.t = 0;
  }

  tick(dt) {
    if (this.locked) return;
    this.t += dt;
    const f = Math.min(1, this.t / this.T);
    const off = Math.round(this.dist * f);
    for (const n of this.notes) if (!n.done) n.c.y = n.baseY + off;
    if (f >= 1) this.fail(null);
  }

  onKey(n) { if (n >= 1 && n <= this.notes.length) this.shoot(this.notes[n - 1]); }

  shoot(note) {
    if (this.locked || !this.active || note.done) return;
    if (note !== this.order[0]) { this.fail(note); return; }

    this.order.shift();
    note.done = true;
    const tx = note.c.x + NOTE_W / 2, ty = note.c.y + NOTE_H / 2;
    const arrow = this.scene.add.image(this.hero.x, this.hero.y, 'arrow');
    arrow.setRotation(Math.atan2(ty - arrow.y, tx - arrow.x));
    this.root.add(arrow);
    this.scene.tweens.add({ targets: arrow, x: tx, y: ty, duration: 110, onComplete: () => {
      arrow.setVisible(false);
      note.c.setVisible(false);
      burst(this.scene, tx, ty, 0x6fcf6f, 6, 22);
    } });
    if (!this.order.length) {
      this.locked = true;
      this.after(450, () => this.nextRound());
    }
    this.report(true, note.e, 0.5);
  }

  // The item you needed is the one that gets marked as missed.
  fail(clicked) {
    this.locked = true;
    const expected = this.order[0];
    if (clicked) clicked.bg.setFillStyle(0x7a1f2a);
    expected.bg.setFillStyle(0x1f6b3a);
    this.report(false, expected.e, 1);
  }
}

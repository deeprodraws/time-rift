// Base class for the four class mini-games.
//
// A mini-game draws inside `box`, asks questions from ctx.deck and calls
// this.report(correct, entry, power). It never touches boss HP, combo or the
// network: BattleScene turns the report into a session action.
//
// ctx = { chapter, deck, phase(), timeScale(), report({correct, entry, power}) }
//
// After a WRONG report the mini-game locks itself and waits; BattleScene
// pauses it, runs the dodge phase and calls resume() for a fresh round.

import { txt } from '../core/ui.js';

export class Minigame {
  constructor(scene, box, ctx) {
    this.scene = scene;
    this.box = box;
    this.ctx = ctx;
    this.root = scene.add.container(0, 0).setDepth(10);
    this.active = false;
    this.locked = false;
    this.timers = [];
  }

  start() { this.active = true; this.locked = false; this.nextRound(); }
  pause() { this.active = false; this.timers.length = 0; this.clear(); }
  resume() { if (!this.active) this.start(); }
  clear() { this.root.removeAll(true); }
  destroy() { this.active = false; this.root.destroy(true); }

  // Pause-safe timer: runs only while the mini-game is active.
  after(ms, fn) { this.timers.push({ t: ms, fn }); }

  update(dt) {
    if (!this.active) return;
    for (let i = this.timers.length - 1; i >= 0; i--) {
      const timer = this.timers[i];
      if (!timer) continue;
      timer.t -= dt;
      if (timer.t <= 0) {
        this.timers.splice(i, 1);
        timer.fn();
        if (!this.active) return;
      }
    }
    this.tick(dt);
  }

  report(correct, entry, power = 1) {
    this.ctx.deck.mark(entry.id, correct);
    this.ctx.report({ correct, entry, power });
  }

  // --- override these ---
  nextRound() {}
  tick(/* dt */) {}
  onKey(/* number 1-9 */) {}

  // --- shared widgets ---

  // Numbered answer rows used by Knight and Healer.
  makeRows(texts, y0, rowH, onPick) {
    const { x, w } = this.box;
    const h = rowH - 3;
    const rows = texts.map((str, i) => {
      const y = y0 + i * rowH;
      const bg = this.scene.add.rectangle(x + 5, y, w - 10, h, 0x14102a).setOrigin(0).setStrokeStyle(1, 0x8a84b8);
      const num = txt(this.scene, x + 10, y + Math.round(h / 2), String(i + 1), { oy: 0.5, color: '#ffd75e' });
      const label = txt(this.scene, x + 24, y + Math.round(h / 2), str, { oy: 0.5, wrap: w - 34, spacing: -3 });
      const row = { bg, num, label, y, h, marked: false };
      bg.setInteractive({ useHandCursor: true });
      bg.on('pointerdown', () => onPick(i));
      bg.on('pointerover', () => { if (!this.locked && !row.marked) bg.setFillStyle(0x2a2356); });
      bg.on('pointerout', () => { if (!row.marked) bg.setFillStyle(0x14102a); });
      this.root.add([bg, num, label]);
      return row;
    });
    // Every answer shares one size, the biggest that fits, so none stands out.
    for (let size = 15; size >= 11 && rows.some(r => r.label.height > h); size--) rows.forEach(r => r.label.setFontSize(size));
    return rows;
  }

  markRow(row, color) {
    if (!row) return;
    row.marked = true;
    row.bg.setFillStyle(color);
  }

  timerBar(y) {
    const { x, w } = this.box;
    const bar = this.scene.add.rectangle(x + 6, y, w - 12, 2, 0xffd75e).setOrigin(0);
    this.root.add(bar);
    return bar;
  }
}

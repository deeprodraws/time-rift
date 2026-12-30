// Quick moments: about 25 seconds, one simple action, no way to lose.
// They replace the old card quizzes in chapters 16 to 30 (docs/minigames.md, "Quick moments").
//   playQuick(scene, root, spec, onEnd)    onEnd(true) when it is finished; closing root early just stops it
// A spec (quick/chN.js, export QUICK) has: kind, title, goal, items, learn, and whatever its kind needs.
// A kind is a file with `export const KIND = { start(Q), show(Q, item), key(Q, code), tick(Q, dt), done(Q) }`:
//   start  paint the scene into Q.view (once)          show  bring in the next item
//   key    a key was pressed while an item is open      tick  every frame, dt in seconds
//   When the player has decided, the kind calls Q.answer(ok, why). done(Q) is the happy ending, about 2 seconds.
import { W, H } from '../../config.js';
import { txt } from '../../core/ui.js';
import { sfx } from '../../core/sfx.js';
import { shuffle, clamp } from '../../core/util.js';

// loaded only when used, so a half-saved file here can never break the rest of the game
const KINDS = {
  stamp: () => import('./stamp.js'),
  place: () => import('./place.js'),
  talk: () => import('./talk.js'),
};

export const INK = '#1c1420', CREAM = '#f3ecdc', GOLD = '#ffd75e', GOOD = '#a8e08a', SOFT = '#e8a898';
const readMs = s => clamp(900 + String(s).length * 45, 2000, 5500);

export function playQuick(S, root, spec, onEnd) { return new Quick(S, root, spec, onEnd); }

export class Quick {
  constructor(S, root, spec, onEnd) {
    Object.assign(this, { S, root, spec, onEnd, t: 0, phase: 'load', keys: {}, timers: [], right: 0, asked: 0, item: null });
    const items = spec.items.map(it => ({ ...it, back: false }));
    this.queue = (spec.keepOrder ? items : shuffle(items)).slice(0, spec.count || 4);
    this.total = this.queue.length; this.finished = 0;
    root.add(this.view = S.add.container(0, 0));
    root.add(this.hud = S.add.container(0, 0));
    this.view.add(S.add.rectangle(0, 0, W, H, 0x120a20).setOrigin(0).setInteractive());
    this.kd = e => { if (this.keys[e.code]) return; this.keys[e.code] = true; this.press(e.code); };
    this.ku = e => { this.keys[e.code] = false; };
    this.up = (time, delta) => this.frame(Math.min(S.game.loop.rawDelta || delta, 60) / 1000);
    S.input.keyboard.on('keydown', this.kd); S.input.keyboard.on('keyup', this.ku); S.events.on('update', this.up);
    root.once('destroy', () => this.stop());
    window.__quick = this;      // for the test robot
    KINDS[spec.kind]().then(m => {
      if (this.dead) return;
      this.kind = m.KIND; this.kind.start(this); this.bar(); this.next();
    });
  }
  stop() {
    if (this.dead) return;
    this.dead = true; this.timers.length = 0;
    const { S } = this;
    S.input.keyboard.off('keydown', this.kd); S.input.keyboard.off('keyup', this.ku); S.events.off('update', this.up);
    if (this.kind && this.kind.close) this.kind.close(this);
    if (window.__quick === this) window.__quick = null;
  }

  // ---------- helpers for the kinds ----------
  text(x, y, s, size = 13, color = CREAM, o = {}) { return txt(this.S, x, y, s, { size, color, ox: 0.5, oy: 0.5, align: 'center', ...o }); }
  // shrinks until it fits w by h, never under 11
  fit(t, w, h, size = 14) {
    t.setWordWrapWidth(w); t.setFontSize(size); t.setLineSpacing(-3);
    while ((t.height > h || t.width > w) && size > 11) t.setFontSize(--size);
    return t;
  }
  later(sec, fn) { this.timers.push({ at: this.t + sec, fn }); }
  tween(o) { return this.S.tweens.add(o); }

  // ---------- the bar at the top (y 0 to 34) and the reason line at the bottom (y 238 to 266) ----------
  bar() {
    const { S, hud } = this;
    hud.add(S.add.rectangle(0, 0, W, 34, 0x140c1c, 0.88).setOrigin(0));
    hud.add(this.head = this.text(W / 2, 17, '', 15));
    this.dots = Array.from({ length: this.total }, (_, i) => { const d = S.add.rectangle(W - 12 - (this.total - 1 - i) * 10, 17, 6, 6, 0x5a4c68).setStrokeStyle(1, 0x120a18); hud.add(d); return d; });
    hud.add(this.foot = S.add.container(0, 0).setVisible(false));
    this.foot.add(S.add.rectangle(W / 2, 252, W - 40, 30, 0x140c1c, 0.93).setStrokeStyle(1, 0x5a4c68));
    this.foot.add(this.footT = this.text(W / 2, 252, '', 14));
    this.say(this.spec.goal);
  }
  say(s, col = CREAM) { this.fit(this.head.setText(s).setColor(col), W - 90, 30, 15); }

  // ---------- one item after the other ----------
  next() {
    if (this.dead) return;
    this.foot.setVisible(false);
    this.item = this.queue.shift();
    if (!this.item) return this.finish();
    this.asked++; this.phase = 'show'; this.shownAt = this.t;
    this.kind.show(this, this.item);
    this.phase = 'open';
  }
  // A wrong answer shows why, and the same thing comes back once at the end.
  answer(ok, why) {
    if (this.phase !== 'open') return;
    const it = this.item;
    this.phase = 'why'; this.ok = ok;
    sfx.play(ok ? 'ok' : 'bad');
    if (ok || it.back) { if (this.dots[this.finished]) this.dots[this.finished].setFillStyle(ok ? 0xffd75e : 0xb08a9a); this.finished++; }
    if (ok) this.right++; else if (!it.back) this.queue.push({ ...it, back: true });
    this.fit(this.footT.setText(why || it.why || '').setColor(ok ? GOOD : SOFT), W - 60, 28, 14);
    this.foot.setVisible(true);
    this.whyAt = this.t; this.later(readMs(this.footT.text) / 1000, () => { if (this.phase === 'why') this.next(); });
  }
  finish() {
    this.phase = 'done'; this.say(this.spec.end || 'Well done!', GOLD);
    sfx.play('win');
    if (this.kind.done) this.kind.done(this);
    this.fit(this.footT.setText((this.spec.learn || [])[0] || '').setColor(CREAM), W - 60, 28, 14); this.foot.setVisible(!!this.footT.text);
    this.doneAt = this.t; this.later(7, () => this.leave());
  }
  leave() { if (this.left || this.dead) return; this.left = true; this.onEnd(true); }
  press(code) {
    const go = code === 'Space' || code === 'Enter';
    if (this.phase === 'open') this.kind.key && this.kind.key(this, code);
    else if (this.phase === 'why' && go && this.t - this.whyAt > 0.5) this.next();
    else if (this.phase === 'done' && go && this.t - this.doneAt > 1.2) this.leave();
  }
  frame(dt) {
    if (this.dead || !this.kind) return;
    this.t += dt;
    for (let i = this.timers.length; i--;) if (this.timers[i] && this.timers[i].at <= this.t) { const f = this.timers[i].fn; this.timers.splice(i, 1); f(); if (this.dead) return; }
    if (this.kind.tick) this.kind.tick(this, dt);
  }
}

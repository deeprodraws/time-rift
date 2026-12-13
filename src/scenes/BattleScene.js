// The fight screen. This scene is presentation only: it listens to the session
// for what happened and tells the session what the local player did.

import { W, H, BOX, CLASSES, BALANCE as B } from '../config.js';
import { fitCamera } from '../core/pixel.js';
import { txt, Bar, burst, floatText } from '../core/ui.js';
import { sfx } from '../core/sfx.js';
import { music } from '../core/music.js';
import { createSession } from '../net/index.js';
import { QuestionDeck } from '../data/QuestionDeck.js';
import { describeItem } from '../data/chapters.js';
import { KnightGame } from '../minigames/KnightGame.js';
import { ArcherGame } from '../minigames/ArcherGame.js';
import { MageGame } from '../minigames/MageGame.js';
import { HealerGame } from '../minigames/HealerGame.js';
import { DodgePhase } from '../minigames/DodgePhase.js';

const GAMES = { knight: KnightGame, archer: ArcherGame, mage: MageGame, healer: HealerGame };
const BOSS_X = W / 2, BOSS_Y = 50;
const PHASE_TINT = [0xffffff, 0xffc79a, 0xff7a7a];
const PANEL = { w: 82, h: 78, slots: [[4, 104], [4, 188], [394, 104], [394, 188]] };

export default class BattleScene extends Phaser.Scene {
  constructor() { super('Battle'); }

  init(cfg) { this.cfg = cfg; }

  create() {
    fitCamera(this);
    const { chapter, players, localPlayerId } = this.cfg;
    this.me = localPlayerId;
    this.myCls = players.find(p => p.id === this.me).cls;
    this.kind = CLASSES[this.myCls].kind;
    this.ended = false;
    this.localDown = false;
    this.dirty = true;
    this.pendingDodge = null;

    this.session = createSession(this.cfg);
    this.session.start();

    this.buildBackdrop();
    this.buildBoss();
    this.buildPanels(players);
    this.buildBox();

    const ctx = {
      chapter,
      deck: new QuestionDeck(chapter[this.kind]),
      phase: () => this.session.state.boss.phase,
      timeScale: () => B.timeScale[this.session.state.boss.phase - 1],
      report: r => this.onReport(r)
    };
    this.minigame = new GAMES[this.myCls](this, BOX, ctx);
    this.dodge = new DodgePhase(this, BOX);

    this.bindSession();
    this.session.on('hostLeft', () => {
      if (this.ended) return;
      this.ended = true;
      this.dodge.stop();
      this.minigame.pause();
      music.stop();
      txt(this, BOX.x + BOX.w / 2, BOX.y + BOX.h / 2, 'The host left the room.', { ox: 0.5, oy: 0.5, color: '#ff6b6b' }).setDepth(30);
      this.time.delayedCall(2500, () => this.scene.start('Menu'));
    });
    this.input.keyboard.on('keydown', ev => {
      if (ev.key >= '1' && ev.key <= '9') this.minigame.onKey(Number(ev.key));
    });
    this.events.once('shutdown', () => {
      this.session.destroy();
      this.minigame.destroy();
    });

    music.play('battle');

    // Short intro, then go.
    const intro = txt(this, BOX.x + BOX.w / 2, BOX.y + BOX.h / 2, this.session.state.boss.name + '\ntears through time!', { ox: 0.5, oy: 0.5, align: 'center' }).setDepth(30);
    this.time.delayedCall(1400, () => {
      intro.destroy();
      if (!this.ended) this.minigame.start();
    });
  }

  // ---------- layout ----------

  buildBackdrop() {
    const g = this.add.graphics().setDepth(-10);
    g.fillStyle(0x120c24, 1).fillRect(0, 0, W, 100);
    g.fillStyle(0x0b0816, 1).fillRect(0, 100, W, H - 100);
    for (let i = 0; i < 60; i++) {
      g.fillStyle(Phaser.Utils.Array.GetRandom([0x3a2d6a, 0x7b3fe4, 0xc9b8ff]), 1);
      g.fillRect(Phaser.Math.Between(0, W), Phaser.Math.Between(0, 98), 1, 1);
    }
    // The rift behind the boss.
    [[70, 0x1c1236], [54, 0x2a1b52], [40, 0x3a2470]].forEach(([r, c]) => {
      g.fillStyle(c, 1).fillEllipse(BOSS_X, BOSS_Y, r * 2.2, r * 1.1);
    });
    g.fillStyle(0x3a2d6a, 1).fillRect(0, 100, W, 1);
  }

  buildBoss() {
    const boss = this.session.state.boss;
    const key = this.cfg.chapter.boss && this.textures.exists(this.cfg.chapter.boss.sprite) ? this.cfg.chapter.boss.sprite : 'boss';
    this.boss = this.add.image(BOSS_X, BOSS_Y, key).setDepth(5);
    this.bossBob = this.tweens.add({ targets: this.boss, y: BOSS_Y + 3, duration: 1100, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });

    txt(this, BOSS_X, 1, boss.name.toUpperCase(), { ox: 0.5, color: '#ffffff' }).setDepth(6);
    this.phaseText = txt(this, 300, 30, 'PHASE 1/3', { color: '#c9b8ff' });
    this.hpBar = new Bar(this, 140, 86, 200, 6, 0xe35d5d);
    this.hpText = txt(this, 345, 81, '', { color: '#ff8a8a' });
    txt(this, 136, 86, 'COMBO', { ox: 1, color: '#ffd75e' });
    this.comboBar = new Bar(this, 140, 95, 200, 4, 0xffd75e);
    this.comboBar.set(this.session.state.combo / B.comboMax);
    txt(this, 4, 1, 'M: mute', { color: '#6d6796' });
  }

  buildPanels(players) {
    const ordered = [players.find(p => p.id === this.me), ...players.filter(p => p.id !== this.me)];
    this.panels = {};
    ordered.forEach((p, i) => {
      const [x, y] = PANEL.slots[i];
      const c = CLASSES[p.cls];
      const mine = p.id === this.me;
      const bg = this.add.rectangle(x, y, PANEL.w, PANEL.h, 0x14102a).setOrigin(0).setStrokeStyle(mine ? 2 : 1, mine ? 0xffffff : 0x4a4270);
      const sprite = this.add.image(x + 18, y + 21, p.cls).setScale(2);
      txt(this, x + 38, y + 2, p.name, { color: '#ffffff' });
      txt(this, x + 38, y + 15, c.name, { color: c.css });
      const hp = new Bar(this, x + 5, y + 42, PANEL.w - 10, 6, 0x4fd66b);
      const stats = txt(this, x + 5, y + 49, '', { color: '#9c96c8' });
      const streak = txt(this, x + 5, y + 61, '', { color: '#ffd75e' });
      const down = txt(this, x + PANEL.w / 2, y + 21, 'DOWN', { ox: 0.5, oy: 0.5, color: '#ff6b6b' }).setVisible(false);
      this.panels[p.id] = { x, y, cx: x + 18, cy: y + 21, bg, sprite, hp, stats, streak, down, cls: p.cls, base: mine ? 0xffffff : 0x4a4270, mine };
    });
  }

  buildBox() {
    this.add.rectangle(BOX.x, BOX.y, BOX.w, BOX.h, 0x000000).setOrigin(0).setStrokeStyle(2, 0xffffff).setDepth(1);
    this.downText = txt(this, BOX.x + BOX.w / 2, BOX.y + BOX.h / 2, 'YOU ARE DOWN!\nHold on, reviving...', { ox: 0.5, oy: 0.5, align: 'center', color: '#ff6b6b' }).setDepth(30).setVisible(false);
  }

  // ---------- local player -> session ----------

  onReport({ correct, entry, power }) {
    if (this.ended) return;
    const d = describeItem(this.kind, entry.it);
    this.session.send({ type: 'answer', correct, kind: this.kind, label: d.label, detail: d.detail, power });
    if (correct) {
      sfx.play(this.myCls === 'healer' ? 'heal' : 'ok');
    } else {
      sfx.play('bad');
      // Leave the right answer highlighted for a moment, then dodge.
      this.pendingDodge = this.time.delayedCall(650, () => this.beginDodge(d.reveal));
    }
  }

  beginDodge(reveal) {
    this.pendingDodge = null;
    if (this.ended || this.localDown) return;
    this.minigame.pause();
    this.dodge.start({
      phase: this.session.state.boss.phase,
      reveal,
      onHit: () => {
        sfx.play('hit');
        this.cameras.main.shake(120, 0.004);
        this.session.send({ type: 'hit', dmg: B.bulletDamage });
      },
      onDone: () => { if (!this.ended && !this.localDown) this.minigame.resume(); }
    });
  }

  // ---------- session -> screen ----------

  bindSession() {
    const s = this.session;
    s.on('state', () => { this.dirty = true; });
    s.on('combo', () => { this.dirty = true; });

    s.on('answer', ({ playerId, correct }) => this.flashPanel(playerId, correct ? 0x4fd66b : 0xff6b6b));

    s.on('bossDamaged', ({ amount, super: isSuper }) => {
      this.boss.setTintFill(0xffffff);
      this.time.delayedCall(70, () => this.restoreBossTint());
      floatText(this, BOSS_X + Phaser.Math.Between(-30, 30), BOSS_Y + Phaser.Math.Between(-14, 10), '-' + amount, isSuper ? '#ffd75e' : '#ffffff');
    });

    s.on('heal', ({ amount }) => {
      Object.values(this.panels).forEach(p => floatText(this, p.x + PANEL.w - 16, p.y + 30, '+' + amount, '#7dff9a'));
    });

    s.on('playerHit', ({ playerId, amount, source }) => {
      const p = this.panels[playerId];
      this.flashPanel(playerId, 0xff6b6b);
      if (source !== 'bullet') floatText(this, p.x + PANEL.w - 16, p.y + 30, '-' + amount, '#ff8a8a');
    });

    s.on('playerDown', ({ playerId }) => {
      const p = this.panels[playerId];
      p.down.setVisible(true);
      p.sprite.setAlpha(0.25);
      if (playerId !== this.me) return;
      this.localDown = true;
      if (this.pendingDodge) { this.pendingDodge.remove(); this.pendingDodge = null; }
      this.dodge.stop();
      this.minigame.pause();
      this.downText.setVisible(true);
    });

    s.on('playerRevive', ({ playerId }) => {
      const p = this.panels[playerId];
      p.down.setVisible(false);
      p.sprite.setAlpha(1);
      if (playerId !== this.me) return;
      this.localDown = false;
      this.downText.setVisible(false);
      if (!this.ended) this.minigame.resume();
    });

    s.on('bossPulse', () => this.playPulse());
    s.on('super', () => this.playSuper());
    s.on('phase', ({ phase }) => this.playPhase(phase));
    s.on('end', data => this.finish(data));
  }

  restoreBossTint() {
    if (!this.boss.active) return;
    this.boss.clearTint();
    this.boss.setTint(PHASE_TINT[this.session.state.boss.phase - 1]);
  }

  flashPanel(id, color) {
    const p = this.panels[id];
    if (!p) return;
    p.bg.setStrokeStyle(2, color);
    this.time.delayedCall(220, () => { if (p.bg.active) p.bg.setStrokeStyle(p.mine ? 2 : 1, p.base); });
  }

  refresh() {
    const st = this.session.state;
    this.hpBar.set(st.boss.hp / st.boss.maxHp);
    this.hpText.setText(String(st.boss.hp));
    this.comboBar.set(st.combo / B.comboMax);
    st.order.forEach(id => {
      const pl = st.players[id], p = this.panels[id];
      const f = pl.hp / pl.maxHp;
      p.hp.set(f).setColor(f > 0.5 ? 0x4fd66b : f > 0.25 ? 0xffd75e : 0xff6b6b);
      p.stats.setText(`HP ${pl.hp}  ${pl.correct}/${pl.total}`);
      p.streak.setText(pl.streak >= 2 ? 'streak x' + pl.streak : '');
    });
  }

  playPulse() {
    sfx.play('pulse');
    const ring = this.add.circle(BOSS_X, BOSS_Y, 20).setStrokeStyle(2, 0x7b3fe4).setDepth(4);
    this.tweens.add({ targets: ring, scale: 9, alpha: 0, duration: 500, onComplete: () => ring.destroy() });
    this.tweens.add({ targets: this.boss, scale: 1.15, duration: 110, yoyo: true });
    this.cameras.main.shake(160, 0.003);
  }

  playSuper() {
    sfx.play('super');
    this.cameras.main.flash(260, 255, 240, 180);
    this.cameras.main.shake(500, 0.008);
    const t = txt(this, BOSS_X, BOSS_Y, 'TIME BREAK!', { title: true, size: 16, ox: 0.5, oy: 0.5, color: '#ffd75e' }).setDepth(70).setScale(0.2);
    this.tweens.add({ targets: t, scale: 1, duration: 280, ease: 'Back.easeOut' });
    this.tweens.add({ targets: t, alpha: 0, delay: 1000, duration: 300, onComplete: () => t.destroy() });
    // Every hero dashes into the boss.
    Object.values(this.panels).forEach((p, i) => {
      const dash = this.add.image(p.cx, p.cy, p.cls).setScale(2).setDepth(65);
      this.tweens.add({
        targets: dash, x: BOSS_X + (i - 1.5) * 12, y: BOSS_Y, duration: 260, delay: i * 80, ease: 'Quad.easeIn',
        onComplete: () => { burst(this, dash.x, dash.y, CLASSES[p.cls].color, 10, 44); dash.destroy(); }
      });
    });
  }

  playPhase(phase) {
    sfx.play('phase');
    music.setRate(1 + (phase - 1) * 0.08);
    this.phaseText.setText(`PHASE ${phase}/3`);
    this.restoreBossTint();
    this.bossBob.timeScale = 1 + (phase - 1) * 0.6;
    this.cameras.main.shake(400, 0.006);
    const t = txt(this, 72, 52, `PHASE ${phase}\n\nFASTER!`, { title: true, size: 8, ox: 0.5, oy: 0.5, align: 'center', color: '#ff8a8a' }).setDepth(70);
    this.tweens.add({ targets: t, alpha: 0, delay: 1200, duration: 400, onComplete: () => t.destroy() });
  }

  finish({ result, summary }) {
    if (this.ended) return;
    this.ended = true;
    if (this.pendingDodge) this.pendingDodge.remove();
    this.dodge.stop();
    this.minigame.pause();
    this.downText.setVisible(false);
    this.dirty = true;
    const won = result === 'won';
    if (won) {
      this.bossBob.stop();
      burst(this, BOSS_X, BOSS_Y, 0xffd75e, 24, 70);
      this.tweens.add({ targets: this.boss, alpha: 0, angle: 90, scale: 0.2, duration: 1200 });
    }
    txt(this, BOX.x + BOX.w / 2, BOX.y + BOX.h / 2, won ? 'THE RIFT IS SEALED!' : 'THE TEAM HAS FALLEN...', { ox: 0.5, oy: 0.5, color: won ? '#ffd75e' : '#ff6b6b' }).setDepth(30);
    music.stop();
    const results = { key: 'Results', data: { summary, cfg: this.cfg } };
    const outro = won && this.cfg.story && this.cfg.chapter.cutscenes && this.cfg.chapter.cutscenes.outro;
    this.time.delayedCall(1900, () => {
      if (outro) this.scene.start('Cutscene', { shots: outro, music: this.cfg.chapter.storyMusic, next: results });
      else this.scene.start(results.key, results.data);
    });
  }

  update(time, delta) {
    const dt = Math.min(delta, 100);   // a hidden tab must not fast-forward the timers
    if (!this.ended) this.session.update(Date.now());
    this.minigame.update(dt);
    this.dodge.update(dt);
    if (this.dirty) { this.dirty = false; this.refresh(); }
  }
}

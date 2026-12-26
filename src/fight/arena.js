// The shared action arena for chapter bosses: you sail or run about, dodge what
// the boss telegraphs, and strike where it is open. A chapter supplies a script
// (chapter.code.arena) with its own boss and the one rule that history gives it.
// This scene supplies movement, the dash, your shot, hearts, the boss's health,
// cannon fire and the ending.
//
// Script:  { name, phases, home, area: {top, bottom}, winTitle, recap, lost, wonLine(time),
//            paint(G), start(G), demo(G, done), update(G, dt), targets(G), hit(G, target),
//            nextPhase(G), finale(G, done) }
// Each phase has its own health bar, and a lost fight restarts at that phase.
// A target is { x, y, open }. Solo only for now. Rooms still use BattleScene.

import { W, H, CLASSES } from '../config.js';
import { fitCamera } from '../core/pixel.js';
import { txt, button, Bar, burst } from '../core/ui.js';
import { sfx } from '../core/sfx.js';
import { music } from '../core/music.js';
import { stageFor } from '../core/anime.js';
import { sheetFor, heroFrame, dirOf, DIR_SOUTH } from '../core/heroanim.js';
import { testOn, skipButton } from '../core/testmode.js';
import { sealRift, SEAL_MS } from './riftseal.js';
import { heroKey, myTone } from '../core/skin.js';

const SPEED = 105, DASH_SPEED = 390, DASH_MS = 170, DASH_COOL = 900, SHOT_COOL = 420, REACH = 130;
const SHOT = { knight: 0xff8a8a, archer: 0x8fe88f, mage: 0x9cc4ff, healer: 0xffe27a };

export default class ArenaScene extends Phaser.Scene {
  constructor() { super('Arena'); }

  init(cfg) { this.cfg = cfg; this.script = cfg.chapter.code.arena; }

  create() {
    fitCamera(this);
    const S = this.script;
    const me = this.cfg.players.find(p => p.id === this.cfg.localPlayerId);
    this.cls = me.cls;
    this.clock = 0;
    this.hearts = 5;
    this.hp = 100;
    this.phase = this.cfg.bossPhase || 1;
    this.over = false;
    this.frozen = true;
    this.safeFor = 0; this.dashFor = 0; this.dashCool = 0; this.shotCool = 0;
    this.shells = [];
    this.hits = 0;
    this.startedAt = Date.now();

    this.A = stageFor(this, this.add.layer());
    S.paint(this);
    this.buildHero();
    this.buildHud();
    this.buildInput();
    S.start(this);

    if (testOn()) skipButton(this, null, () => this.end(true), 'WIN >>', W - 72, 28);
    this.events.once('shutdown', () => this.A.destroy());
    music.play('battle');
    // Controls only. The boss shows its own trick.
    this.banner(S.name, 'Move: WASD, arrows or click.   Fire: SPACE.   Dash: E or SHIFT.', () => {
      this.demo();
    });
  }

  // The boss shows each new trick before you have to use it.
  demo() {
    this.frozen = true;
    this.target = null;
    this.demoing = true;   // you can already steer while the boss shows its trick (no firing, no damage)
    // A label, so it is clear that the wait is on purpose and that you can already move.
    const back = this.add.rectangle(W / 2, 36, 330, 20, 0x140f26, 0.97).setStrokeStyle(1, 0xffd75e);
    const label = txt(this, W / 2, 36, `WATCH: ${this.script.name} shows its trick.  Move now, fire in a moment`, { size: 12, ox: 0.5, oy: 0.5, color: '#ffd75e' });
    const note = this.add.container(0, 0, [back, label]).setDepth(455);
    this.tweens.add({ targets: note, alpha: 0.8, duration: 600, yoyo: true, repeat: -1 });
    this.script.demo(this, () => {
      this.demoing = false; this.frozen = false;
      note.destroy(true);
      const go = txt(this, W / 2, 36, 'GO!', { title: true, size: 12, ox: 0.5, oy: 0.5, color: '#7ad65a' }).setDepth(455);
      this.tweens.add({ targets: go, alpha: 0, y: 28, duration: 700, onComplete: () => go.destroy() });
    });
  }

  clearShells() {
    this.shells.forEach(s => { s.ball.destroy(); s.g.destroy(); });
    this.shells = [];
  }

  // Phase beaten: a breather, two hearts back, a fresh bar.
  nextPhase() {
    this.phase++;
    this.clearShells();
    this.hp = 100;
    this.hpBar.set(1);
    this.hearts = Math.min(5, this.hearts + 2);
    this.drawHearts();
    this.showPips();
    this.frozen = true;
    this.safeFor = 1500;
    sfx.play('boom');
    this.cameras.main.flash(350, 255, 240, 200);
    this.cameras.main.shake(400, 0.008);
    sfx.play('bossPhase');
    this.script.nextPhase(this);
    this.demo();
  }

  showPips() {
    this.pips.forEach((p, i) => p.setFillStyle(i < this.phase ? 0xffd75e : 0x3a2440));
  }

  drawHearts() {
    this.heartIcons.forEach((h, i) => h.setFillStyle(i < this.hearts ? 0xff5a6a : 0x3a2440));
  }

  // ---------- building ----------

  buildHero() {
    const { x, y } = this.script.home;
    const mine = heroKey(this, this.cls, myTone());
    const sheet = sheetFor(this, mine);
    const key = sheet || mine;
    this.sheet = !!sheet;
    this.rider = this.add.sprite(0, 3, key, sheet ? heroFrame(DIR_SOUTH, 0) : 0).setOrigin(0.5, 1);
    if (this.rider.height > 34) this.rider.setScale(30 / this.rider.height);
    const hull = this.add.image(0, 5, this.A.bake('arena_skiff', 30, 14, c => {
      c.fillStyle = '#8a5030'; c.beginPath(); c.moveTo(1, 3); c.lineTo(29, 3); c.lineTo(23, 12); c.lineTo(7, 12); c.fill();
      c.fillStyle = '#d8a050'; c.fillRect(1, 3, 28, 2);
      c.fillStyle = '#5e3020'; c.fillRect(5, 9, 20, 3);
    }, { outline: true }));
    this.hero = this.add.container(x, y, [this.add.ellipse(0, 9, 32, 9, 0x04202c, 0.45), this.rider, hull]).setDepth(y);
    this.target = null;
    this.walk = 0;
    this.dir = DIR_SOUTH;
    this.face = { x: 0, y: -1 };
  }

  buildHud() {
    this.add.rectangle(0, 0, W, 20, 0x140f26, 0.94).setOrigin(0).setDepth(420);
    txt(this, 6, 2, this.script.name, { size: 16, color: '#ffd75e' }).setDepth(421);
    this.hpBar = new Bar(this, 176, 6, 148, 8, 0xe0503c).setDepth(421).set(1);
    this.pips = Array.from({ length: this.script.phases }, (_, i) => this.add.rectangle(336 + i * 11, 10, 7, 7, 0x3a2440).setAngle(45).setStrokeStyle(1, 0xffd75e).setDepth(421));
    this.showPips();
    this.heartIcons = [0, 1, 2, 3, 4].map(i => this.add.rectangle(378 + i * 12, 10, 8, 8, 0xff5a6a).setStrokeStyle(1, 0xffffff).setDepth(421));
    button(this, W - 150, H - 22, 72, 18, 'FIRE', () => this.shoot()).setDepth(430);
    button(this, W - 74, H - 22, 68, 18, 'DASH', () => this.dash()).setDepth(430);
  }

  buildInput() {
    this.keys = this.input.keyboard.addKeys('W,A,S,D,UP,DOWN,LEFT,RIGHT,SPACE');
    this.input.keyboard.on('keydown-E', () => this.dash());
    this.input.keyboard.on('keydown-SHIFT', () => this.dash());
    this.input.on('pointerdown', (p, over) => {
      if (over.length || (this.frozen && !this.demoing) || this.over || p.button > 0 || p.worldY < 22) return;
      this.target = { x: p.worldX, y: p.worldY };
    });
  }

  // ---------- what scripts use ----------

  // A card. The fight waits, as long as the player needs, until a click or key.
  banner(title, sub, then) {
    this.frozen = true;
    this.target = null;
    const a = txt(this, W / 2, 0, title, { title: true, size: 12, ox: 0.5, color: '#ffd75e' });
    const b = txt(this, W / 2, 0, sub, { size: 16, ox: 0.5, wrap: 440, align: 'center' });
    const h = b.height + 58, top = Math.round((H - h) / 2);
    a.y = top + 10; b.y = top + 30;
    const back = this.add.rectangle(W / 2, H / 2, W - 8, h, 0x140f26, 0.97).setStrokeStyle(1, 0xffd75e);
    const c = txt(this, W / 2, top + h - 12, 'Click or press a key to go on', { size: 12, ox: 0.5, oy: 0.5, color: '#9c96c8' });
    const box = this.add.container(0, 0, [back, a, b, c]).setDepth(460);
    const born = this.time.now;
    let gone = false;
    const skip = () => {
      if (gone || this.time.now - born < 600) return;
      gone = true;
      this.input.off('pointerdown', skip); this.input.keyboard.off('keydown', skip);
      box.destroy(true);
      this.time.delayedCall(0, then);
    };
    this.input.on('pointerdown', skip);
    this.input.keyboard.on('keydown', skip);
  }

  // A cannon shot: a red line warns where it will land, then the ball flies.
  shell(fx, fy, x, y, warn = 800) {
    const g = this.add.graphics().setDepth(2);
    g.lineStyle(1, 0xff6a50, 0.7).lineBetween(fx, fy, x, y);
    g.lineStyle(2, 0xff6a50, 1).strokeEllipse(x, y, 28, 15);
    const ball = this.add.circle(fx, fy, 3, 0x1a1420).setDepth(410).setVisible(false);
    this.shells.push({ fx, fy, x, y, left: warn, fly: 320, ball, g });
  }

  hurt() {
    if (this.frozen || this.safeFor > 0 || this.dashFor > 0 || this.over) return;
    this.safeFor = 1200;
    this.hearts--;
    sfx.play('hurt');
    this.cameras.main.shake(180, 0.009);
    this.drawHearts();
    if (this.hearts <= 0) this.end(false);
  }

  damage(n) {
    if (this.over) return;
    this.hp = Math.max(0, this.hp - n);
    this.hpBar.set(this.hp / 100);
    if (this.hp > 0) return;
    if (this.phase < this.script.phases) this.nextPhase();
    else this.end(true);
  }

  // ---------- your moves ----------

  dash() {
    if (this.frozen || this.over || this.dashCool > 0) return;
    this.dashFor = DASH_MS;
    this.dashCool = DASH_COOL;
    sfx.play('zip');
  }

  shoot() {
    if (this.frozen || this.over || this.shotCool > 0) return;
    this.shotCool = SHOT_COOL;
    const from = { x: this.hero.x, y: this.hero.y - 14 };
    const near = this.script.targets(this)
      .map(t => ({ t, d: Math.hypot(t.x - from.x, t.y - from.y) }))
      .filter(o => o.d <= REACH).sort((a, b) => (b.t.open - a.t.open) || a.d - b.d)[0];
    const to = near ? near.t : { x: from.x + this.face.x * REACH * 0.7, y: from.y + this.face.y * REACH * 0.7 };
    const shot = this.add.rectangle(from.x, from.y, 7, 3, SHOT[this.cls]).setStrokeStyle(1, 0x2a1420).setDepth(410);
    shot.rotation = Math.atan2(to.y - from.y, to.x - from.x);
    sfx.play('shot');
    this.tweens.add({
      targets: shot, x: to.x, y: to.y, duration: 140,
      onComplete: () => { shot.destroy(); if (near && !this.over && !this.frozen) { this.hits++; this.script.hit(this, near.t); } }
    });
  }

  // ---------- the loop ----------

  update(time, delta) {
    const dt = Math.min(delta, 50);
    this.clock += dt;
    this.A.beat(this.clock);
    if (this.over) return;
    this.safeFor -= dt; this.dashFor -= dt; this.dashCool -= dt; this.shotCool -= dt;
    if (this.demoing && this.frozen) this.move(dt);
    if (!this.frozen) {
      this.move(dt);
      if (this.keys.SPACE.isDown) this.shoot();
      this.fire(dt);
      this.script.update(this, dt);
    }
    this.hero.setAlpha(this.safeFor > 0 && Math.floor(time / 90) % 2 ? 0.4 : 1);
  }

  move(dt) {
    const k = this.keys;
    let dx = (k.D.isDown || k.RIGHT.isDown ? 1 : 0) - (k.A.isDown || k.LEFT.isDown ? 1 : 0);
    let dy = (k.S.isDown || k.DOWN.isDown ? 1 : 0) - (k.W.isDown || k.UP.isDown ? 1 : 0);
    if (dx || dy) this.target = null;
    else if (this.target) {
      dx = this.target.x - this.hero.x; dy = this.target.y - this.hero.y;
      if (Math.hypot(dx, dy) < 4) { this.target = null; dx = dy = 0; }
    }
    let d = Math.hypot(dx, dy);
    if (d) { this.face = { x: dx / d, y: dy / d }; this.walk += dt; this.dir = dirOf(dx, dy); }
    else this.walk = 0;
    const dashing = this.dashFor > 0;
    if (dashing && !d) { dx = this.face.x; dy = this.face.y; d = 1; }
    if (d) {
      const step = (dashing ? DASH_SPEED : SPEED) * dt / 1000;
      const { top, bottom } = this.script.area;
      this.hero.x = Phaser.Math.Clamp(this.hero.x + dx / d * step, 16, W - 16);
      this.hero.y = Phaser.Math.Clamp(this.hero.y + dy / d * step, top, bottom);
    }
    if (dashing && Math.random() < 0.6) burst(this, this.hero.x, this.hero.y + 8, 0xd8fbf4, 2, 10);
    this.hero.setDepth(this.hero.y);
    if (this.sheet) this.rider.setFrame(heroFrame(this.dir, this.walk));
  }

  fire(dt) {
    this.shells = this.shells.filter(s => {
      if (s.left > 0) {
        s.left -= dt;
        s.g.setAlpha(Math.floor(s.left / 90) % 2 ? 0.55 : 1);
        if (s.left <= 0) { s.ball.setVisible(true); sfx.play('cannon'); }
        return true;
      }
      s.fly -= dt;
      const k = 1 - Math.max(0, s.fly) / 320;
      s.ball.setPosition(s.fx + (s.x - s.fx) * k, s.fy + (s.y - s.fy) * k - Math.sin(k * Math.PI) * 26);
      if (s.fly > 0) return true;
      burst(this, s.x, s.y, 0xd8fbf4, 14, 24);
      sfx.play('splash');
      s.ball.destroy(); s.g.destroy();
      if (Math.hypot(this.hero.x - s.x, (this.hero.y - s.y) * 1.7) < 17) this.hurt();
      return false;
    });
  }

  // ---------- the ending ----------

  end(won) {
    if (this.over) return;
    this.over = true;
    this.clearShells();
    music.stop();
    // The recap is where the history gets its name: after you have done it.
    const S = this.script;
    const show = () => { if (won) this.winTune(); this.banner(won ? S.winTitle : 'SUNK', won ? S.recap : S.lost, () => this.leave(won)); };
    if (!won) return show();
    S.finale(this, () => {
      sealRift(this, this.add.layer().setDepth(440), S.bossAt.x, S.bossAt.y, {
        size: 1.4,
        shake: (p, ms) => this.cameras.main.shake(ms, p * 0.004),
        flash: (c, a, ms) => this.cameras.main.flash(ms, 201, 184, 255)
      });
      this.time.delayedCall(SEAL_MS + 400, show);
    });
  }

  // The boss-win music: "Victory Fanfare Short" from OpenGameArt (CC0, public domain). Plays once.
  winTune() {
    if (sfx.isMuted()) return;
    try {
      const a = this.tune = new Audio('assets/sfx/win-short.mp3');
      a.volume = 0.4;
      a.play().catch(() => {});
    } catch (e) { /* audio is optional */ }
  }

  fadeWinTune() {
    const a = this.tune;
    if (!a) return;
    this.tune = null;
    const t = setInterval(() => { a.volume = Math.max(0, a.volume - 0.03); if (a.volume <= 0) { clearInterval(t); a.pause(); } }, 40);
  }

  leave(won) {
    this.fadeWinTune();
    this.cfg.bossPhase = won ? 0 : this.phase;
    const secs = Math.round((Date.now() - this.startedAt) / 1000);
    const time = `${Math.floor(secs / 60)}:${String(secs % 60).padStart(2, '0')}`;
    const rows = [['YOU', CLASSES[this.cls].name, String(this.hits), String(5 - this.hearts), time]];
    const summary = {
      result: won ? 'won' : 'lost', bossName: this.script.name, bossHpLeft: this.hp / 100,
      durationMs: secs * 1000, supers: 0, players: [], missed: [],
      table: { heads: ['PLAYER', 'CLASS', 'HITS', 'DAMAGE TAKEN', 'TIME'], rows },
      sub: won ? this.script.wonLine(time) : this.script.lost
    };
    const results = { key: 'Results', data: { summary, cfg: this.cfg } };
    const outro = won && this.cfg.story && this.cfg.chapter.cutscenes && this.cfg.chapter.cutscenes.outro;
    sfx.play('arrive');
    if (outro) this.scene.start('Cutscene', { shots: outro, music: this.cfg.chapter.storyMusic, next: results });
    else this.scene.start(results.key, results.data);
  }
}

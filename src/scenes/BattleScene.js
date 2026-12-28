// The fight screen. This scene is presentation only: it listens to the session
// for what happened and tells the session what the local player did.
//
// The fight happens side-on on a painted stage (src/fight/stage.js): the
// heroes on the left, the boss on the right, each boss in its own place from
// its chapter. Each phase plays by its own rules (src/net/Mechanics.js) and
// the screen shows them: a ward round the boss, a charge coming in, helpers in
// front of the boss, a spreading danger, or the boss opening up. Every so often
// a History Strike asks the whole team one textbook question.

import { hasBossFight } from '../bossfight/index.js';
import { roomEmotes } from '../net/Emotes.js';
import { testOn, skipButton } from '../core/testmode.js';
import { W, H, BOX, CLASSES, BALANCE as B } from '../config.js';
import { fitCamera } from '../core/pixel.js';
import { txt, Bar, burst, floatText } from '../core/ui.js';
import { sfx } from '../core/sfx.js';
import { music } from '../core/music.js';
import { sheetFor } from '../core/heroanim.js';
import { createSession } from '../net/index.js';
import { QuestionDeck } from '../data/QuestionDeck.js';
import { describeItem } from '../data/chapters.js';
import { KnightGame } from '../minigames/KnightGame.js';
import { ArcherGame } from '../minigames/ArcherGame.js';
import { MageGame } from '../minigames/MageGame.js';
import { HealerGame } from '../minigames/HealerGame.js';
import { DodgePhase } from '../minigames/DodgePhase.js';
import { Stage, FEET_Y } from '../fight/stage.js';
import { paintFoes } from '../fight/sprites.js';
import { bossDef } from '../fight/bosses.js';
import { sealRift, SEAL_MS } from '../fight/riftseal.js';
import { heroKey, faceKey } from '../core/skin.js';
import { progressHook } from '../progress/hooks.js';

const GAMES = { knight: KnightGame, archer: ArcherGame, mage: MageGame, healer: HealerGame };
const BOSS_X = 380, BOSS_FEET = FEET_Y + 2;
const HERO_X = [150, 124, 98, 72];          // the local player stands in front
const ADD_X = [312, 290, 268];
const CHARGE_END = 176;                       // where a charge reaches the heroes
const PHASE_TINT = [0xffffff, 0xffd0b0, 0xff9a8a];
const PANEL = { w: 82, h: 78, slots: [[4, 104], [4, 188], [394, 104], [394, 188]] };
const BLOW = { knight: 'sword', archer: 'arrow', mage: 'spell', healer: 'holy' };   // each hero's sound
const SHOT = { knight: 0xff8a8a, archer: 0x8fe88f, mage: 0x9cc4ff, healer: 0xffe27a };

// The boss question covers the whole bottom row while it is open, so four long answers stay readable.
const RIFT = { x: 4, y: BOX.y, w: W - 8, h: BOX.h };

export default class BattleScene extends Phaser.Scene {
  constructor() { super('Battle'); }

  init(cfg) { this.cfg = cfg; }

  create() {
    if (!this.cfg.review && hasBossFight(this.cfg.chapter.id)) { this.scene.start('BossFight', this.cfg); return; }
    // A chapter can bring its own boss arena. Rooms still use this screen.
    if (this.cfg.mode === 'local' && !this.cfg.review && this.cfg.chapter.code && this.cfg.chapter.code.arena) { this.scene.start('Arena', this.cfg); return; }
    fitCamera(this);
    const { chapter, players, localPlayerId } = this.cfg;
    this.me = localPlayerId;
    this.myCls = players.find(p => p.id === this.me).cls;
    this.kind = CLASSES[this.myCls].kind;
    this.ended = false;
    this.localDown = false;
    this.dirty = true;
    this.pendingDodge = null;
    this.rift = null;
    this.def = bossDef(chapter);

    this.session = createSession(this.cfg);
    this.session.start();

    paintFoes(this);
    this.stage = new Stage(this, this.def ? this.def.theme : 'rift', { depth: -10 });
    this.buildBoss();
    this.buildHeroes(players);
    this.buildHud();
    this.buildPanels(players);
    this.buildBox();
    this.mechView = { kind: null, objs: [], foes: [] };

    const ctx = {
      chapter,
      deck: new QuestionDeck(chapter[this.kind]),
      phase: () => this.session.state.boss.phase,
      timeScale: () => B.timeScale[this.session.state.boss.phase - 1],
      report: r => this.onReport(r)
    };
    this.minigame = new GAMES[this.myCls](this, BOX, ctx);
    this.dodge = new DodgePhase(this, BOX);
    if (testOn() && this.cfg.mode === 'local') skipButton(this, null, () => this.session.send({ type: 'testwin' }), 'WIN >>', W - 74, 4);

    this.bindSession();
    // In a room: emotes, shown over each player's card.
    if (this.cfg.room) roomEmotes(this, this.cfg.room, { x: W - 22, y: 34, place: uid => this.panels[uid] && { x: this.panels[uid].cx + 20, y: this.panels[uid].y + 6 } });
    const room = this.cfg.room;
    const hostLeft = () => {
      if (this.ended) return;
      this.ended = true;
      this.dodge.stop();
      this.minigame.pause();
      this.closeRift();
      music.stop();
      txt(this, BOX.x + BOX.w / 2, BOX.y + BOX.h / 2, 'The host left the room.', { ox: 0.5, oy: 0.5, color: '#ff6b6b' }).setDepth(30);
      this.time.delayedCall(2500, () => { sfx.play('exit'); room.leave(); this.scene.start('Menu'); });
    };
    // The host left: whoever takes over runs the same fight from where it was.
    const newHost = () => {
      if (this.ended || !room.meta.roster) return;
      const resume = room.meta.resume ? JSON.parse(room.meta.resume) : undefined;
      this.scene.restart({ ...this.cfg, players: room.roster(), resume });
    };
    if (room) {
      room.over = false;
      room.snapshot = () => this.session.state;
      room.on('closed', hostLeft).on('newhost', newHost);
      this.events.once('shutdown', () => { room.off('closed', hostLeft).off('newhost', newHost); });
    }
    this.input.keyboard.on('keydown', ev => {
      if (!(ev.key >= '1' && ev.key <= (this.cfg.room ? '4' : '9'))) return;   // in a room 5 to 0 are emotes
      if (this.rift) this.pickRift(Number(ev.key) - 1);
      else this.minigame.onKey(Number(ev.key));
    });
    this.events.once('shutdown', () => {
      this.session.destroy();
      this.minigame.destroy();
    });

    music.play('battle');
    if (this.session.state.mech) this.showMech(this.session.state.mech);

    // The boss walks in through the dust while the drums play.
    this.boss.x = W + 50;
    this.tweens.add({ targets: [this.boss, this.bossShadow, this.bossGlow], x: BOSS_X, duration: 1100, ease: 'Cubic.easeOut' });
    this.time.delayedCall(900, () => this.stage.dust(BOSS_X, BOSS_FEET, 10));
    this.introOn = true;
    this.stage.entrance({ title: this.session.state.boss.name, sub: this.def ? this.def.intro : 'It tears through time!', drums: false }, () => {
      this.introOn = false;
      if (this.ended) return;
      if (!this.rift) this.minigame.start();
      this.phaseCard(this.session.state.boss.phase);
    });
  }

  // ---------- layout ----------

  buildBoss() {
    const sprite = this.cfg.chapter.boss && this.cfg.chapter.boss.sprite;
    const key = sprite && this.textures.exists(sprite) ? sprite : 'boss';
    const frame = this.textures.get(key).getSourceImage();
    const scale = frame.height <= 40 ? 2 : 1;
    const A = this.stage.actors;
    this.bossShadow = this.add.ellipse(BOSS_X + 4, BOSS_FEET, 56 * scale * 0.8, 8, 0x1c1030, 0.45);
    this.bossGlow = this.stage.glowAt(BOSS_X, BOSS_FEET - 34, 0xb070ff, 3, 0.25);
    this.boss = this.add.image(BOSS_X, BOSS_FEET, key).setOrigin(0.5, 1).setScale(scale);
    A.add([this.bossShadow, this.boss]);
    this.bossTop = BOSS_FEET - frame.height * scale;
    this.bossMid = () => ({ x: this.boss.x - 6, y: BOSS_FEET - frame.height * scale * 0.5 });
    this.bossBob = this.tweens.add({ targets: this.boss, scaleY: scale * 1.03, duration: 1100, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
  }

  buildHeroes(players) {
    const ordered = [players.find(p => p.id === this.me), ...players.filter(p => p.id !== this.me)];
    this.heroes = {};
    ordered.forEach((p, i) => {
      const own = heroKey(this, p.cls, p.tone);
      const sheet = sheetFor(this, own);
      const key = sheet || own;
      const x = HERO_X[i], y = FEET_Y + (i % 2 ? -3 : 0);
      const shadow = this.add.ellipse(x + 2, y, 18, 4, 0x1c1030, 0.45);
      const s = this.add.sprite(x, y, key, sheet ? 0 : undefined).setOrigin(0.5, 1);
      if (!sheet && s.height < 24) s.setScale(2);
      this.stage.actors.addAt([shadow, s], 0);
      this.tweens.add({ targets: s, y: y - 1, duration: 520 + i * 60, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
      this.heroes[p.id] = { s, shadow, x, y, cls: p.cls };
    });
    if (this.heroes[this.me]) {
      const h = this.heroes[this.me];
      this.meMark = txt(this, h.x, h.y - 40, 'YOU', { ox: 0.5, color: '#ffffff' });
      this.stage.actors.add(this.meMark);
      this.tweens.add({ targets: this.meMark, y: h.y - 43, duration: 600, yoyo: true, repeat: -1 });
    }
  }

  buildHud() {
    const boss = this.session.state.boss;
    this.add.rectangle(0, 0, W, 32, 0x0a0612, 0.55).setOrigin(0).setDepth(20);
    txt(this, W / 2, 2, boss.name.toUpperCase(), { title: true, ox: 0.5, color: '#ffffff' }).setDepth(21);
    this.hpBar = new Bar(this, 130, 12, 220, 6, 0xe35d5d).setDepth(21);
    this.hpText = txt(this, 354, 7, '', { color: '#ff8a8a' }).setDepth(21);
    txt(this, 126, 18, 'COMBO', { ox: 1, color: '#ffd75e' }).setDepth(21);
    this.comboBar = new Bar(this, 130, 22, 220, 3, 0xffd75e).setDepth(21);
    this.comboBar.set(this.session.state.combo / B.comboMax);
    this.phaseText = txt(this, W - 4, 2, 'PHASE 1/3', { ox: 1, color: '#c9b8ff' }).setDepth(21);
    txt(this, 4, 2, 'M: mute', { color: '#8a84b0' }).setDepth(21);
    this.mechBand = this.add.rectangle(0, 32, W, 14, 0x0a0612, 0.5).setOrigin(0).setDepth(20);
    this.mechText = txt(this, W / 2, 31, '', { ox: 0.5, color: '#ffffff' }).setDepth(21);
  }

  buildPanels(players) {
    const ordered = [players.find(p => p.id === this.me), ...players.filter(p => p.id !== this.me)];
    this.panels = {};
    ordered.forEach((p, i) => {
      const [x, y] = PANEL.slots[i];
      const c = CLASSES[p.cls];
      const mine = p.id === this.me;
      const bg = this.add.rectangle(x, y, PANEL.w, PANEL.h, 0x14102a, 0.85).setOrigin(0).setStrokeStyle(mine ? 2 : 1, mine ? 0xffffff : 0x4a4270).setDepth(2);
      const sprite = this.add.image(x + 18, y + 21, faceKey(this, p.cls, p.tone)).setScale(2).setDepth(3);
      const name = txt(this, x + 38, y + 2, p.name, { color: '#ffffff' }).setDepth(3);
      const cls = txt(this, x + 38, y + 15, c.name, { color: c.css }).setDepth(3);
      const hp = new Bar(this, x + 5, y + 42, PANEL.w - 10, 6, 0x4fd66b).setDepth(3);
      const stats = txt(this, x + 5, y + 49, '', { color: '#9c96c8' }).setDepth(3);
      const streak = txt(this, x + 5, y + 61, '', { color: '#ffd75e' }).setDepth(3);
      const down = txt(this, x + PANEL.w / 2, y + 21, 'DOWN', { ox: 0.5, oy: 0.5, color: '#ff6b6b' }).setVisible(false).setDepth(4);
      this.panels[p.id] = { x, y, cx: x + 18, cy: y + 21, bg, sprite, hp, stats, streak, down, cls: p.cls, base: mine ? 0xffffff : 0x4a4270, mine, name, clsText: cls };
    });
  }

  buildBox() {
    this.add.rectangle(BOX.x, BOX.y, BOX.w, BOX.h, 0x05030a, 0.92).setOrigin(0).setStrokeStyle(2, 0xffffff).setDepth(1);
    this.downText = txt(this, BOX.x + BOX.w / 2, BOX.y + BOX.h / 2, 'YOU ARE DOWN!\nHold on, reviving...', { ox: 0.5, oy: 0.5, align: 'center', color: '#ff6b6b' }).setDepth(30).setVisible(false);
  }

  // ---------- local player -> session ----------

  onReport({ correct, entry, power }) {
    if (this.ended) return;
    const d = describeItem(this.kind, entry.it);
    progressHook('battleAnswer', this, { ok: correct, term: entry.it && entry.it.term, chapter: this.cfg.chapter && this.cfg.chapter.id });
    this.session.send({ type: 'answer', correct, kind: this.kind, label: d.label, detail: d.detail, power });
    if (correct) {
      sfx.play('ok');   // your hero's own blow follows (heroAttack)
    } else {
      sfx.play('bad');
      // Leave the right answer highlighted for a moment, then dodge.
      this.pendingDodge = this.time.delayedCall(650, () => this.beginDodge(d.reveal));
    }
  }

  beginDodge(reveal) {
    this.pendingDodge = null;
    if (this.ended || this.localDown || this.rift) return;
    this.minigame.pause();
    this.dodge.start({
      phase: this.session.state.boss.phase,
      reveal,
      onHit: () => {
        sfx.play('hurt');
        this.stage.shake(0.8, 120);
        this.session.send({ type: 'hit', dmg: B.bulletDamage });
      },
      onDone: () => { if (!this.ended && !this.localDown && !this.rift) this.minigame.resume(); }
    });
  }

  // ---------- History Strike ----------

  openRift({ id, prompt, options, ms }) {
    if (this.ended || this.localDown) return;
    this.closeRift();
    if (this.pendingDodge) { this.pendingDodge.remove(); this.pendingDodge = null; }
    this.dodge.stop();
    this.minigame.pause();
    sfx.play('strike');
    this.stage.flash(0xc9b8ff, 0.3, 200);
    const objs = [];
    const x0 = RIFT.x + 6, w = RIFT.w - 12;
    objs.push(this.add.rectangle(RIFT.x + 1, RIFT.y + 1, RIFT.w - 2, RIFT.h - 2, 0x1a0f30, 1).setOrigin(0).setDepth(40));
    objs.push(txt(this, RIFT.x + RIFT.w / 2, RIFT.y + 4, 'HISTORY STRIKE!', { title: true, ox: 0.5, color: '#ffd75e' }).setDepth(41));
    const q = txt(this, x0, RIFT.y + 16, prompt, { wrap: w, color: '#ffffff' }).setDepth(41);
    let size = 16;
    while (q.height > 54 && size > 11) q.setFontSize(--size);
    objs.push(q);
    const timer = this.add.rectangle(RIFT.x + 1, RIFT.y + RIFT.h - 4, RIFT.w - 2, 3, 0xffd75e).setOrigin(0).setDepth(41);
    objs.push(timer);
    this.tweens.add({ targets: timer, scaleX: 0, duration: ms || 12000 });
    const btns = [];
    let y = Math.max(RIFT.y + 34, q.y + q.height + 4);
    const room = (RIFT.y + RIFT.h - 7 - y) / options.length;
    options.forEach((opt, i) => {
      const hgt = Math.max(14, room - 2);   // rows share the room evenly, text centred in each
      const t = txt(this, x0 + 18, y + hgt / 2, opt, { wrap: w - 22, color: '#e8e0ff', oy: 0.5 }).setDepth(42);
      let s = 16;
      while (t.height > hgt - 2 && s > 10) t.setFontSize(--s);
      const r = this.add.rectangle(x0, y, w, hgt, 0x2a1d4a).setOrigin(0).setStrokeStyle(1, 0x7b3fe4).setDepth(41)
        .setInteractive({ useHandCursor: true }).on('pointerdown', () => this.pickRift(i));
      const k = txt(this, x0 + 3, y + hgt / 2, String(i + 1), { color: '#ffd75e', oy: 0.5 }).setDepth(42);
      objs.push(r, t, k);
      btns.push(r);
      y += hgt + 2;
    });
    this.rift = { id, objs, btns, picked: false };
  }

  pickRift(i) {
    const r = this.rift;
    if (!r || r.picked || i < 0 || i >= r.btns.length) return;
    r.picked = true;
    r.btns[i].setFillStyle(0x4a3a7a);
    this.session.send({ type: 'rift', id: r.id, pick: i });
  }

  riftFeedback(correct, answer) {
    const r = this.rift;
    if (!r) return;
    if (answer != null && r.btns[answer]) r.btns[answer].setStrokeStyle(2, 0x4fd66b).setFillStyle(0x1f4a2a);
    const t = txt(this, RIFT.x + RIFT.w / 2, RIFT.y + 4, correct ? 'RIGHT! HISTORY HITS HARD' : 'NOT QUITE', { title: true, ox: 0.5, color: correct ? '#7dff9a' : '#ff8a8a' }).setDepth(43);
    r.objs[1].setVisible(false);
    r.objs.push(t);
    sfx.play(correct ? 'super' : 'bad');
    r.done = true;
    this.time.delayedCall(correct ? 900 : 3000, () => { if (this.rift === r) this.closeRift(true); });
  }

  closeRift(resume) {
    const r = this.rift;
    if (!r) return;
    r.objs.forEach(o => o.destroy());
    this.rift = null;
    if (resume && !this.ended && !this.localDown && !this.introOn) this.minigame.resume();
  }

  // ---------- session -> screen ----------

  bindSession() {
    const s = this.session;
    s.on('state', () => { this.dirty = true; });
    s.on('combo', () => { this.dirty = true; });

    s.on('answer', ({ playerId, correct }) => {
      this.flashPanel(playerId, correct ? 0x4fd66b : 0xff6b6b);
      if (correct) this.heroAttack(playerId); else this.heroFlinch(playerId);
    });

    s.on('bossDamaged', ({ amount, super: isSuper, rift }) => {
      const big = isSuper || rift;
      this.time.delayedCall(big ? 0 : 170, () => {
        if (!this.boss.active) return;
        const m = this.bossMid();
        this.boss.setTintFill(0xffffff);
        this.time.delayedCall(70, () => this.restoreBossTint());
        this.stage.impact(m.x + Phaser.Math.Between(-10, 6), m.y + Phaser.Math.Between(-12, 12), big ? 0xffd75e : 0xffffff, big ? 2 : 1);
        this.stage.shake(big ? 2.4 : Math.min(1.2, 0.3 + amount / 30), big ? 300 : 120);
        if (big) this.stage.punch(0.06, 220);
        this.tweens.add({ targets: this.boss, x: BOSS_X + (big ? 10 : 3), duration: 60, yoyo: true });
        floatText(this, m.x + Phaser.Math.Between(-24, 16), m.y - Phaser.Math.Between(4, 24), '-' + amount, big ? '#ffd75e' : '#ffffff');
        sfx.play(big ? 'bossHurtBig' : 'bossHurt');
      });
    });

    s.on('heal', ({ amount }) => {
      Object.values(this.panels).forEach(p => floatText(this, p.x + PANEL.w - 16, p.y + 30, '+' + amount, '#7dff9a'));
      Object.values(this.heroes).forEach(h => this.stage.sparks(0x7dff9a).explode(4, h.x, h.y - 14));
    });

    s.on('playerHit', ({ playerId, amount, source }) => {
      const p = this.panels[playerId];
      this.flashPanel(playerId, 0xff6b6b);
      const h = this.heroes[playerId];
      if (source !== 'bullet') sfx.play('hurt');
      if (h) { h.s.setTintFill(0xff6b6b); this.time.delayedCall(90, () => { if (h.s.active) h.s.clearTint(); }); }
      if (source !== 'bullet') floatText(this, p.x + PANEL.w - 16, p.y + 30, '-' + amount, '#ff8a8a');
    });

    s.on('playerDown', ({ playerId }) => {
      const p = this.panels[playerId];
      p.down.setVisible(true);
      sfx.play('down');
      p.sprite.setAlpha(0.25);
      const h = this.heroes[playerId];
      if (h) { this.tweens.add({ targets: h.s, angle: -80, alpha: 0.45, duration: 300 }); this.stage.dust(h.x, h.y, 5); }
      if (playerId !== this.me) return;
      this.localDown = true;
      if (this.pendingDodge) { this.pendingDodge.remove(); this.pendingDodge = null; }
      this.dodge.stop();
      this.minigame.pause();
      this.closeRift();
      this.downText.setVisible(true);
    });

    s.on('playerRevive', ({ playerId }) => {
      const p = this.panels[playerId];
      p.down.setVisible(false);
      sfx.play('revive');
      p.sprite.setAlpha(1);
      const h = this.heroes[playerId];
      if (h) { this.tweens.add({ targets: h.s, angle: 0, alpha: 1, duration: 250 }); this.stage.sparks(0x7dff9a).explode(8, h.x, h.y - 12); }
      if (playerId !== this.me) return;
      this.localDown = false;
      this.downText.setVisible(false);
      if (!this.ended && !this.rift && !this.introOn) this.minigame.resume();
    });

    s.on('bossPulse', () => this.playPulse());
    s.on('super', () => this.playSuper());
    s.on('phase', ({ phase }) => this.playPhase(phase));
    s.on('mech', e => this.onMech(e));
    s.on('riftCall', d => this.openRift(d));
    s.on('riftResult', ({ playerId, correct, answer }) => {
      if (playerId === this.me) this.riftFeedback(correct, answer);
      if (correct) this.heroAttack(playerId, true);
    });
    s.on('riftEnd', ({ answer }) => {
      if (this.rift && !this.rift.done) this.riftFeedback(false, answer);
    });
    s.on('end', data => this.finish(data));
  }

  // ---------- heroes ----------

  target() {
    const fv = this.mechView;
    const front = fv.kind === 'adds' && fv.foes.find(f => f.alive);
    if (front) return { x: front.s.x, y: front.s.y - 10 };
    if (fv.kind === 'charge' && fv.foes.length) { const f = fv.foes[0]; return { x: f.s.x, y: f.s.y - 10 }; }
    return this.bossMid();
  }

  heroAttack(id, big = false) {
    const h = this.heroes[id];
    if (!h || !h.s.active) return;
    sfx.playAt(BLOW[h.cls], id === this.me ? 1 : 0.5);   // friends are quieter than you
    this.tweens.add({ targets: h.s, x: h.x + 7, duration: 80, yoyo: true, ease: 'Quad.easeOut' });
    const t = this.target();
    const sx = h.x + 8, sy = h.y - 16, color = SHOT[h.cls];
    const A = this.stage.fx;
    const hit = () => {
      this.stage.sparks(color).explode(big ? 14 : 6, t.x, t.y);
      if (this.mechView.kind === 'charge' && this.mechView.foes.length) this.knockFoes();
    };
    if (h.cls === 'knight') {
      const s = this.add.image(t.x - 10, t.y, 'ff_slash').setBlendMode('ADD').setScale(big ? 2 : 1.2).setAlpha(0);
      A.add(s);
      this.tweens.add({ targets: s, alpha: 1, x: t.x, duration: 110, onComplete: () => { hit(); this.tweens.add({ targets: s, alpha: 0, duration: 120, onComplete: () => s.destroy() }); } });
    } else if (h.cls === 'archer') {
      const a = this.add.image(sx, sy, 'ff_arrow').setScale(big ? 2 : 1);
      a.rotation = Math.atan2(t.y - sy, t.x - sx);
      A.add(a);
      this.tweens.add({ targets: a, x: t.x, y: t.y, duration: 170, onComplete: () => { hit(); a.destroy(); } });
    } else {
      const b = this.add.image(sx, sy, 'ff_bolt').setBlendMode('ADD').setTint(color).setScale(big ? 2 : 1.2);
      A.add(b);
      this.tweens.add({ targets: b, x: t.x, y: t.y, duration: 190, ease: 'Quad.easeIn', onComplete: () => { hit(); b.destroy(); } });
      this.tweens.add({ targets: b, y: sy - 14, duration: 95, yoyo: true, ease: 'Sine.easeOut' });
    }
    if (big) { this.stage.punch(0.04, 200); sfx.play('whoosh'); }
  }

  heroFlinch(id) {
    const h = this.heroes[id];
    if (!h || !h.s.active) return;
    this.tweens.add({ targets: h.s, x: h.x - 4, duration: 70, yoyo: true });
  }

  restoreBossTint() {
    if (!this.boss.active) return;
    this.boss.clearTint();
    const m = this.session.state.mech;
    if (m && m.kind === 'windows' && !m.open) this.boss.setTint(0x9a90b8);
    else this.boss.setTint(PHASE_TINT[this.session.state.boss.phase - 1]);
  }

  flashPanel(id, color) {
    const p = this.panels[id];
    if (!p) return;
    p.bg.setStrokeStyle(2, color);
    this.time.delayedCall(220, () => { if (p.bg.active) p.bg.setStrokeStyle(p.mine ? 2 : 1, p.base); });
  }

  // ---------- boss phase rules ----------

  clearMech() {
    const v = this.mechView;
    v.objs.forEach(o => { if (o.destroy) o.destroy(); });
    v.foes.forEach(f => { this.tweens.killTweensOf(f.s); f.s.destroy(); if (f.bar) { f.bar.destroy(); f.back.destroy(); } });
    v.objs = []; v.foes = []; v.kind = null;
    if (v.timer) { v.timer.remove(); v.timer = null; }
  }

  showMech(m) {
    this.clearMech();
    const v = this.mechView;
    v.kind = m.kind;
    const A = this.stage.actors;
    if (m.kind === 'ward') {
      const g = this.add.ellipse(BOSS_X, BOSS_FEET - 32, 92, 84).setStrokeStyle(2, 0xffffff, 0.8).setFillStyle(0xffffff, 0.08).setBlendMode('ADD');
      A.add(g);
      this.tweens.add({ targets: g, scale: 1.04, alpha: 0.7, duration: 600, yoyo: true, repeat: -1 });
      v.objs.push(g); v.shield = g;
      this.tintWard(m.weak);
    } else if (m.kind === 'windows') {
      const ring = this.add.circle(BOSS_X, BOSS_FEET - 32, 26).setStrokeStyle(2, 0xffd75e).setVisible(false).setBlendMode('ADD');
      A.add(ring);
      this.tweens.add({ targets: ring, scale: 1.25, alpha: 0.4, duration: 350, yoyo: true, repeat: -1 });
      v.objs.push(ring); v.ring = ring;
      this.setWindow(!!m.open, true);
    } else if (m.kind === 'drain') {
      const fog = this.stage.emitter(this.stage.weatherLayer, 'fx_smoke', {
        emitZone: { type: 'random', source: new Phaser.Geom.Rectangle(W - 20, 40, 30, 64) }, speedX: { min: -16, max: -34 }, speedY: { min: -4, max: 4 },
        lifespan: 9000, scale: { start: 1.5, end: 3.5 }, alpha: { start: 0.28, end: 0 }, tint: m.color || 0x7ad06a, frequency: 900, maxAliveParticles: 30
      });
      const veil = this.add.rectangle(0, 0, W, H, m.color || 0x7ad06a, 1).setOrigin(0).setAlpha(0).setBlendMode('MULTIPLY');
      this.stage.weatherLayer.add(veil);
      v.objs.push(fog, veil); v.fog = fog; v.veil = veil;
      this.setDrain(m.stacks || 0);
    } else if (m.kind === 'adds' && m.adds && m.adds.length) {
      this.spawnAdds(m, false);
    } else if (m.kind === 'charge' && m.charge) {
      this.startCharge(m, Math.max(500, m.charge.endsAt - Date.now()));
    }
    this.dirty = true;
  }

  onMech(e) {
    const m = this.session.state.mech || {};
    switch (e.type) {
      case 'start': this.showMech(Object.assign({}, m, { kind: e.kind })); break;
      case 'addsCleared':
        sfx.play('ok');
        this.tweens.add({ targets: this.boss, angle: -5, duration: 160, yoyo: true });
        break;
      case 'wardShift':
        this.tintWard(e.weak);
        sfx.play('shield');
        if (this.mechView.shield) { this.stage.flash(CLASSES[e.weak].color, 0.18, 160); }
        break;
      case 'window': this.setWindow(e.open); break;
      case 'drain':
        this.setDrain(e.stacks);
        sfx.play(e.pushed ? 'heal' : 'drain');
        if (e.pushed) Object.values(this.heroes).forEach(h => this.stage.sparks(0x7dff9a).explode(5, h.x, h.y - 10));
        break;
      case 'drainTick': this.stage.shake(0.5, 120); break;
      case 'chargeStart': this.startCharge(m, e.ms); break;
      case 'chargeProgress': this.knockFoes(true); break;
      case 'chargeBroken': this.breakCharge(); break;
      case 'chargeHit': this.chargeLands(); break;
      case 'addsSpawn': this.spawnAdds(m, true, e.n); break;
      case 'addHurt': {
        const f = this.mechView.foes[e.i];
        if (f && f.alive) { f.s.setTintFill(0xffffff); this.time.delayedCall(70, () => { if (f.s.active) f.s.clearTint(); }); }
        break;
      }
      case 'addDown': this.dropAdd(e.i); break;
      case 'addHit': {
        const f = this.mechView.foes[e.i], h = this.heroes[e.playerId];
        if (f && f.alive && h) {
          this.tweens.add({ targets: f.s, x: f.x - 14, duration: 110, yoyo: true });
          this.time.delayedCall(110, () => this.stage.sparks(0xff6b6b).explode(5, h.x, h.y - 14));
        }
        break;
      }
      default:
    }
    this.dirty = true;
  }

  tintWard(weak) {
    const v = this.mechView;
    if (!v.shield || !weak) return;
    v.shield.setStrokeStyle(2, CLASSES[weak].color, 0.9).setFillStyle(CLASSES[weak].color, 0.1);
  }

  setWindow(open, quiet) {
    const v = this.mechView;
    if (v.ring) v.ring.setVisible(open);
    this.restoreBossTint();
    this.bossGlow.setAlpha(open ? 0.55 : 0.15);
    if (open && !quiet) { sfx.play('opening'); this.stage.flash(0xffd75e, 0.2, 150); this.tweens.add({ targets: this.boss, angle: -6, duration: 140, yoyo: true }); }
  }

  setDrain(stacks) {
    const v = this.mechView;
    if (!v.veil) return;
    this.tweens.add({ targets: v.veil, alpha: Math.min(0.35, stacks * 0.055), duration: 600 });
    if (v.fog) v.fog.frequency = Math.max(140, 900 - stacks * 130);
  }

  foeKey(m) { const k = 'ff_' + (m.sprite || 'spear'); return this.textures.exists(k) ? k : 'ff_spear'; }

  startCharge(m, ms) {
    this.clearFoes();
    const v = this.mechView;
    const key = this.foeKey(m);
    const n = m.sprite === 'ship' || m.sprite === 'elephant' ? 3 : 5;
    for (let i = 0; i < n; i++) {
      const y = FEET_Y + (i % 2 ? -4 : 1) + (m.sprite === 'ship' ? 2 : 0);
      const s = this.add.image(W + 20 + i * 26, y, key).setOrigin(0.5, 1);
      if (m.sprite === 'cannonball') s.setOrigin(0.5, 0.5).setY(FEET_Y - 40 - i * 6);
      this.stage.actors.add(s);
      const endX = CHARGE_END + i * 18;
      this.tweens.add({ targets: s, x: endX, duration: ms, ease: 'Linear' });
      this.tweens.add({ targets: s, y: s.y - 2, duration: 150 + i * 13, yoyo: true, repeat: -1 });
      v.foes.push({ s, x: endX, alive: true });
    }
    sfx.play('rumble');
    this.stage.shake(0.6, 300);
    let beat = 0;
    v.timer = this.time.addEvent({ delay: 700, loop: true, callback: () => { sfx.play('drum'); sfx.play('march'); this.stage.shake(0.3, 80); if (++beat % 3 === 0) v.foes.forEach(f => this.stage.dust(f.s.x + 8, FEET_Y, 2)); } });
  }

  knockFoes(spark) {
    this.mechView.foes.forEach(f => { f.s.x += 6; });
    if (spark && this.mechView.foes[0]) this.stage.impact(this.mechView.foes[0].s.x, FEET_Y - 10, 0xffd75e, 0.8);
  }

  breakCharge() {
    const v = this.mechView;
    if (v.timer) { v.timer.remove(); v.timer = null; }
    sfx.play('super');
    this.stage.punch(0.05, 240);
    this.stage.card('CHARGE STOPPED!', 'The boss staggers. Hit it hard!', '#7dff9a', 1500);
    v.foes.forEach((f, i) => {
      this.tweens.killTweensOf(f.s);
      f.s.setFlipX(true);
      this.stage.dust(f.s.x, FEET_Y, 4);
      this.tweens.add({ targets: f.s, x: W + 60 + i * 20, duration: 900, ease: 'Quad.easeIn', onComplete: () => f.s.destroy() });
    });
    v.foes = [];
    this.tweens.add({ targets: this.boss, angle: 8, duration: 200, yoyo: true, repeat: 2 });
  }

  chargeLands() {
    const v = this.mechView;
    if (v.timer) { v.timer.remove(); v.timer = null; }
    sfx.play('boom');
    this.stage.shake(3, 450);
    this.stage.flash(0xff3a2a, 0.4, 260);
    Object.values(this.heroes).forEach(h => this.stage.impact(h.x, h.y - 12, 0xff6b6b, 1));
    v.foes.forEach(f => { this.tweens.killTweensOf(f.s); this.stage.dust(f.s.x, FEET_Y, 5); this.tweens.add({ targets: f.s, alpha: 0, duration: 400, onComplete: () => f.s.destroy() }); });
    v.foes = [];
  }

  clearFoes() {
    const v = this.mechView;
    if (v.timer) { v.timer.remove(); v.timer = null; }
    v.foes.forEach(f => { this.tweens.killTweensOf(f.s); f.s.destroy(); if (f.bar) { f.bar.destroy(); f.back.destroy(); } });
    v.foes = [];
  }

  spawnAdds(m, fresh, n) {
    this.clearFoes();
    const key = this.foeKey(m);
    let adds = m.adds && m.adds.length ? m.adds : null;
    if (!adds && n) adds = Array.from({ length: n }, () => ({ hp: 1, maxHp: 1 }));   // a client whose state is a moment behind
    (adds || []).forEach((a, i) => {
      const x = ADD_X[i % ADD_X.length], y = FEET_Y + (i % 2 ? -3 : 1);
      const s = this.add.image(fresh ? BOSS_X : x, y, key).setOrigin(0.5, 1).setFlipX(false);
      const back = this.add.rectangle(x - 8, y - s.height - 5, 16, 2, 0x241c3d).setOrigin(0);
      const bar = this.add.rectangle(x - 8, y - s.height - 5, 16, 2, 0xe35d5d).setOrigin(0);
      bar.scaleX = a.hp / a.maxHp;
      this.stage.actors.add([s, back, bar]);
      if (fresh) { this.tweens.add({ targets: s, x, duration: 380, delay: i * 120, ease: 'Back.easeOut' }); this.time.delayedCall(380 + i * 120, () => this.stage.dust(x, y, 4)); }
      this.tweens.add({ targets: s, y: y - 1, duration: 400 + i * 50, yoyo: true, repeat: -1 });
      this.mechView.foes.push({ s, x, bar, back, alive: a.hp > 0 });
      if (a.hp <= 0) { s.setVisible(false); bar.setVisible(false); back.setVisible(false); }
    });
    if (fresh) { sfx.play('rumble'); this.stage.shake(0.8, 200); this.tweens.add({ targets: this.boss, scaleX: this.boss.scaleX * 1.1, duration: 150, yoyo: true }); }
  }

  dropAdd(i) {
    const f = this.mechView.foes[i];
    if (!f || !f.alive) return;
    f.alive = false;
    sfx.play('foeDown');
    this.stage.impact(f.s.x, f.s.y - 10, 0xffd75e, 1);
    this.tweens.killTweensOf(f.s);
    this.tweens.add({ targets: f.s, angle: 80, alpha: 0, x: f.s.x + 14, duration: 420 });
    f.bar.setVisible(false); f.back.setVisible(false);
  }

  mechLine(m) {
    if (!m || !m.kind) return { text: '', color: '#ffffff' };
    switch (m.kind) {
      case 'ward': {
        const c = m.weak ? CLASSES[m.weak] : null;
        return { text: c ? `${m.name}: only the ${c.name}'s answers break through` : m.name, color: c ? c.css : '#ffffff' };
      }
      case 'charge':
        if (m.charge) return { text: `${m.foe} charging! Right answers stop them: ${Math.floor(m.charge.got)}/${m.charge.need}`, color: '#ff8a8a' };
        if (Date.now() < m.staggerUntil) return { text: `${m.name}: the boss is staggered. Hit it now!`, color: '#7dff9a' };
        return { text: `${m.name}: more ${m.foe} are coming`, color: '#ffd0a0' };
      case 'adds': {
        const left = (m.adds || []).filter(a => a.hp > 0).length;
        return left ? { text: `Beat the ${m.foe} first: ${left} left`, color: '#ffd0a0' } : { text: `${m.name}: the ${m.foe} are beaten. Hit the boss!`, color: '#7dff9a' };
      }
      case 'drain': {
        const n = Math.ceil(m.stacks || 0);
        return { text: `${m.hazard} spreading ${'#'.repeat(n)}${'.'.repeat(Math.max(0, 6 - n))}  Healer answers push it back`, color: n >= 4 ? '#ff8a8a' : '#d8f0a0' };
      }
      case 'windows':
        return m.open ? { text: `${m.name}: IT'S OPEN! STRIKE NOW!`, color: '#ffd75e' } : { text: `${m.name}: guard up. Wait for the opening`, color: '#a8a0c8' };
      default: return { text: m.name || '', color: '#ffffff' };
    }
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
      p.streak.setText(pl.streak >= 2 ? `x${pl.streak} +${Math.round(Math.min(pl.streak, B.streakCap) * B.streakBonus * 100)}%` : '');
    });
    const m = st.mech;
    const line = this.mechLine(m);
    this.mechText.setText(line.text).setColor(line.color);
    let size = 16;
    this.mechText.setFontSize(size);
    while (this.mechText.width > W - 8 && size > 10) this.mechText.setFontSize(--size);
    if (m && m.kind === 'adds') {
      (m.adds || []).forEach((a, i) => { const f = this.mechView.foes[i]; if (f && f.bar) f.bar.scaleX = a.hp / a.maxHp; });
    }
  }

  phaseCard(phase) {
    const ph = this.def && this.def.phases[phase - 1];
    if (!ph) return;
    this.stage.card(`PHASE ${phase}: ${ph.name.toUpperCase()}`, ph.line, phase === 1 ? '#ffd75e' : '#ff8a8a', 3200);
  }

  playPulse() {
    sfx.play('pulse');
    const m = this.bossMid();
    const ring = this.add.circle(m.x, m.y, 20).setStrokeStyle(2, 0x7b3fe4).setBlendMode('ADD');
    this.stage.fx.add(ring);
    this.tweens.add({ targets: ring, scale: 9, alpha: 0, duration: 500, onComplete: () => ring.destroy() });
    this.tweens.add({ targets: this.boss, scaleX: this.boss.scaleX * 1.12, duration: 110, yoyo: true });
    this.stage.shake(1, 180);
    Object.values(this.heroes).forEach(h => this.tweens.add({ targets: h.s, x: h.x - 3, duration: 90, yoyo: true }));
  }

  playSuper() {
    sfx.play('super');
    this.stage.flash(0xfff0b4, 0.6, 300);
    this.stage.shake(3, 500);
    this.stage.punch(0.1, 400);
    const m = this.bossMid();
    const t = txt(this, W / 2, 64, 'TIME BREAK!', { title: true, size: 16, ox: 0.5, oy: 0.5, color: '#ffd75e' }).setDepth(70).setScale(0.2);
    this.tweens.add({ targets: t, scale: 1, duration: 280, ease: 'Back.easeOut' });
    this.tweens.add({ targets: t, alpha: 0, delay: 1000, duration: 300, onComplete: () => t.destroy() });
    // Every hero dashes into the boss and back.
    Object.values(this.heroes).forEach((h, i) => {
      this.tweens.add({
        targets: h.s, x: m.x - 30 - i * 8, duration: 220, delay: i * 70, ease: 'Quad.easeIn', yoyo: true, hold: 120,
        onYoyo: () => { burst(this, h.s.x + 10, h.s.y - 14, CLASSES[h.cls].color, 10, 40); this.stage.impact(m.x, m.y, CLASSES[h.cls].color, 1.4); }
      });
    });
  }

  playPhase(phase) {
    sfx.play('bossPhase');
    sfx.play('rumble');
    music.setRate(1 + (phase - 1) * 0.08);
    this.phaseText.setText(`PHASE ${phase}/3`);
    this.stage.setPhase(phase);
    this.restoreBossTint();
    this.bossBob.timeScale = 1 + (phase - 1) * 0.6;
    this.stage.shake(2.5, 600);
    this.stage.flash(0xff3a2a, 0.35, 400);
    this.bossGlow.setTint(phase === 3 ? 0xff3a2a : 0xff8a3a);
    this.tweens.add({ targets: this.boss, scaleY: this.boss.scaleY * 1.15, duration: 180, yoyo: true, repeat: 1 });
    this.phaseCard(phase);
  }

  finish({ result, summary }) {
    if (this.cfg.room) this.cfg.room.over = true;
    if (this.ended) return;
    this.ended = true;
    if (this.pendingDodge) this.pendingDodge.remove();
    this.dodge.stop();
    this.minigame.pause();
    this.closeRift();
    this.clearFoes();
    this.downText.setVisible(false);
    this.dirty = true;
    const won = result === 'won';
    const say = () => {
      const t = txt(this, BOX.x + BOX.w / 2, BOX.y + BOX.h / 2, won ? 'THE RIFT IS SEALED!' : 'THE TEAM HAS FALLEN...', { ox: 0.5, oy: 0.5, color: won ? '#ffd75e' : '#ff6b6b' }).setDepth(30);
      if (won) { t.setScale(1.8).setAlpha(0); this.tweens.add({ targets: t, scale: 1, alpha: 1, duration: 260, ease: 'Back.easeOut' }); }
    };
    let wait = 2200;
    if (won) {
      // the boss breaks, then the rift drags it in and slams shut
      this.bossBob.stop();
      const m = this.bossMid();
      this.stage.flash(0xffffff, 0.6, 400);
      this.stage.shake(2, 500);
      this.stage.punch(0.1, 500);
      sfx.play('boom');
      for (let i = 0; i < 4; i++) this.time.delayedCall(i * 120, () => this.stage.impact(m.x + Phaser.Math.Between(-20, 20), m.y + Phaser.Math.Between(-20, 20), 0xffd75e, 1.4));
      burst(this, m.x, m.y, 0xffd75e, 18, 60);
      this.tweens.add({ targets: this.bossShadow, alpha: 0, delay: 450, duration: 800 });
      this.tweens.add({ targets: this.boss, angle: 8, duration: 70, yoyo: true, repeat: 3 });
      this.time.delayedCall(450, () => sealRift(this, this.stage.fx, m.x, m.y, {
        pull: this.boss, pullGlow: this.bossGlow, size: 1.2,
        shake: (p, ms) => this.stage.shake(p, ms),
        flash: (c, a, ms) => { this.stage.flash(c, a, ms); this.stage.punch(0.08, 500); },
        onSealed: () => {
          say();
          Object.values(this.heroes).forEach((h, i) => this.tweens.add({ targets: h.s, y: h.y - 8, duration: 200, delay: 300 + i * 90, yoyo: true, repeat: 2 }));
        }
      }));
      wait = 450 + SEAL_MS + 1600;
    } else {
      this.stage.flash(0x000000, 0.5, 900);
      this.tweens.add({ targets: this.boss, scaleX: this.boss.scaleX * 1.2, scaleY: this.boss.scaleY * 1.2, duration: 600 });
      say();
    }
    music.stop();
    const results = { key: 'Results', data: { summary, cfg: this.cfg } };
    const outro = won && this.cfg.story && this.cfg.chapter.cutscenes && this.cfg.chapter.cutscenes.outro;
    this.time.delayedCall(wait, () => {
      if (!won) sfx.play('arrive');   // after a win the rift sealing is still ringing
      if (outro) this.scene.start('Cutscene', { shots: outro, music: this.cfg.chapter.storyMusic, next: results });
      else this.scene.start(results.key, results.data);
    });
  }

  update(time, delta) {
    const dt = Math.min(delta, 100);   // a hidden tab must not fast-forward the timers
    if (!this.ended) this.session.update(Date.now());
    this.minigame.update(dt);
    this.dodge.update(dt);
    this.stage.update(dt);
    if (this.dirty) { this.dirty = false; this.refresh(); }
  }
}

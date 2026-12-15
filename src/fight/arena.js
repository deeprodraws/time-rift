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
// A target is { x, y, open }.
//
// 1 to 4 players: in a room, every player runs this whole fight on their own
// computer and the team shares the boss's health, each hero's place and a few
// numbers (see team.js). The others show as heroes you can watch. A hero who
// runs out of hearts is knocked down and comes back after a short wait. The
// fight is lost only when everyone is down at once. Alone, nothing changes.
// Scripts that care about the team use G.heroes(), G.teamSize(), G.heal(n),
// G.mine(key, value) and G.theirs(key). Optional script.teamHp: how much more
// health each extra player adds (0.6 means +60% each, the default). Optional
// script.progress(G): how far the team is through this phase (0 to 100), for
// phases won by shared jobs instead of damage; null means use the damage.

import { W, H, CLASSES } from '../config.js';
import { fitCamera } from '../core/pixel.js';
import { txt, button, Bar, burst, floatText } from '../core/ui.js';
import { sfx } from '../core/sfx.js';
import { music } from '../core/music.js';
import { stageFor } from '../core/anime.js';
import { sheetFor, heroFrame, dirOf, DIR_SOUTH } from '../core/heroanim.js';
import { testOn, skipButton } from '../core/testmode.js';
import { sealRift, SEAL_MS } from './riftseal.js';
import { heroKey, myTone } from '../core/skin.js';
import { ArenaTeam } from './team.js';

const DOWN_MS = 8000, GLIDE = 0.18;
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
    this.dealt = 0;            // my damage in this phase, for the team
    this.shared = {};          // numbers the script shares this phase
    this.shots = 0; this.lastShot = { x: 0, y: 0 };
    this.down = false; this.downFor = 0;
    this.ghosts = {};
    this.team = null;
    const room = this.cfg.mode === 'firebase' && this.cfg.room;
    if (room) {
      this.room = room;
      this.team = new ArenaTeam(room);
      this.tone = me.tone;
      // Joined late: start where the others are.
      const top = this.team.topPhase();
      if (top > this.phase && top <= S.phases) this.phase = top;
      this.onNewHost = () => this.team && this.team.resend();
      this.onClosed = () => this.goSolo();
      room.on('newhost', this.onNewHost);
      room.on('closed', this.onClosed);
    }

    this.A = stageFor(this, this.add.layer());
    S.paint(this);
    this.buildHero();
    this.buildHud();
    this.buildInput();
    S.start(this);

    if (testOn()) skipButton(this, null, () => this.end(true), 'WIN >>', W - 72, 28);
    this.events.once('shutdown', () => {
      this.A.destroy();
      if (this.room) this.room.off('newhost', this.onNewHost).off('closed', this.onClosed);
      if (this.team) this.team.destroy();
    });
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
    this.script.demo(this, () => { this.frozen = false; });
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
    this.dealt = 0;
    this.shared = {};
    if (this.down) this.getUp(false);
    this.hearts = Math.min(5, this.hearts + 2);
    this.drawHearts();
    this.showPips();
    this.frozen = true;
    this.safeFor = 1500;
    sfx.play('boom');
    this.cameras.main.flash(350, 255, 240, 200);
    this.cameras.main.shake(400, 0.008);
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
    const mine = heroKey(this, this.cls, this.tone != null ? this.tone : myTone());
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
      if (over.length || this.frozen || this.over || p.button > 0 || p.worldY < 22) return;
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
    if (this.frozen || this.safeFor > 0 || this.dashFor > 0 || this.over || this.down) return;
    this.safeFor = 1200;
    this.hearts--;
    sfx.play('hit');
    this.cameras.main.shake(180, 0.009);
    this.drawHearts();
    if (this.hearts > 0) return;
    // With friends still up, you are only knocked down for a while.
    if (this.team && this.team.size() > 1 && !this.team.othersDown()) this.knockDown();
    else this.end(false);
  }

  damage(n) {
    if (this.over) return;
    if (this.team) { this.dealt += n; this.teamHp(); }
    else this.hp = Math.max(0, this.hp - n);
    this.hpBar.set(this.hp / 100);
    this.checkHp();
  }

  // The boss gets health back (a script's rule, like greed paying off).
  heal(n) {
    if (this.over) return;
    if (this.team) {
      this.teamHp();
      this.dealt -= Math.min(n, 100 - this.hp) * this.hpScale();
      this.teamHp();
    } else this.hp = Math.min(100, this.hp + n);
    this.hpBar.set(this.hp / 100);
  }

  checkHp() {
    if (this.hp > 0 || this.over || this.frozen) return;
    if (this.phase < this.script.phases) this.nextPhase();
    else this.end(true);
  }

  // ---------- the team ----------

  // Every hero still on their feet: you and the others. { x, y, me, uid }
  heroes() {
    const list = this.down ? [] : [{ x: this.hero.x, y: this.hero.y, me: true, uid: this.team ? this.team.uid : 'me' }];
    if (this.team) this.team.peers().filter(p => !p.dn && p.ph === this.phase).forEach(p => list.push({ x: p.x, y: p.y, me: false, uid: p.uid }));
    return list;
  }

  teamSize() { return this.team ? this.team.size() : 1; }

  // Share a number with the team for this phase, and read the others' numbers.
  mine(key, value) { this.shared[key] = value; }
  theirs(key) { return this.team ? this.team.vals(key, this.phase) : []; }

  // Each extra player gives the boss more health, so friends make it faster, not trivial.
  hpScale() {
    const more = this.script.teamHp != null ? this.script.teamHp : 0.6;
    return 1 + more * (this.teamSize() - 1);
  }

  teamHp() {
    // A script can count a phase from shared jobs instead of damage.
    const done = this.script.progress ? this.script.progress(this) : null;
    if (done != null) { this.hp = Phaser.Math.Clamp(100 - done, 0, 100); return; }
    const all = this.dealt + this.team.dealt(this.phase);
    this.hp = Phaser.Math.Clamp(100 - all / this.hpScale(), 0, 100);
  }

  knockDown() {
    this.down = true;
    this.downFor = DOWN_MS;
    this.target = null;
    this.hero.setAlpha(0.35);
    this.downText = txt(this, this.hero.x, this.hero.y - 46, '', { size: 12, ox: 0.5, color: '#ff8a8a' }).setDepth(430);
    floatText(this, this.hero.x, this.hero.y - 30, 'Knocked down!', '#ff8a8a');
  }

  getUp(home = true) {
    this.down = false;
    this.hearts = Math.max(this.hearts, 2);
    this.drawHearts();
    this.safeFor = 2000;
    if (this.downText) { this.downText.destroy(); this.downText = null; }
    if (home) { this.hero.setPosition(this.script.home.x, this.script.home.y); floatText(this, this.hero.x, this.hero.y - 30, 'Back in!', '#8ade6a'); }
  }

  // The room closed under us: carry on alone.
  goSolo() {
    if (!this.team) return;
    this.team = null;
    Object.values(this.ghosts).forEach(g => { g.box.destroy(); g.tag.destroy(); });
    this.ghosts = {};
    if (this.down) this.getUp();
    floatText(this, W / 2, 60, 'The room closed. You fight on alone.', '#ffd75e');
  }

  // Once a frame: tell the others where we are, show them, keep the shared health.
  teamStep(dt) {
    const T = this.team;
    T.send(this.teamData());
    const peers = T.peers();
    this.drawGhosts(peers, dt);
    if (this.over) return;
    this.teamHp();
    this.hpBar.set(this.hp / 100);
    if (this.down) {
      this.downFor -= dt;
      this.downText.setPosition(this.hero.x, this.hero.y - 46).setText('Back in ' + Math.max(1, Math.ceil(this.downFor / 1000)));
      if (T.othersDown()) return this.end(false);
      if (this.downFor <= 0) this.getUp();
    }
    if (this.frozen) return;
    // Someone else finished this phase (or the whole fight): follow them.
    const top = T.topPhase();
    if (top > this.script.phases) return this.end(true);
    if (top > this.phase) return this.nextPhase();
    this.checkHp();
  }

  // What the others see of us. Past the last phase means we won.
  teamData() {
    return {
      x: this.hero.x, y: this.hero.y, d: this.dir, m: this.walk > 0 ? 1 : 0, h: this.hearts, dn: this.down || (this.over && !this.won) ? 1 : 0,
      ph: this.over && this.won ? this.script.phases + 1 : this.phase, dl: this.dealt,
      k: this.shots, tx: Math.round(this.lastShot.x), ty: Math.round(this.lastShot.y), o: this.shared
    };
  }

  drawGhosts(peers, dt) {
    const here = new Set(peers.map(p => p.uid));
    for (const uid in this.ghosts) if (!here.has(uid)) { this.ghosts[uid].box.destroy(); this.ghosts[uid].tag.destroy(); delete this.ghosts[uid]; }
    const hull = this.hero.list[this.hero.list.length - 1];
    peers.forEach(p => {
      let g = this.ghosts[p.uid];
      if (!g) {
        const key = heroKey(this, CLASSES[p.cls] ? p.cls : 'knight', p.tone || 0);
        const sheet = sheetFor(this, key);
        const rider = this.add.sprite(0, 3, sheet || key, sheet ? heroFrame(DIR_SOUTH, 0) : 0).setOrigin(0.5, 1);
        if (rider.height > 34) rider.setScale(30 / rider.height);
        const box = this.add.container(p.x, p.y, [this.add.ellipse(0, 9, 32, 9, 0x04202c, 0.45), rider, this.add.image(0, 5, hull.texture.key).setScale(hull.scaleX, hull.scaleY)]);
        const tag = txt(this, p.x, p.y - 44, p.name, { size: 12, ox: 0.5, color: '#7df0ff' }).setDepth(429);
        g = this.ghosts[p.uid] = { box, rider, sheet: !!sheet, tag, walk: 0, k: p.k || 0, cls: p.cls };
      }
      const k = 1 - Math.pow(1 - GLIDE, dt / 16);
      const far = Math.hypot(p.x - g.box.x, p.y - g.box.y) > 80;
      g.box.x = far ? p.x : g.box.x + (p.x - g.box.x) * k;
      g.box.y = far ? p.y : g.box.y + (p.y - g.box.y) * k;
      g.box.setDepth(g.box.y).setAlpha(p.dn ? 0.3 : 0.9);
      g.walk = p.m ? g.walk + dt : 0;
      if (g.sheet) g.rider.setFrame(heroFrame(p.d || DIR_SOUTH, g.walk));
      g.tag.setPosition(g.box.x, g.box.y - 44).setText(p.dn ? p.name + ' (down)' : p.name);
      // their shots, so you can see them fight
      if ((p.k || 0) > g.k) {
        g.k = p.k;
        const shot = this.add.rectangle(g.box.x, g.box.y - 14, 7, 3, SHOT[g.cls] || 0xffffff).setStrokeStyle(1, 0x2a1420).setDepth(409).setAlpha(0.8);
        shot.rotation = Math.atan2(p.ty - shot.y, p.tx - shot.x);
        this.tweens.add({ targets: shot, x: p.tx, y: p.ty, duration: 140, onComplete: () => shot.destroy() });
      }
    });
  }

  // ---------- your moves ----------

  dash() {
    if (this.frozen || this.over || this.down || this.dashCool > 0) return;
    this.dashFor = DASH_MS;
    this.dashCool = DASH_COOL;
    sfx.play('whoosh');
  }

  shoot() {
    if (this.frozen || this.over || this.down || this.shotCool > 0) return;
    this.shotCool = SHOT_COOL;
    const from = { x: this.hero.x, y: this.hero.y - 14 };
    const near = this.script.targets(this)
      .map(t => ({ t, d: Math.hypot(t.x - from.x, t.y - from.y) }))
      .filter(o => o.d <= REACH).sort((a, b) => (b.t.open - a.t.open) || a.d - b.d)[0];
    const to = near ? near.t : { x: from.x + this.face.x * REACH * 0.7, y: from.y + this.face.y * REACH * 0.7 };
    this.shots++; this.lastShot = to;
    const shot = this.add.rectangle(from.x, from.y, 7, 3, SHOT[this.cls]).setStrokeStyle(1, 0x2a1420).setDepth(410);
    shot.rotation = Math.atan2(to.y - from.y, to.x - from.x);
    sfx.play('select');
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
    if (this.team) this.teamStep(dt);
    if (this.over) return;
    this.safeFor -= dt; this.dashFor -= dt; this.dashCool -= dt; this.shotCool -= dt;
    if (!this.frozen) {
      if (!this.down) this.move(dt);
      if (this.keys.SPACE.isDown) this.shoot();
      this.fire(dt);
      this.script.update(this, dt);
    }
    this.hero.setAlpha(this.down ? 0.35 : this.safeFor > 0 && Math.floor(time / 90) % 2 ? 0.4 : 1);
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
        if (s.left <= 0) { s.ball.setVisible(true); sfx.play('crack'); }
        return true;
      }
      s.fly -= dt;
      const k = 1 - Math.max(0, s.fly) / 320;
      s.ball.setPosition(s.fx + (s.x - s.fx) * k, s.fy + (s.y - s.fy) * k - Math.sin(k * Math.PI) * 26);
      if (s.fly > 0) return true;
      burst(this, s.x, s.y, 0xd8fbf4, 14, 24);
      s.ball.destroy(); s.g.destroy();
      if (Math.hypot(this.hero.x - s.x, (this.hero.y - s.y) * 1.7) < 17) this.hurt();
      return false;
    });
  }

  // ---------- the ending ----------

  end(won) {
    if (this.over) return;
    this.over = true;
    this.won = won;
    if (this.room) this.room.over = true;
    if (this.down) this.getUp(false);
    if (this.team) this.team.send(this.teamData(), true);   // tell the others at once
    this.clearShells();
    music.stop();
    // The recap is where the history gets its name: after you have done it.
    const S = this.script;
    const show = () => this.banner(won ? S.winTitle : 'SUNK', won ? S.recap : S.lost, () => this.leave(won));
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

  leave(won) {
    this.cfg.bossPhase = won ? 0 : this.phase;
    const secs = Math.round((Date.now() - this.startedAt) / 1000);
    const time = `${Math.floor(secs / 60)}:${String(secs % 60).padStart(2, '0')}`;
    const rows = [['YOU', CLASSES[this.cls].name, String(this.hits), String(5 - this.hearts), time]];
    if (this.team) this.team.peers().forEach(p => rows.push([String(p.name).slice(0, 12), CLASSES[p.cls] ? CLASSES[p.cls].name : '?', String(p.k || 0), String(5 - (p.h || 0)), time]));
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

// Break the Boss: one calm, turn-based boss fight that every chapter can use.
// The rules are in rules.js, each chapter's questions and pictures in bosses/.
// team.js says who is playing: alone, or up to four people in a room.

import { W, H, CLASSES } from '../config.js';
import { fitCamera } from '../core/pixel.js';
import { txt, button, burst, floatText } from '../core/ui.js';
import { clamp, truncate } from '../core/util.js';
import { sfx } from '../core/sfx.js';
import { music } from '../core/music.js';
import { heroKey } from '../core/skin.js';
import { sheetFor } from '../core/heroanim.js';
import { litHero } from './relight.js';
import { goHome } from '../core/launch.js';
import { testOn, skipButton } from '../core/testmode.js';
import { ensureFx } from '../fight/stage.js';
import { sealRift, SEAL_MS } from '../fight/riftseal.js';
import { LEVELS, PIPS } from './rules.js';
import { Team } from './team.js';
import { BOSSES } from './index.js';

const TOP = 168;                 // the picture is above this line, words below it
// you stand in front, teammates beside and behind you
const SHADOW = 0x3a3044;       // a part that has not joined the fight yet
const SPOTS = [{ x: 96, y: 153 }, { x: 64, y: 149 }, { x: 78, y: 163 }, { x: 38, y: 161 }];
const KEY = 'timeRift.bossLevel';

// how long each picture of an attack and of a flinch stays up
const ACT = { atk: [150, 210, 90, 130, 130, 130], hurt: [130, 150] };

export default class BossFightScene extends Phaser.Scene {
  constructor() { super('BossFight'); }

  init(cfg) { this.cfg = cfg; }

  // a boss whose pictures are files rather than painted in code
  preload() { const { art } = BOSSES[this.cfg.chapter.id]; if (art.files) Object.entries(art.files).forEach(([key, file]) => { if (!this.textures.exists(key)) this.load.image(key, 'assets/' + file); }); }

  create() {
    fitCamera(this);
    const { def, art } = BOSSES[this.cfg.chapter.id];
    this.def = def;
    this.art = art;
    ensureFx(this);
    art.paint(this);
    this.team = new Team(this.cfg, def);
    this.me = this.team.me;
    this.inbox = [];
    this.events.once('shutdown', () => this.team.destroy());
    this.ask = null;
    this.step = '';
    this.ended = false;
    this.t = 0;

    this.buildStage();
    this.panel = this.add.rectangle(0, TOP, W, H - TOP, 0x0e0a1c).setOrigin(0).setDepth(40);
    this.add.rectangle(0, TOP, W, 1, art.light, 0.8).setOrigin(0).setDepth(41);
    this.ui = this.add.container(0, 0).setDepth(42);
    this.input.keyboard.on('keydown', ev => this.onKey(ev));
    this.input.on('pointerdown', () => { if (this.step === 'read') this.go(); });
    music.play('battle');
    this.chooseLevel();
    this.team.on('sync', () => this.onSync());
    this.team.on('round', last => { this.inbox.push(last); this.pump(); });
  }

  get fight() { return this.team.fight; }
  get mine() { return this.fight.state.players[this.me]; }

  // ---------- the picture ----------

  buildStage() {
    const A = this.art;
    this.add.image(0, 0, A.back).setOrigin(0);
    this.aura = this.add.image(A.core[0], A.core[1], 'fx_glow').setScale(4).setTint(A.glow).setAlpha(0.16).setDepth(4);
    this.slide = { x: 330 };         // the whole boss, rolling in and recoiling as one
    this.bodyHome = { x: A.box[0] + A.box[2] / 2, y: A.box[1] + A.box[3] };
    this.body = this.add.image(this.bodyHome.x, this.bodyHome.y, A.body + '_f0').setOrigin(0.5, 1).setDepth(5);
    this.coreGlow = this.add.image(A.core[0], A.core[1], 'fx_glow').setTint(0xb98cff).setScale(0.7).setAlpha(0.25).setDepth(6);
    this.core = this.add.image(A.core[0], A.core[1], A.heart || 'bb_core').setScale(0.6).setAlpha(0.35).setDepth(7);
    this.front = A.front ? this.add.image(A.front[1][0], A.front[1][1], A.front[0] + '_f0').setOrigin(0).setDepth(A.front[2] || 15.7) : null;

    this.parts = {};
    this.def.parts.forEach((d, i) => {
      const [key, box, at, end, depth, markAt] = A.parts[d.id], x = box[0] + box[2] / 2, y = box[1] + box[3] / 2;
      const glow = this.add.image(at[0], at[1], 'fx_glow').setScale(2.6).setTint(A.glow).setAlpha(0).setDepth(depth - 0.5);
      const img = this.add.image(x, y, key + '_f0').setDepth(depth).setInteractive({ pixelPerfect: true, useHandCursor: true });
      const edge = this.add.image(x, y, key + '_f0_e').setDepth(depth + 0.1).setAlpha(0);
      const m = markAt || [at[0], at[1] - 44];
      const mark = txt(this, m[0], m[1], '', { title: true, size: 16, ox: 0.5, oy: 0.5, color: '#fff3c0' }).setStroke('#1a0c14', 4).setDepth(14);
      img.on('pointerover', () => this.aim(i)).on('pointerdown', () => { if (this.step === 'pick' && !this.fight.part(d.id).asleep) this.pick(d.id); });
      this.parts[d.id] = { d, i, key, x, y, at, end, glow, img, edge, mark, markX: m[0], cracks: '', f: 0, off: { x: 0, y: 0 } };
      if (d.sleeps) img.setTint(SHADOW);
    });
    this.showAim = false;
    this.frame = 0;
    this.bodyAt = -1;
    this.acts = {};
    this.tweens.add({ targets: this.slide, x: 0, duration: 1500, ease: 'Cubic.easeOut' });

    this.heroes = {};
    const line = this.team.people.slice().sort((a, b) => (b.id === this.me) - (a.id === this.me));
    line.forEach((p, i) => {
      const own = heroKey(this, p.cls, p.tone), sheet = sheetFor(this, own), home = SPOTS[i], z = 14 + home.y / 100;
      const lit = A.sun && sheet ? litHero(this, own, sheet, A.sun) : null;
      const shade = lit ? this.add.image(home.x, home.y - 4, lit.shadow).setOrigin(0.5, 0).setAlpha(0.5).setDepth(14) : this.add.ellipse(home.x, home.y, 20, 4, 0x0a0612, 0.5).setDepth(14);
      if (lit) this.add.image(home.x, home.y + 1, lit.grass).setOrigin(0.5, 1).setDepth(z + 0.005);
      const s = this.add.sprite(home.x, home.y, lit ? lit.key : sheet || own, sheet && !lit ? 0 : undefined).setOrigin(0.5, 1).setDepth(z);
      this.heroes[p.id] = { id: p.id, s, shade, home, hp: 1 };
    });
    this.board = this.add.container(0, 0).setDepth(21);

    // a little drifting dust, never more than 14 bits
    this.motes = Array.from({ length: 14 }, () => this.add.rectangle(Math.random() * W, Math.random() * TOP, 1, 1, A.motes, 0.55).setDepth(13));
    this.add.rectangle(0, 0, W, 18, 0x0a0612, 0.5).setOrigin(0).setDepth(20);
    txt(this, W / 2, 9, this.def.name.toUpperCase(), { title: true, ox: 0.5, oy: 0.5 }).setDepth(21);
    this.hearts = [];
    button(this, W - 44, 2, 40, 14, 'Leave', () => goHome(this, this.cfg), { size: 12, stroke: 0x6d6796 }).setDepth(21);
    if (testOn()) skipButton(this, null, () => { if (this.fight && !this.ended) this.team.win(); }, 'WIN >>', W - 116, 3);
  }

  update(time, delta) {
    const dt = Math.min(delta, 100);
    this.t += dt;
    const s = this.t / 1000;
    const A = this.art, sx = this.slide.x, tick = (fps, slow) => A.loop ? Math.floor(s * (A.fps ? A.fps[fps] : slow)) % A.loop : [0, 1, 2, 3, 2, 1][Math.floor(s * 6) % 6];
    this.frame = tick(0, 9);
    const b = this.shown('body', tick(1, 2.5));
    if (b !== this.bodyAt) this.body.setTexture(A.body + '_f' + (this.bodyAt = b));
    if (this.front) { const q = Math.floor(s * (A.fps ? A.fps[2] : 5)) % A.loop; if (q !== this.frontAt) this.front.setTexture(A.front[0] + '_f' + (this.frontAt = q)); }
    if (!this.ended) this.body.x = this.bodyHome.x + sx;
    this.aura.setAlpha(0.15 + Math.sin(s * 1.1) * 0.04);
    [this.aura, this.core, this.coreGlow].forEach(o => { o.x = A.core[0] + sx; });
    Object.values(this.parts).forEach(p => {
      if (!p.img.visible) return;
      const n = this.shown(p.d.id, this.frame);
      if (n !== p.f) { p.f = n; this.drawPart(p); }
      const dx = sx + p.off.x, aimed = this.showAim && this.aimed === p;
      p.img.setPosition(p.x + dx, p.y + p.off.y);
      p.edge.setPosition(p.img.x, p.img.y).setTint(aimed ? 0xffffff : A.glow).setAlpha(aimed ? 1 : p.lit ? 0.6 + Math.sin(s * 4) * 0.35 : 0);
      p.glow.setPosition(p.at[0] + dx, p.at[1] + p.off.y);
      p.mark.x = p.markX + dx;
      if (p.lit) p.glow.setAlpha(0.5 + Math.sin(s * 4) * 0.15);
    });
    this.motes.forEach((m, i) => { m.x -= dt * (0.004 + (i % 4) * 0.002); m.y -= dt * 0.003; if (m.x < 0 || m.y < 18) { m.x = 40 + Math.random() * W; m.y = 40 + Math.random() * 120; } });
    if (A.sun) Object.values(this.heroes).forEach(h => h.shade.setAlpha(h.s.angle < -20 ? 0 : 0.5));
    if (this.fight && this.fight.state.core) this.core.setScale(1 + Math.sin(s * 3) * 0.06);
    if (this.step === 'ask' && this.left != null) {
      this.left -= dt;
      this.timer.scaleX = clamp(this.left / this.total, 0, 1);
      if (this.left < 8000 && !this.hurry) { this.hurry = true; this.timer.setFillStyle(0xff8a5a); }
      if (this.left <= 0) this.answer(-1);
    }
  }

  // ---------- words under the picture ----------

  clear() { this.ui.removeAll(true); this.cards = null; this.timer = null; }
  put(...o) { this.ui.add(o); return o[0]; }
  say(str, color = '#ffffff') { return this.put(txt(this, W / 2, TOP + 12, str, { ox: 0.5, oy: 0.5, color, wrap: W - 16, align: 'center' })); }

  // your hearts on the bar, teammates in a short list under it
  showHearts() {
    const p = this.mine;
    this.hearts.forEach(h => h.destroy());
    this.hearts = Array.from({ length: p.max }, (_, i) => this.add.image(34 + i * 13, 9, i < this.heroes[this.me].hp ? 'bb_heart' : 'bb_heart0').setDepth(21));
    this.showTeam();
  }
  showTeam() {
    this.board.removeAll(true);
    const list = this.team.here().filter(id => id !== this.me);
    if (!list.length) return;
    this.board.add(this.add.rectangle(0, 18, 96, list.length * 13 + 3, 0x0a0612, 0.55).setOrigin(0));
    list.forEach((id, i) => {
      const y = 27 + i * 13, p = this.fight && this.fight.state.players[id], done = !this.team.waiting.includes(id);
      this.board.add(this.add.rectangle(4, y - 2, 4, 4, done ? 0x8ff0a8 : 0x4a4068).setOrigin(0));
      this.board.add(txt(this, 12, y, truncate(this.team.name(id), 7), { oy: 0.5, color: p && this.heroes[id].hp <= 0 ? '#ff8a9a' : '#ffffff' }));
      if (p) for (let k = 0; k < p.max; k++) this.board.add(this.add.rectangle(64 + k * 6, y - 2, 4, 4, k < this.heroes[id].hp ? 0xff5a6a : 0x3a3058).setOrigin(0));
    });
  }

  // ---------- keeping up with the team ----------

  onSync() {
    Object.values(this.heroes).forEach(h => { if (!this.team.here().includes(h.id) && h.s.visible) { h.s.setVisible(false); h.shade.setVisible(false); floatText(this, h.home.x, h.home.y - 40, this.team.name(h.id) + ' left', '#c9b8ff'); } });
    this.showTeam();
    if (this.step === 'wait') this.showWait();
    if (this.step === 'pick') this.showPicks();
  }
  showPicks() {
    this.cards.forEach((k, i) => {
      if (!k.tag) return;
      const who = Object.keys(this.team.s.picks).filter(id => id !== this.me && this.team.s.picks[id] === this.choices[i].id).map(id => this.team.name(id));
      k.tag.setText(who.map(n => n.slice(0, who.length > 2 ? 3 : who.length > 1 ? 4 : 9)).join(' '));
      if (k.note) k.note.setVisible(!who.length);
    });
  }
  showWait() {
    const who = this.team.waiting.filter(id => id !== this.me).map(id => this.team.name(id));
    if (!this.waitText || !this.waitText.active) this.waitText = this.put(txt(this, W - 6, TOP - 2, '', { ox: 1, oy: 1, color: '#c9b8ff' }).setStroke('#0e0a1c', 4));
    this.waitText.setText(who.length ? 'Waiting for ' + who.join(', ') : '');
  }
  // Done with my part of the round: show what happened once everyone is.
  wait() { this.step = 'wait'; this.showAim = false; this.showWait(); this.pump(); }
  pump() {
    if (!this.inbox.length || this.ended) return;
    const over = this.inbox.some(x => x.ev.some(e => e.t === 'won' || e.t === 'again'));
    // the team moved on without me (I was away): catch up
    if (['pick', 'ask', 'lost'].includes(this.step) || (over && this.step === 'read')) this.step = 'wait';
    if (this.step !== 'wait') return;
    const { ev } = this.inbox.shift();
    if (this.waitText) this.waitText.destroy();
    this.waitText = null;
    if (ev[0] && ev[0].t === 'start') this.intro();
    else if (ev[0] && ev[0].t === 'again') this.restart();
    else this.play(ev);
  }

  chooseLevel() {
    this.step = 'level';
    this.clear();
    this.say(this.team.many ? 'How hard should it be for you?' : 'How hard should it be?');
    let last = 'normal';
    try { last = localStorage.getItem(KEY) || last; } catch (e) { /* private window */ }
    this.choices = Object.values(LEVELS);
    this.cards = this.choices.map((L, i) => this.card(i, L.name, L.desc.split(', ').join('\n'), () => this.begin(L.id)));
    this.point(Math.max(0, this.choices.findIndex(L => L.id === last)));
  }

  card(i, title, text, fn) {
    const w = 152, x = 6 + i * 158, y = TOP + 24;
    const c = this.put(this.add.container(x, y));
    const r = this.add.rectangle(0, 0, w, 74, 0x1d1636).setOrigin(0).setStrokeStyle(1, 0x5b4f8c).setInteractive({ useHandCursor: true });
    const a = txt(this, 8, 4, `${i + 1}  ${title}`, { color: '#ffe9a8' });
    const b = txt(this, 8, 20, text, { color: '#c9c2ea', wrap: w - 14, spacing: -2 });
    c.add([r, a, b]);
    r.on('pointerover', () => this.point(i)).on('pointerdown', fn);
    return { c, r, fn };
  }

  point(i) {
    if (!this.cards || !this.cards[i]) return;
    this.at = i;
    this.cards.forEach((k, j) => k.r.setStrokeStyle(j === i ? 2 : 1, j === i ? 0xffe9a8 : 0x5b4f8c).setFillStyle(j === i ? 0x33275c : 0x1d1636));
    if (this.step === 'pick') { this.aimed = this.parts[this.choices[i].id]; this.showAim = true; }
  }

  // Pointing at a part in the picture lights its card.
  aim(i) { if (this.step === 'pick') this.point(this.choices.findIndex(c => c.id === this.def.parts[i].id)); }

  onKey(ev) {
    const k = ev.key, go = k === ' ' || k === 'Enter';
    if (ev.repeat) return;
    if (this.step === 'read') { if (go) this.go(); return; }
    if (this.step === 'ask') {
      if (k >= '1' && k <= String(this.ask.options.length)) this.answer(Number(k) - 1);
      const move = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -2, ArrowDown: 2 }[k];
      if (move) { const n = this.at + move; if (n >= 0 && n < this.opts.length) this.markOption(n); }
      if (go && this.at >= 0) this.answer(this.at);
      return;
    }
    if (!this.cards) return;
    if (k >= '1' && k <= String(this.cards.length)) this.cards[Number(k) - 1].fn();
    else if (k === 'ArrowLeft' || k === 'ArrowRight') this.point((this.at + (k === 'ArrowLeft' ? -1 : 1) + this.cards.length) % this.cards.length);
    else if (go) this.cards[this.at].fn();
  }

  // Wait until the player presses on, then run fn. ms: carry on by itself after that long.
  read(fn, ms) {
    this.step = 'read';
    this.next = fn;
    this.readAt = this.time.now;
    if (this.auto) this.auto.remove();
    this.auto = ms ? this.time.delayedCall(ms, () => this.go(true)) : null;
    if (!ms) this.put(txt(this, W - 6, TOP - 2, 'SPACE >', { ox: 1, oy: 1, color: '#ffe9a8' }).setStroke('#0e0a1c', 4));
  }
  go(force) {
    if (this.step !== 'read' || (!force && this.time.now - this.readAt < 350)) return;
    this.step = 'busy';
    if (this.auto) this.auto.remove();
    this.auto = null;
    const fn = this.next;
    this.next = null;
    fn();
  }

  // ---------- a round ----------

  begin(level) {
    try { localStorage.setItem(KEY, level); } catch (e) { /* private window */ }
    sfx.play('select');
    this.level = level;
    this.startedAt = Date.now();
    this.clear();
    this.say(LEVELS[level].name + ' it is.', '#c9b8ff');
    this.step = 'wait';
    this.showWait();
    this.team.send({ k: 'level', v: level });
  }

  intro() {
    this.syncHearts();
    this.clear();
    this.say(this.def.line, '#c9b8ff');
    this.put(txt(this, W / 2, TOP + 44, this.def.rule, { ox: 0.5, oy: 0.5, color: '#ffe9a8', wrap: W - 10, align: 'center' }));
    this.put(txt(this, W / 2, TOP + 76, this.team.many ? 'One block covers the team, but a wrong answer leaves you open.' : 'Break all three parts, then the core.', { ox: 0.5, oy: 0.5, color: '#ffffff' }));
    sfx.play('drum');
    this.nudge(this.slide, { x: 0 }, { x: -12 }, 220);
    this.read(() => this.round());
  }

  syncHearts() {
    Object.values(this.heroes).forEach(h => { const p = this.fight.state.players[h.id]; if (p) h.hp = p.hearts; });
    this.showHearts();
  }

  // Shows which part is about to act.
  showMove() {
    const s = this.fight.state;
    Object.values(this.parts).forEach(p => {
      p.lit = s.glow === p.d.id;
      if (!p.lit) p.glow.setAlpha(0);
      p.mark.setText(!p.lit ? '' : this.def.every > 1 ? (s.count > 1 ? String(s.count) : 'NOW') : '!');
      p.mark.setColor(p.lit && this.def.every > 1 && s.count === 1 ? '#ff8a5a' : '#fff3c0');
    });
  }

  round() {
    const s = this.fight.state;
    if (!this.mine) { this.leave(false); return; }       // away so long that the team went on
    this.syncHearts();
    this.showMove();
    if (this.mine.hearts <= 0) {
      const open = this.fight.open();
      this.clear();
      this.say('You are down! A right answer gets you back up.', '#ffb0a0');
      this.read(() => this.question(s.core ? 'core' : open[Math.floor(Math.random() * open.length)].id), 2200);
      return;
    }
    if (s.core) { this.question('core'); return; }
    this.step = 'pick';
    this.clear();
    const loading = this.def.every > 1, now = s.count <= 1, d = this.def.parts.find(p => p.id === s.glow);
    this.say(!d ? (s.rest ? this.def.resting : `${this.def.name} has no move left. Strike!`) : this.fight.fever(d.id) ? `${d.attack}! Nothing can block it.`
      : !loading ? `${d.attack}! Block it, or hit another part.`
      : now ? `${d.attack}. It comes THIS round!`
        : `${d.attack}. It comes in ${s.count} rounds.`, now && loading ? '#ff9a6a' : '#ffffff');
    this.choices = this.fight.open();
    this.cards = this.choices.map((p, i) => {
      const def = this.def.parts.find(x => x.id === p.id), lit = p.id === s.glow, scar = this.fight.scarOn(this.me, p.id);
      const card = this.card(i, def.name, def.topic, () => this.pick(p.id));
      const n = this.fight.cracks(p.id, scar), guard = this.fight.guardOf(p.id);
      const what = lit && now && !this.fight.fever(p.id) ? (loading ? 'Stops it, ' : 'Blocks, ') : '';
      const cracks = `${n} crack${n > 1 ? 's' : ''}`;
      card.c.add(txt(this, 8, 37, what + cracks, { color: lit && now ? '#9cf0b0' : '#ffffff' }));
      // beside the health bar, so it can never run into the words above
      card.note = txt(this, 147, 55, scar ? 'missed one' : guard ? 'guarded' : '', { ox: 1, color: scar ? '#ffb0e0' : '#b8b4d8' });
      card.c.add(card.note);
      for (let k = 0; k < PIPS; k++) card.c.add(this.add.rectangle(8 + k * 16, 60, 13, 6, k < this.pipsOf(p.hp) ? 0xff8a6a : 0x3a3058).setOrigin(0).setStrokeStyle(1, 0x120a18));
      card.tag = txt(this, 147, 55, '', { ox: 1, color: '#9fe8ff' });
      card.c.add(card.tag);
      return card;
    });
    this.point(clamp(this.at || 0, 0, this.cards.length - 1));
    this.showPicks();
  }

  pick(id) {
    if (this.step !== 'pick') return;
    sfx.play('select');
    this.step = 'busy';
    this.team.send({ k: 'pick', part: id });
    this.question(id);
  }

  question(id) {
    const L = LEVELS[this.level], q = this.ask = this.fight.ask(this.me, id);
    this.clear();
    this.aimed = this.parts[id] || null;
    this.showAim = !!this.aimed;
    this.say(q.q, q.scar ? '#ffb0e0' : '#ffffff');
    this.opts = q.options.map((o, i) => {
      const x = 6 + (i % 2) * 236, y = TOP + 26 + Math.floor(i / 2) * 37;
      const c = this.put(this.add.container(x, y));
      const r = this.add.rectangle(0, 0, 232, 33, 0x1d1636).setOrigin(0).setStrokeStyle(1, 0x5b4f8c).setInteractive({ useHandCursor: true });
      c.add([r, txt(this, 8, 16, String(i + 1), { oy: 0.5, color: '#ffe9a8' }), txt(this, 22, 16, o, { oy: 0.5, wrap: 206, spacing: -4 })]);
      r.on('pointerover', () => { if (this.step === 'ask') this.markOption(i); }).on('pointerdown', () => this.answer(i));
      return { c, r };
    });
    this.at = -1;
    this.hurry = false;
    this.left = L.secs ? L.secs * 1000 : null;
    this.total = this.left;
    if (this.left) this.timer = this.put(this.add.rectangle(0, TOP + 1, W, 3, 0x8fd0ff).setOrigin(0));
    this.step = 'ask';
    this.markOption(-1);
  }

  markOption(n) {
    this.at = n;
    this.opts.forEach((o, i) => {
      const gold = testOn() && i === this.ask.answer;
      o.r.setStrokeStyle(i === n || gold ? 2 : 1, gold ? 0xffd75e : i === n ? 0xffffff : 0x5b4f8c).setFillStyle(i === n ? 0x33275c : 0x1d1636);
    });
  }

  answer(i) {
    if (this.step !== 'ask') return;
    this.step = 'busy';
    const q = this.ask, right = i === q.answer || (testOn() && i >= 0);
    this.opts.forEach((o, j) => {
      const good = j === q.answer, mine = j === i;
      o.r.disableInteractive().setFillStyle(good ? 0x1f5a3c : mine ? 0x6a2236 : 0x151028).setStrokeStyle(good || mine ? 2 : 1, good ? 0x8ff0a8 : mine ? 0xff8a9a : 0x3a3058);
      if (!good && !mine) o.c.setAlpha(0.45);
    });
    if (this.timer) this.timer.setVisible(false);
    this.ui.list[0].setText((i < 0 ? 'Out of time. ' : '') + q.why).setColor(right ? '#a8f5b8' : '#ffd0a8');
    sfx.play(right ? 'ok' : 'bad');
    this.showAim = false;
    this.right = right;
    this.answeredAt = this.time.now;
    this.team.send({ k: 'turn', part: q.part, n: q.n, ok: right });
    // A miss waits, so there is time to read the right answer.
    if (right) this.wait(); else this.read(() => this.wait());
  }

  // Shows what happened, one thing at a time.
  play(events) {
    this.step = 'busy';
    const list = events.slice();
    const step = () => {
      const e = list.shift();
      if (!e) {
        if (this.ended) return;
        if (this.inbox.length) { this.wait(); return; }
        if (this.fight.state.over === 'lost') { this.lose(); return; }
        const read = this.right ? Math.max(200, 2600 - (this.time.now - this.answeredAt)) : 200;   // time to read why it was right
        this.read(() => { if (this.inbox.length) this.wait(); else this.round(); }, read);
        return;
      }
      let ms = this['on_' + e.t] ? this['on_' + e.t](e) : 0;
      if (e.t === 'hit' && list[0] && list[0].t === 'hit') ms = 420;      // teammates strike one after another
      if (ms) this.time.delayedCall(ms, step); else step();
    };
    step();
  }

  // Every part (and the body) has its own attack and hurt pictures after its idle
  // ones: 6 for an attack, let go on the third, then 2 for a flinch. Layers that
  // belong to one creature (art.together) always act as one.
  act(id, kind) {
    const A = this.art, pack = (A.together || []).find(g => g.includes(id)) || [id];
    if (!pack.some(k => this.textures.exists((k === 'body' ? A.body : this.parts[k].key) + '_f' + A.loop))) return 0;
    pack.forEach(k => { this.acts[k] = { kind, t: this.t }; });
    return kind === 'atk' ? ACT.atk[0] + ACT.atk[1] : 0;
  }
  shown(k, idle) {
    const a = this.acts[k];
    if (!a) return idle;
    let left = this.t - a.t, i = 0;
    while (i < ACT[a.kind].length && left >= ACT[a.kind][i]) left -= ACT[a.kind][i++];
    if (i < ACT[a.kind].length) return this.art.loop + (a.kind === 'hurt' ? ACT.atk.length : 0) + i;
    delete this.acts[k];
    return idle;
  }
  spot(id) { const p = this.parts[id]; return p ? { x: p.at[0], y: p.at[1] } : { x: this.art.core[0], y: this.art.core[1] }; }
  // the right picture for this moment: walking frame plus how cracked it is
  drawPart(p) { const n = p.key + '_f' + p.f; p.img.setTexture(n + p.cracks); p.edge.setTexture(this.textures.exists(n + p.cracks + '_e') ? n + p.cracks + '_e' : n + '_e'); }
  pipsOf(hp) { return Math.ceil(hp / this.fight.state.hp * PIPS); }
  crack(p, hp) { const k = this.pipsOf(hp); p.cracks = k >= PIPS || !k ? '' : '_c' + (PIPS - k); this.drawPart(p); }
  nudgeHero(h, to, ms) { this.nudge(h.s, { x: h.home.x, y: h.home.y }, to, ms); }
  fall(h) { this.tweens.killTweensOf(h.s); h.s.setPosition(h.home.x, h.home.y); this.tweens.add({ targets: h.s, angle: -80, duration: 300 }); }
  stand(h) { this.tweens.killTweensOf(h.s); h.s.setPosition(h.home.x, h.home.y); this.tweens.add({ targets: h.s, angle: 0, duration: 220 }); }
  shake(ms, amt) { this.cameras.main.shake(ms, amt); }
  shards(x, y, n) {
    for (let i = 0; i < n; i++) {
      const r = this.add.rectangle(x + (Math.random() - 0.5) * 34, y + (Math.random() - 0.5) * 30, 2 + Math.random() * 4, 2 + Math.random() * 3, i % 3 ? this.art.shard : 0x5a4450).setDepth(18);
      this.tweens.add({ targets: r, x: r.x + (Math.random() - 0.5) * 70, y: r.y + 40 + Math.random() * 50, angle: 200, alpha: 0, duration: 600 + Math.random() * 350, ease: 'Quad.easeIn', onComplete: () => r.destroy() });
    }
  }

  // Move something and bring it back. Starting a new move first puts it home,
  // so two moves close together never leave it out of place.
  nudge(o, home, to, duration) {
    this.tweens.killTweensOf(o);
    Object.assign(o, home);
    this.tweens.add({ targets: o, ...to, duration, yoyo: true, ease: 'Quad.easeOut', onComplete: () => Object.assign(o, home) });
  }

  // the hero leaps and throws a bolt of rift light
  on_hit(e) {
    const to = this.spot(e.part), big = e.dmg >= 2, h = this.heroes[e.pid], HERO = h.home;
    sfx.play('whoosh');
    this.nudgeHero(h, { x: HERO.x + 20, y: HERO.y - 18 }, 170);
    const bolt = this.add.image(HERO.x + 26, HERO.y - 28, 'bb_shot').setDepth(19).setScale(big ? 1.4 : 1).setVisible(false);
    bolt.rotation = Math.atan2(to.y - bolt.y, to.x - bolt.x);
    this.tweens.add({ targets: bolt, x: to.x, y: to.y, duration: 240, delay: 170, ease: 'Quad.easeIn', onStart: () => bolt.setVisible(true), onComplete: () => {
      bolt.destroy();
      sfx.play(big ? 'boom' : 'hit');
      this.shake(big ? 160 : 90, big ? 0.006 : 0.003);
      burst(this, to.x, to.y, 0xfff0b0, big ? 16 : 9, big ? 46 : 30);
      floatText(this, to.x, to.y - 12, '-' + e.dmg, e.scar ? '#ffb0e0' : '#ffe9a8', { title: true, size: big ? 16 : 8 });
      this.act(e.part === 'core' ? 'body' : e.part, 'hurt');
      if (e.part === 'core') {
        this.tweens.add({ targets: this.coreGlow, scale: 3, duration: 130, yoyo: true });
        this.shards(to.x, to.y, 5);
        this.corePips();
        return;
      }
      const p = this.parts[e.part];
      this.shards(to.x, to.y, 3 * e.dmg);
      this.crack(p, e.hp);
      p.img.setTintFill(0xffffff);
      this.time.delayedCall(70, () => p.img.clearTint());
      this.nudge(p.off, { x: 0, y: 0 }, { x: 3 + e.dmg * 2 }, 80);
    } });
    return 760;
  }

  on_miss() { return 0; }

  on_break(e) {
    const p = this.parts[e.part];
    sfx.play('explode');
    this.shake(260, 0.008);
    const { x, y } = this.spot(e.part);
    this.shards(x, y, 26);
    burst(this, x, y, 0xffffff, 18, 60);
    p.lit = false;
    p.glow.setAlpha(0);
    p.edge.setVisible(false);
    p.mark.setText('');
    p.img.disableInteractive();
    this.tweens.killTweensOf(p.off);
    const gone = () => p.img.setVisible(false);
    if (p.end === 'run') {           // it turns tail and bolts
      p.img.setFlipX(true);
      this.tweens.add({ targets: p.off, x: 340, duration: 1300, ease: 'Quad.easeIn', onComplete: gone });
    } else if (p.end === 'fall') {   // it tips over and drops
      this.tweens.add({ targets: p.off, y: 46, duration: 520, ease: 'Quad.easeIn' });
      this.tweens.add({ targets: p.img, angle: -9, alpha: 0, duration: 620, ease: 'Quad.easeIn', onComplete: gone });
    } else {                         // it goes to pieces where it stands
      p.cracks = '_c3';
      this.drawPart(p);
      for (let i = 1; i < 4; i++) this.time.delayedCall(i * 90, () => this.shards(p.x + (Math.random() - 0.5) * p.img.width * 0.7, p.y, 10));
      this.tweens.add({ targets: p.img, alpha: 0, duration: 520, onComplete: gone });
    }
    this.nudge(this.slide, { x: 0 }, { x: 8 }, 90);
    this.shout(x, y - 10, p.d.gone, '#ffe9a8');
    return 1400;
  }

  on_heal(e) {
    sfx.play('heal');
    e.list.forEach(({ pid, hearts }) => this.lift(pid, hearts, 0xff7a8a));
    this.showHearts();
    return 300;
  }
  lift(pid, hearts, color) {
    const h = this.heroes[pid];
    if (h.hp <= 0) this.stand(h);
    h.hp = hearts;
    burst(this, h.home.x, h.home.y - 18, color, 8, 22);
  }
  on_rise(e) {
    sfx.play('heal');
    this.lift(e.pid, e.hearts, 0x9cf0b0);
    this.showHearts();
    floatText(this, this.heroes[e.pid].home.x, this.heroes[e.pid].home.y - 44, e.pid === this.me ? 'You are up!' : this.team.name(e.pid) + ' is up!', '#9cf0b0');
    return 600;
  }

  on_block(e) {
    const p = this.parts[e.part];
    if (e.broke) { this.shout(200, 40, this.def.every > 1 ? 'The shot is off!' : 'Its attack falls apart!', '#9cf0b0'); return 500; }
    if (p) p.lit = false;
    if (p) p.glow.setAlpha(0);
    const HERO = this.heroes[e.pid].home;
    return 480 + this.strike(e.part, HERO, shot => {
      sfx.play('pass');
      const s = this.add.ellipse(HERO.x + 20, HERO.y - 18, 10, 46, 0x9fe8ff, 0.55).setStrokeStyle(2, 0xffffff).setDepth(18);
      this.tweens.add({ targets: s, scaleX: 1.8, alpha: 0, duration: 380, onComplete: () => s.destroy() });
      burst(this, HERO.x + 24, HERO.y - 18, 0x9fe8ff, 10, 28);
      floatText(this, HERO.x + 30, HERO.y - 52, 'Blocked!', '#9fe8ff');
      if (shot) this.tweens.add({ targets: shot, x: HERO.x + 120, y: 60, alpha: 0, angle: 300, duration: 420, onComplete: () => shot.destroy() });
    });
  }

  // One attack: the part winds up, then lets go in its own way (art.moves), and
  // `land` runs when it reaches the hero. Gives back how long that takes.
  //   shots   muskets, bows, cannon: from [[x, y], ...], shot, smoke, gap
  //   charge  the part (or with whole, all of the boss) rushes `by` px and returns
  //   wave    dust runs along the ground   cloud  a drift of sickness   ring  sound
  strike(id, HERO, land) {
    const A = this.art, p = this.parts[id], m = (A.moves || {})[id] || {}, wait = this.act(id === 'core' ? 'body' : id, 'atk');
    const here = this.spot(id), from = m.from || [[here.x, here.y]], to = { x: HERO.x + 14, y: HERO.y - 18 };
    const go = (ms, fn) => this.time.delayedCall(ms, fn);
    if (m.kind === 'charge') {
      const o = m.whole || !p ? this.slide : p.off, ms = 260;
      go(wait, () => {
        sfx.play('rumble');
        this.tweens.killTweensOf(o);
        o.x = 0;
        from.forEach(([x, y], i) => this.puff(x, y, { dx: 26 + i * 8, dy: -6, tint: m.tint }));
        this.tweens.add({ targets: o, x: -m.by, duration: ms, ease: 'Quad.easeIn', onComplete: () => {
          land(null);
          if (m.turn && p) [p.img, p.edge].forEach(q => q.setFlipX(true));          // small ones run back the way they came
          this.tweens.add({ targets: o, x: 0, duration: 620, ease: 'Sine.easeInOut', onComplete: () => { if (m.turn && p) [p.img, p.edge].forEach(q => q.setFlipX(false)); } });
        } });
      });
      return wait + ms + 160;
    }
    if (m.kind === 'wave' || m.kind === 'cloud') {
      const [[x, y]] = from, low = m.kind === 'wave', n = low ? 9 : 7, gap = low ? 42 : 55, end = { x: HERO.x + 12, y: low ? HERO.y - 4 : to.y };
      go(wait, () => { sfx.play(low ? 'boom' : 'gulp'); if (low) this.shake(260, 0.005); });
      for (let i = 0; i < n; i++) go(wait + i * gap, () => {
        const u = i / (n - 1), bob = low ? 0 : Math.sin(u * 3.1) * -10;
        this.puff(x + (end.x - x) * u, y + (end.y - y) * u + bob, { dx: low ? -4 : -14, dy: low ? -9 : -3, tint: m.tint, scale: low ? 1.1 + (i % 3) * 0.25 : 1 + (i % 2) * 0.4, ms: low ? 560 : 680 });
      });
      go(wait + n * gap, () => land(null));
      return wait + n * gap;
    }
    if (m.kind === 'ring') {
      const [[x, y]] = from, ms = 520;
      for (let i = 0; i < 3; i++) go(wait + i * 130, () => {
        if (!i) sfx.play('drum');
        const r = this.add.ellipse(x, y, 20, 20).setStrokeStyle(2, m.tint || A.light, 0.9).setDepth(18);
        this.tweens.add({ targets: r, x: to.x, y: to.y, scaleX: 3, scaleY: 3.4, alpha: 0.15, duration: ms, onComplete: () => r.destroy() });
      });
      go(wait + ms, () => land(null));
      return wait + ms;
    }
    const gap = m.gap || 0, ms = m.ms || 260, key = m.shot || A.shot, big = m.big || 1;
    from.forEach(([x, y], i) => go(wait + i * gap, () => {
      const turn = Math.atan2(to.y - y, to.x - x), last = i === from.length - 1;
      sfx.play(m.sound || (m.smoke ? 'boom' : 'whoosh'));
      if (m.smoke) {
        this.flash(x, y, (turn + Math.PI) / 2, big);
        for (let k = 0; k < 2 + big; k++) this.puff(x - 4 * k * big, y - k, { dx: -10 * big + k * 7, dy: -9 - k * 5, tint: m.tint, scale: big > 1 ? (0.7 + k * 0.25) * big : 0.9 + k * 0.3, ms: 800 + k * 200 });
        this.shake(90 * big, 0.002 * big);
      }
      const shot = this.add.image(x, y, key).setDepth(19).setScale(m.point ? 1 : 0.6 * big).setRotation(m.point ? turn : 0);
      this.tweens.add({ targets: shot, x: to.x, y: to.y + (last ? 0 : (i % 3 - 1) * 8), ...(m.point ? {} : { scale: 0.95 * big, angle: -200 }), duration: ms, ease: m.point ? 'Linear' : 'Quad.easeIn', onComplete: () => {
        if (last) { land(shot); return; }
        burst(this, shot.x, shot.y, A.light, 4, 16);
        shot.destroy();
      } });
    }));
    return wait + gap * (from.length - 1) + ms;
  }

  // a puff of smoke or dust that swells, drifts and thins out
  puff(x, y, { dx = 0, dy = -8, tint = 0xe8dccb, scale = 1, ms = 640 } = {}) {
    const o = this.add.image(x, y, 'bb_puff0').setTint(tint).setScale(scale).setDepth(18);
    this.tweens.add({ targets: o, x: x + dx, y: y + dy, duration: ms, ease: 'Quad.easeOut', onUpdate: t => o.setTexture('bb_puff' + Math.min(5, Math.floor(t.progress * 6))), onComplete: () => o.destroy() });
  }
  flash(x, y, turn, big) {
    const o = this.add.image(x, y, 'bb_flash').setOrigin(0.12, 0.5).setRotation(turn).setScale(big).setDepth(18.5), g = this.add.image(x, y, 'fx_glow').setTint(0xffc060).setScale(1.6 * big).setAlpha(0.7).setDepth(18.4);
    this.time.delayedCall(90, () => { o.destroy(); g.destroy(); });
  }

  on_hurt(e) {
    const big = e.dmg > 1;
    const hit = e.list.map(x => ({ ...x, h: this.heroes[x.pid] })), mid = { x: hit.reduce((n, x) => n + x.h.home.x, 0) / hit.length, y: hit.reduce((n, x) => n + x.h.home.y, 0) / hit.length };
    return 560 + this.strike(e.part, mid, shot => {
      if (shot) shot.destroy();
      sfx.play('hit');
      this.shake(big ? 260 : 130, big ? 0.01 : 0.005);
      hit.forEach(({ h, hearts }) => {
        h.hp = hearts;
        burst(this, h.home.x, h.home.y - 16, 0xff6a6a, big ? 18 : 10, 34);
        h.s.setTint(0xff8080);
        this.time.delayedCall(260, () => h.s.clearTint());
        if (hearts <= 0) this.fall(h); else this.nudgeHero(h, { x: h.home.x - (big ? 22 : 12) }, 100);
        floatText(this, h.home.x, h.home.y - 40, '-' + e.dmg, '#ff8a9a', { title: true });
      });
      this.showHearts();
    });
  }

  on_mend(e) {
    const p = this.parts[e.part];
    sfx.play('pulse');
    this.crack(p, e.hp);
    const { x, y } = this.spot(e.part);
    burst(this, x, y, this.art.glow, 10, 26);
    this.shout(x, y - 6, 'It grew back!', '#c6f06a');
    return 700;
  }

  // news from the fight, one line at a time: a new line takes the old one's place
  shout(...a) { this.hush(); this.news = floatText(this, ...a); }
  hush() { if (this.news?.active) { this.tweens.killTweensOf(this.news); this.news.destroy(); } this.news = null; }

  // big news, across the top of the picture so the answer below stays readable
  banner(str, color) {
    this.hush();
    const t = this.news = txt(this, W / 2, 34, str, { ox: 0.5, oy: 0.5, color }).setStroke('#12081a', 4).setDepth(22);
    this.tweens.add({ targets: t, alpha: 0, delay: 1700, duration: 300, onComplete: () => t.destroy() });
  }

  // a part that was waiting in the shadows joins the fight
  on_wake(e) {
    const p = this.parts[e.part];
    sfx.play('phase');
    this.shake(400, 0.004);
    p.img.clearTint();
    p.off.x = 26;
    this.tweens.add({ targets: p.off, x: 0, duration: 700, ease: 'Cubic.easeOut' });
    this.banner(p.d.wakes, '#ffd08a');
    return 1500;
  }

  // its own move cost it dearly: a storm at sea
  on_storm(e) {
    const p = this.parts[e.part], { x, y } = this.spot(e.part);
    sfx.play('pulse');
    this.shake(700, 0.004);
    const dim = this.add.rectangle(0, 0, W, TOP, 0x0c1830, 0).setOrigin(0).setDepth(17);
    this.tweens.add({ targets: dim, fillAlpha: 0.4, duration: 250, yoyo: true, hold: 500, onComplete: () => dim.destroy() });
    for (let i = 0; i < 40; i++) {
      const r = this.add.rectangle(x - 90 + Math.random() * 230, -20 - Math.random() * 60, 1, 12, 0xbfd8ff, 0.6).setAngle(20).setDepth(18);
      this.tweens.add({ targets: r, x: r.x - 60, y: TOP - 8, duration: 420, delay: Math.random() * 500, onComplete: () => r.destroy() });
    }
    this.time.delayedCall(500, () => { this.crack(p, e.hp); this.shards(x, y, 10); });
    this.banner(e.left ? p.d.storm : p.d.spent, '#bfe0ff');
    return 1800;
  }

  // all three parts gone: the core opens and the boss leans in
  on_core() {
    sfx.play('phase');
    this.shake(500, 0.004);
    this.core.setAlpha(1).setScale(1);
    this.coreGlow.setAlpha(0.9).setScale(2);
    this.tweens.add({ targets: this.art.heart ? this.coreGlow : [this.core, this.coreGlow], angle: 360, duration: 800 });
    this.shout(W / 2 - 40, 44, 'The core is open!', '#e6d0ff', { size: 32 });
    this.corePips();
    return 1700;
  }

  corePips() {
    const c = this.fight.state.core;
    (this.pips || []).forEach(p => p.destroy());
    this.pips = [];
    const [x, y] = this.art.core;
    if (c) for (let k = 0; k < PIPS; k++) this.pips.push(this.add.rectangle(x - 27 + k * 14, y + 24, 11, 5, k < this.pipsOf(c.hp) ? 0xcda8ff : 0x2a2044).setOrigin(0).setStrokeStyle(1, 0x120a18).setDepth(12));
  }

  // ---------- the end ----------

  on_won() { this.win(); return 0; }

  lose() {
    this.step = 'lost';
    sfx.play('lose');
    this.clear();
    Object.values(this.heroes).forEach(h => { if (h.s.angle > -40) this.fall(h); });
    this.say(this.def.lost, '#ffb0a0');
    const kept = this.fight.broken();
    this.choices = [0, 1];
    this.cards = [
      this.card(0, 'Try again', kept ? `Full hearts. The ${kept === 1 ? 'part' : kept + ' parts'} you broke stay${kept === 1 ? 's' : ''} broken.` : 'Full hearts, from the start.', () => this.retry()),
      ...(this.cfg.room ? [] : [this.card(1, 'Change difficulty', 'Starts over.', () => this.scene.restart(this.cfg))]),
      this.card(this.cfg.room ? 1 : 2, 'Leave', 'See what you missed.', () => this.leave(false))
    ];
    this.point(0);
  }

  retry() {
    sfx.play('select');
    this.step = 'wait';
    this.team.send({ k: 'again' });
  }

  restart() {
    Object.values(this.heroes).forEach(h => this.stand(h));
    this.def.parts.forEach(d => { const p = this.parts[d.id]; if (!this.fight.part(d.id).broken) this.crack(p, this.fight.state.hp); });
    if (this.fight.state.core) this.corePips();
    this.round();
  }

  win() {
    if (this.ended) return;
    this.ended = true;
    this.step = 'won';
    this.clear();
    music.stop();
    this.say(this.def.won, '#a8f5b8');
    if (this.cfg.room) this.cfg.room.over = true;
    (this.pips || []).forEach(p => p.destroy());
    Object.values(this.parts).forEach(p => { p.lit = false; p.img.setVisible(false); p.edge.setVisible(false); p.glow.setAlpha(0); p.mark.setText(''); });
    const fx = this.add.container(0, 0).setDepth(30), [x, y] = this.art.core;
    this.core.setVisible(false);
    sealRift(this, fx, x, y, {
      pull: this.body, pullGlow: this.coreGlow, size: 1.2,
      shake: (p, ms) => this.shake(ms, 0.004), flash: () => {},
      onSealed: () => Object.values(this.heroes).forEach((h, i) => { this.stand(h); this.tweens.add({ targets: h.s, y: h.home.y - 10, duration: 200, delay: 240 + i * 90, yoyo: true, repeat: 2 }); })
    });
    this.time.delayedCall(SEAL_MS + 1500, () => this.leave(true));
  }

  leave(won) {
    const players = this.fight.state.players, blank = { missed: [], right: 0, total: 0, lost: 0 }, p = players[this.me] || blank;
    const secs = Math.round((Date.now() - this.startedAt) / 1000), time = `${Math.floor(secs / 60)}:${String(secs % 60).padStart(2, '0')}`;
    const broken = this.fight.broken();
    const summary = {
      result: won ? 'won' : 'lost', bossName: this.def.name, bossHpLeft: won ? 0 : 1 - broken / 4, durationMs: secs * 1000, supers: 0, players: [],
      missed: p.missed.map(m => ({ kind: 'boss', label: m.q, detail: m.a, count: 1 })),
      table: { heads: ['PLAYER', 'CLASS', 'RIGHT', 'HEARTS LOST', 'TIME'], rows: Object.keys(this.heroes).filter(id => players[id] || id === this.me).map(id => {
        const q = players[id] || blank;
        return [id === this.me ? 'YOU' : this.team.name(id), CLASSES[this.team.people.find(x => x.id === id).cls].name, `${q.right}/${q.total}`, String(q.lost), time];
      }) },
      sub: won ? `${this.def.name} beaten on ${LEVELS[this.level].name}` : `You broke ${broken} of 3 parts`
    };
    const results = { key: 'Results', data: { summary, cfg: this.cfg } };
    const outro = won && this.cfg.story && this.cfg.chapter.cutscenes && this.cfg.chapter.cutscenes.outro;
    sfx.play('arrive');
    if (!won && this.cfg.room) this.cfg.room.leave();      // the others fight on
    if (outro) this.scene.start('Cutscene', { shots: outro, music: this.cfg.chapter.storyMusic, next: results });
    else this.scene.start(results.key, results.data);
  }
}

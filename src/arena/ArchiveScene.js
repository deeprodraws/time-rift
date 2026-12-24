// The Knowledge Arena's hall. First you pick a game. Two are played here on one
// computer, passing the keyboard round until one player has a life left:
//   The Deep Archive    your own timer, a wrong answer costs a life
//   Pass the Artifact   one hidden fuse, hand it on by answering
// The third, The Descent (solo), is its own scene: arena/DescentScene.js.
// This file only draws and listens. Every decision is in arena/rules.js, so a
// room host can run the same rules.
//
// Each player stands on a stone pillar over the pit. A lost life drops the
// pillar a step deeper, and the last one falls in. A crowd watches from the
// stands, and a spotlight follows whoever must answer.
//
// Started with { cls, back }. cls is your class. back says where leaving goes:
// { scene, data }. Without it you walk back to Rift Island. From the tavern:
//   this.scene.start('Archive', { cls: this.cls, back: { scene: 'Tavern', data: { cls: this.cls } } });

import { W, CLASS_ORDER } from '../config.js';
import { fitCamera } from '../core/pixel.js';
import { txt, button, floatText, burst } from '../core/ui.js';
import { sfx } from '../core/sfx.js';
import { music } from '../core/music.js';
import { heroKey, myTone } from '../core/skin.js';
import { sheetFor, heroFrame, DIR_SOUTH } from '../core/heroanim.js';
import { UNITS, chaptersOf } from './units.js';
import { rand } from '../core/util.js';
import { addFire, lightTex } from './fire.js';
import { makeContext, poolFor, startMatch, tick, submit, summary, dangerOf, RULES } from './rules.js';
import { paintArena, paintLip, paintFans, paintPillar, rowY, PIT, TORCHES, BRAZIERS, BRAZIER_Y } from './archiveart.js';
import { makeHallLife, makeBeam } from './halllife.js';
import { hallSfx } from './hallsfx.js';
import { paintArtifact } from './artifactart.js';
import { paintDisc } from './descentart.js';
import { makeAnswerField } from './field.js';
import DescentScene from './DescentScene.js';
import { online } from './online.js';
import { makeTavernBits } from '../core/tavernart.js';

const ORDER = ['descent', 'artifact', 'archive'];     // keys 1, 2, 3
const GAMES = {
  archive: { title: 'THE DEEP ARCHIVE', rule: 'Name one that fits. No repeats. Last one wins.' },
  artifact: { title: 'PASS THE ARTIFACT', rule: 'It will burst! Answer to hand it on.' }
};

const PARTNER = 'Archivist';
const loses = name => name + (name === 'You' ? ' lose' : ' loses');
const COLORS = ['#ff9a9a', '#9be79b', '#a9c8ff', '#ffe27a'];
const TINT = [0xff9a9a, 0x9be79b, 0xa9c8ff, 0xffe27a];
// pillar tops: full lives stand high, each lost life is a step down
const TOP = 172, STEP = 14;
const seatX = (i, n) => Math.round(240 + (i - (n - 1) / 2) * 104);
const topY = lives => TOP + (RULES.lives - lives) * STEP;
const slot = i => ({ x: 24 + (i % 4) * 110 + 51, y: 82 + Math.floor(i / 4) * 20 });
const STAIRS = { x: 648, y: 170 };    // in front of the Knowledge Arena door on Rift Island (was the stairs)

export default class ArchiveScene extends Phaser.Scene {
  constructor() { super('Archive'); }

  init(data) {
    this.cls = (data && data.cls) || 'knight';
    this.back = (data && data.back) || { scene: 'Hub', data: { cls: this.cls, at: STAIRS } };
  }

  preload() {
    this.load.json('arenaEntries', 'data/arena/entries.json');
    this.load.json('arenaPrompts', 'data/arena/prompts.json');
  }

  create() {
    fitCamera(this);
    this.ctx = makeContext(this.cache.json.get('arenaEntries'), this.cache.json.get('arenaPrompts'));
    this.add.image(0, 0, paintArena(this)).setOrigin(0);
    for (const [x, y] of TORCHES) addFire(this, x, y, { size: 0.9, reach: 62 });
    this.makeCrowd();
    this.makeAtmosphere();
    this.life = makeHallLife(this);
    this.beam = makeBeam(this);
    this.pit = this.add.container(0, 0);        // pillars and players
    this.add.image(0, 0, paintLip(this)).setOrigin(0);
    for (const x of BRAZIERS) addFire(this, x, BRAZIER_Y, { size: 1.5, reach: 80 });
    this.page = this.add.container(0, 0);
    this.humans = 2;
    this.units = new Set(UNITS.map(u => u.n));
    this.match = null;
    this.mode = 'archive';
    this.picking = false;
    if (!this.scene.get('Descent')) this.scene.add('Descent', DescentScene);
    this.urns = paintArtifact(this);
    makeTavernBits(this);             // for Archivist Ode, your practice partner
    this.input.keyboard.on('keydown-ESC', () => this.escape());
    ['ONE', 'TWO', 'THREE'].forEach((k, i) => this.input.keyboard.on('keydown-' + k, () => { if (this.picking) this.pick(ORDER[i]); }));
    this.net = null;
    this.netBusy = false;
    this.events.once('shutdown', () => { this.netLeave(); this.dropField(); hallSfx.ambience(false); });
    hallSfx.ambience(true);
    music.play('story');
    this.cameras.main.fadeIn(400, 0, 0, 0);
    this.showGames();
  }

  // ---------- the room ----------

  makeCrowd() {
    const kinds = paintFans(this);
    this.fans = [];
    for (let row = 0; row < 3; row++) {
      for (let x = 14 + (row % 2) * 11; x < W; x += 22) {
        if (Math.random() < 0.12) continue;           // an empty seat
        const k = kinds[Math.floor(Math.random() * kinds.length)];
        const img = this.add.image(x + rand(-2, 2), rowY(row, x) + 3, k[0]).setOrigin(0.5, 1).setTint([0x8a80b0, 0xb4a8cc, 0xe0d0e0][row]);
        this.fans.push({ img, keys: k, y: img.y, ph: rand(0, 6.28), up: 0 });
      }
    }
  }

  makeAtmosphere() {
    this.dust = Array.from({ length: 28 }, () => {
      const m = this.add.rectangle(rand(30, 450), rand(150, 250), 1, 1, 0xb08aff);
      m.ph = rand(0, 6.28);
      m.vy = rand(5, 14);
      return m;
    });
    this.mist = this.add.image(PIT.x, PIT.y + 14, lightTex(this, 'light_pit', '150,90,255'))
      .setBlendMode(Phaser.BlendModes.ADD).setDisplaySize(300, 90);
  }

  // The crowd jumps up for `ms`, a few at a time or all of them.
  cheer(ms, share = 1) {
    const now = this.time.now;
    for (const f of this.fans) if (Math.random() < share) f.up = now + ms * rand(0.5, 1);
  }

  // ---------- setup ----------

  clearPage() {
    this.dropField();
    this.page.removeAll(true);
    this.pit.removeAll(true);
    this.beam.clear();
    this.live = null;
    this.picking = false;
    this.inRoom = false;
    this.netStatus = null;
  }

  say(x, y, str, o) {
    const t = txt(this, x, y, str, o);
    this.page.add(t);
    return t;
  }

  btn(x, y, w, h, label, fn, o) {
    const b = button(this, x, y, w, h, label, fn, o);
    this.page.add(b);
    return b;
  }

  shade(y, h, a = 0.9) {
    this.page.add(this.add.rectangle(40, y, W - 80, h, 0x120e1c, a).setOrigin(0).setStrokeStyle(1, 0xd9b25a));
  }

  // A stone board hung on two chains, for the title or the question.
  board(x, y, w, h) {
    const add = (ax, ay, aw, ah, c) => this.page.add(this.add.rectangle(ax, ay, aw, ah, c).setOrigin(0));
    for (const cx of [x + 16, x + w - 20]) for (let cy = 0; cy < y; cy += 5) add(cx, cy, 3, 3, 0xb99a55);
    add(x + 3, y + 4, w, h, 0x05030c);
    add(x, y, w, h, 0xd9b25a);
    add(x + 2, y + 2, w - 4, h - 4, 0x4a4272);
    add(x + 4, y + 4, w - 8, h - 8, 0x241e40);
    for (const [gx, gy] of [[x + 5, y + 5], [x + w - 8, y + 5], [x + 5, y + h - 8], [x + w - 8, y + h - 8]]) add(gx, gy, 3, 3, 0xf0d27a);
  }

  // The first page: which game?
  showGames() {
    this.netLeave();
    this.clearPage();
    this.match = null;
    this.picking = true;
    this.board(64, 12, 352, 50);
    this.say(240, 29, 'THE KNOWLEDGE ARENA', { title: true, size: 12, ox: 0.5, oy: 0.5, color: '#ffd75e' });
    this.say(240, 48, 'Three games of what you know. Pick one.', { ox: 0.5, oy: 0.5, color: '#c9b8ff' });
    [
      ['descent', 'The Descent', 'Solo', '7 questions. The rarer your answer, the deeper you sink through time.', 0x7df0ff],
      ['artifact', 'Pass the Artifact', '1 to 4 players', 'Answer to hand it on before its hidden fuse runs out.', 0xff9a5a],
      ['archive', 'The Deep Archive', '1 to 4 players', 'Take turns. A wrong answer drops your pillar.', 0xb08aff]
    ].forEach(([id, name, who, what, color], i) => {
      const x = 24 + i * 147, y = 72, w = 138, h = 166, mid = x + w / 2;
      const card = this.add.rectangle(x, y, w, h, 0x120e1c, 0.94).setOrigin(0).setStrokeStyle(2, color).setInteractive({ useHandCursor: true });
      card.on('pointerover', () => card.setFillStyle(0x2a2148, 0.96)).on('pointerout', () => card.setFillStyle(0x120e1c, 0.94)).on('pointerdown', () => this.pick(id));
      this.page.add(card);
      const glow = this.add.image(mid, y + 30, lightTex(this, 'light_pit', '150,90,255')).setDisplaySize(120, 56).setBlendMode(Phaser.BlendModes.ADD);
      const pic = id === 'descent' ? this.add.image(mid, y + 32, paintDisc(this))
        : id === 'artifact' ? this.add.image(mid, y + 30, this.urns[0]).setScale(1.5)
          : this.add.image(mid, y + 32, 'hall_book0_0').setScale(3);
      this.page.add([glow, pic]);
      if (id !== 'archive') this.tweens.add({ targets: pic, y: pic.y + 4, duration: 900 + i * 150, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
      this.say(mid, y + 66, name, { ox: 0.5, oy: 0.5, color: '#ffd75e' });
      this.say(mid, y + 80, who, { ox: 0.5, oy: 0.5, color: '#9be79b' });
      this.say(mid, y + 90, what, { ox: 0.5, color: '#e8e0f8', wrap: 126, align: 'center', spacing: -4 });
      this.say(x + w - 6, y + 2, String(i + 1), { ox: 1, color: '#77748a' });
    });
    this.btn(180, 246, 120, 18, this.backLabel(), () => this.leave());
    if (sfx.isMuted()) this.btn(316, 246, 132, 18, 'Sound is OFF: turn on', () => { sfx.setMuted(false); sfx.play('find'); this.showGames(); }, { fill: 0x6a2a1a, hover: 0x8a3a24, stroke: 0xff9a5a });
  }

  pick(id) {
    sfx.play('select');
    if (id === 'descent') { this.dropField(); this.scene.start('Descent', { cls: this.cls, back: { scene: 'Archive', data: { cls: this.cls, back: this.back } } }); return; }
    this.mode = id;
    this.showSetup();
  }

  backLabel() { return this.back.scene === 'Tavern' ? 'Back to tavern' : 'Back to Rift Island'; }

  showSetup() {
    this.netLeave();
    this.clearPage();
    this.match = null;
    this.board(64, 18, 352, 56);
    this.say(240, 37, GAMES[this.mode].title, { title: true, size: 12, ox: 0.5, oy: 0.5, color: '#ffd75e' });
    this.say(240, 59, GAMES[this.mode].rule, { ox: 0.5, oy: 0.5, color: '#c9b8ff' });
    this.shade(82, 178);

    this.say(240, 94, 'Who is playing on this computer?', { ox: 0.5, oy: 0.5, color: '#ffd75e' });
    [[1, 'Just me'], [2, '2 players'], [3, '3 players'], [4, '4 players']].forEach(([n, label], i) => {
      const on = this.humans === n;
      this.btn(56 + i * 93, 104, 88, 22, label, () => { this.humans = n; this.showSetup(); }, on ? { fill: 0x6a4a12, hover: 0x8a6418, stroke: 0xffd75e } : {});
    });
    this.say(240, 134, this.humans === 1 ? `You play against the ${PARTNER}, a practice partner.` : 'Take turns at the keyboard.', { ox: 0.5, oy: 0.5, color: '#c9b8ff' });

    this.say(240, 150, 'Questions from these units:', { ox: 0.5, oy: 0.5, color: '#ffd75e' });
    UNITS.forEach((u, i) => {
      const on = this.units.has(u.n);
      this.btn(62 + i * 40, 160, 36, 20, String(u.n), () => { on ? this.units.delete(u.n) : this.units.add(u.n); this.showSetup(); },
        on ? { fill: 0x1f6b3a, hover: 0x2f8f52, stroke: 0x8fe88f } : { color: '#77748a', stroke: 0x55506a });
    });
    const count = this.units.size ? poolFor(this.ctx, this.chapters()).length : 0;
    this.say(240, 192, count ? `${count} question${count === 1 ? '' : 's'} ready` : 'No questions yet. Turn on more units.', { ox: 0.5, oy: 0.5, color: count ? '#c9b8ff' : '#ff8a8a' });

    if (count) this.btn(140, 204, 200, 26, 'ENTER THE ARENA', () => this.begin(), { fill: 0x1f6b3a, hover: 0x2f8f52, title: true });
    this.btn(116, 236, 120, 18, 'Other games', () => this.showGames());
    this.btn(244, 236, 120, 18, 'Play online', () => this.showOnline(), { fill: 0x2a3a7a, hover: 0x3a4e9a, stroke: 0x7df0ff });
  }

  chapters() {
    return [...this.units].flatMap(chaptersOf);
  }

  // ---------- the match ----------

  begin() {
    const names = this.humans === 1 ? ['You', PARTNER] : Array.from({ length: this.humans }, (_, i) => 'Player ' + (i + 1));
    this.clock = 0;
    this.partner = this.humans === 1 ? 1 : -1;
    this.match = startMatch(this.ctx, { mode: this.mode, names, chapters: this.chapters(), now: 0, seed: 1 + Math.floor(Math.random() * 1e9) });
    this.showTable();
    this.hear([{ type: 'prompt' }]);
  }

  showTable() {
    this.clearPage();
    const s = this.match, n = s.players.length;
    this.page.add(this.add.rectangle(0, 0, W, 15, 0x000000, 0.7).setOrigin(0));
    this.say(40, -1, this.mode === 'artifact' ? 'Pass the Artifact' : 'The Deep Archive', { color: '#c9b8ff' });
    const number = this.say(240, -1, '', { ox: 0.5, color: '#ffffff' });
    this.say(W - 4, -1, '[ESC] Leave', { ox: 1, color: '#ffd75e' }).setInteractive({ useHandCursor: true }).on('pointerdown', () => this.escape());

    this.board(56, 18, 368, 42);
    const question = this.say(240, 39, '', { ox: 0.5, oy: 0.5, color: '#f6e9c2', wrap: 350, align: 'center', spacing: -3 });
    const timeBack = this.add.rectangle(114, 63, 250, 7, 0x140e24).setOrigin(0).setStrokeStyle(1, 0xd9b25a);
    const time = this.add.rectangle(115, 64, 248, 5, 0x8fe88f).setOrigin(0);
    this.page.add([timeBack, time]);
    const seconds = this.say(370, 66, '', { oy: 0.5, color: '#ffffff' }).setStroke('#120a18', 3);

    // eight stone tablets the answers land in
    const tablets = Array.from({ length: 8 }, (_, i) => {
      const at = slot(i);
      const back = this.add.rectangle(at.x, at.y, 102, 17, 0x120e1c, 0.55).setStrokeStyle(1, 0x55506a);
      this.page.add(back);
      return { back, label: this.say(at.x, at.y, '', { ox: 0.5, oy: 0.5 }) };
    });

    const seats = s.players.map((p, i) => {
      const x = seatX(i, n), cls = CLASS_ORDER[((this.net ? 0 : CLASS_ORDER.indexOf(this.cls)) + i) % 4];
      const root = this.add.container(x, TOP);
      const pillar = this.add.image(0, -8, paintPillar(this)).setOrigin(0.5, 0);
      const ring = this.add.ellipse(0, 0, 50, 12).setStrokeStyle(2, TINT[i]);
      const ode = i === this.partner;       // the real Archivist, from the tavern library
      const key = ode ? 'tav_reader' : heroKey(this, cls, this.net ? this.net.tones[i] : i ? 0 : myTone()), sheet = ode ? null : sheetFor(this, key);
      const hero = this.add.image(0, 3, sheet || key, sheet ? heroFrame(DIR_SOUTH, 0) : undefined).setOrigin(0.5, 1);
      hero.setScale(ode ? 1.35 : Math.min(2, 44 / hero.height));
      const name = txt(this, 0, 16, p.name, { ox: 0.5, oy: 0.5, color: COLORS[i] }).setStroke('#120a18', 3);
      const hearts = Array.from({ length: RULES.lives }, (_, k) => txt(this, (k - 1) * 13, 29, '\u2665', { ox: 0.5, oy: 0.5, color: '#ff5a6e' }).setStroke('#120a18', 3));
      const deep = txt(this, 0, 41, '', { size: 12, ox: 0.5, oy: 0.5, color: '#7df0ff' }).setStroke('#120a18', 3);
      root.add([pillar, ring, hero, name, ...hearts, deep]);
      this.pit.add(root);
      // rise out of the pit
      root.y = TOP + 110;
      this.tweens.add({ targets: root, y: TOP, delay: 150 * i, duration: 700, ease: 'Back.easeOut' });
      return { root, ring, hero, hearts, deep, x, lives: RULES.lives, fallen: false };
    });

    // the artifact, in the hands of whoever must answer
    let urn = null;
    if (this.mode === 'artifact') {
      timeBack.setVisible(false);
      time.setVisible(false);
      const glow = this.add.image(0, 0, lightTex(this)).setBlendMode(Phaser.BlendModes.ADD).setDisplaySize(90, 90);
      const body = this.add.image(0, 0, this.urns[0]);
      urn = this.add.container(240, 150, [glow, body]);
      Object.assign(urn, { glow, body, seat: -1, level: 0, tickAt: 0 });
      this.page.add(urn);
    }

    const banner = this.say(240, 112, '', { ox: 0.5, oy: 0.5, color: '#ffffff', align: 'center', wrap: 420, spacing: -2 }).setStroke('#120a18', 5);
    const word = this.say(240, 242, '', { ox: 0.5, oy: 0.5, color: '#ffffff' }).setStroke('#120a18', 4);
    const alert = this.say(240, 76, "IT'S ABOUT TO BURST!", { title: true, size: 8, ox: 0.5, oy: 0.5, color: '#ff5a4a' }).setStroke('#120a18', 5).setVisible(false);
    this.live = { number, question, time, seconds, tablets, banner, word, seats, urn, alert, wordUntil: 0, reason: '', tick: 6, alarmAt: 0 };
    this.cheer(1600, 0.7);
    hallSfx.play('rise');
    this.makeField();
  }

  // ---------- typing ----------

  makeField() {
    this.field = makeAnswerField(this, { send: () => this.send(), escape: () => this.escape() });
  }

  dropField() {
    if (this.field) this.field.remove();
    if (this.codeField) this.codeField.remove();
    this.field = this.codeField = null;
  }

  send() {
    const s = this.match, text = this.field.value;
    if (!s || s.phase !== 'turn' || !this.mine(s.seat) || !text.trim()) return;
    if (this.isGuest()) { this.netSay(text); return; }
    const turn = s.turn;
    const events = submit(s, this.ctx, { seat: s.seat, turn, text }, this.clock);
    // Sent too soon after the last try: keep the words so Enter works again.
    if (events.length) this.field.value = '';
    this.hear(events);
  }

  // ---------- the practice partner ----------

  think() {
    const s = this.match;
    if (s.phase !== 'turn' || s.seat !== this.partner) return;
    if (this.plan?.turn !== s.turn) {
      // The longer the question runs, the likelier the Archivist's mind goes blank.
      const blank = Math.random() < Math.min(0.65, 0.25 + 0.06 * s.used.length);
      this.plan = { turn: s.turn, at: this.clock + rand(3000, 7500), blank };
    }
    if (this.clock < this.plan.at) return;
    this.plan.at = Infinity;
    const q = this.ctx.prompts[s.prompt], used = s.used.map(u => u.id);
    const known = [...q.answers.common, ...q.answers.uncommon].filter(id => !used.includes(id));
    const text = !this.plan.blank && Math.random() < 0.85 && known.length ? this.ctx.archive.entries[known[Math.floor(Math.random() * known.length)]].name : 'hmm';
    this.hear(submit(s, this.ctx, { seat: this.partner, turn: s.turn, text }, this.clock));
    // A refused try in the artifact game: think again.
    // Once blank, the Archivist stays stuck: the fuse or the clock catches them.
    if (s.phase === 'turn' && s.turn === this.plan.turn && !this.plan.blank) this.plan.at = this.clock + rand(1200, 3000);
  }

  // ---------- what just happened ----------

  hear(events) {
    const L = this.live, s = this.match;
    if (!L) return;
    if (this.net && !this.isGuest() && events.length) this.netPublish(events);
    const who = seat => s.players[seat].name;
    const word = (str, color) => { L.word.setText(str).setColor(color); L.wordUntil = this.time.now + 3000; };
    for (const e of events) {
      if (e.type === 'accept') {
        hallSfx.play(e.rarity === 'common' ? 'accept' : e.rarity);
        this.life.flare(e.rarity);
        word(`${e.name}!${e.rarity === 'deep' ? '  A DEEP CUT!' : e.rarity === 'uncommon' ? '  Nice one.' : ''}`, e.rarity === 'deep' ? '#7df0ff' : '#8fe88f');
        this.fly(e);
        this.cheer(e.rarity === 'deep' ? 1600 : 800, e.rarity === 'deep' ? 1 : e.rarity === 'uncommon' ? 0.6 : 0.3);
        if (e.rarity === 'deep') this.cameras.main.flash(250, 60, 160, 200);
        L.reason = '';
      } else if (e.type === 'used') { hallSfx.play('reject'); word('Already in the book. Try another.', '#ffd75e'); }
      else if (e.type === 'vague') { hallSfx.play('vague'); word('Which one? Type more of it.', '#ffd75e'); }
      else if (e.type === 'miss') {
        if (this.mode === 'artifact') { hallSfx.play('reject'); word('Not in the archive. Try again!', '#ff8a8a'); }
      } else if (e.type === 'hurt') {
        hallSfx.play('hurt');
        this.cameras.main.shake(260, 0.012);
        for (const f of this.fans) f.up = 0;          // the crowd sits down hard
        this.drop(e.seat, e.lives);
        const why = e.why === 'burst' ? 'It burst!' : e.why === 'timeout' ? 'Out of time!' : 'Not in the archive.';
        if (e.why === 'burst') this.explode(e.seat);
        L.reason = `${why}\n${loses(who(e.seat))} a life.`;
        word(`${why} ${loses(who(e.seat))} a life.`, '#ff8a8a');
      } else if (e.type === 'heal') {
        sfx.play('heal');
        floatText(this, L.seats[e.seat].x + 56, 190, 'Life restored!', '#7df0ff');
      } else if (e.type === 'out') { L.reason = `${who(e.seat)} is out!`; this.fall(e.seat); }
      else if (e.type === 'turn') {
        hallSfx.play('turn');
        if (this.field) {
          this.field.value = '';
          this.field.disabled = !this.mine(s.seat);
          this.field.placeholder = this.mine(s.seat) ? `${who(s.seat)}, type and press Enter`
            : s.seat === this.partner ? `${PARTNER} is thinking...` : `${who(s.seat)} is answering...`;
          if (!this.field.disabled) this.field.focus();
        }
      } else if (e.type === 'prompt') {
        hallSfx.play('question');
        if (this.field) { this.field.value = ''; this.field.disabled = true; this.field.placeholder = 'A new question...'; }
      } else if (e.type === 'over') {
        hallSfx.play((this.net ? !this.mine(s.winner) : this.partner >= 0 && s.winner === this.partner) ? 'lose' : 'win');
        this.cheer(4000);
        this.time.delayedCall(2600, () => this.showEnd());
      }
    }
  }

  // ---------- the show ----------

  // An accepted answer flies from its player up into the next tablet.
  fly(e) {
    const L = this.live, seat = L.seats[e.seat];
    // The last answer of a question clears the tablets: then it flies to the last one.
    const at = slot(Math.min(7, (this.match.used.length || 8) - 1));
    const t = txt(this, seat.x, seat.root.y - 30, e.name, { ox: 0.5, oy: 0.5, color: e.rarity === 'deep' ? '#7df0ff' : '#ffffff' }).setStroke('#120a18', 4);
    this.page.add(t);
    burst(this, seat.x, seat.root.y - 24, e.rarity === 'deep' ? 0x7df0ff : 0xffd75e, e.rarity === 'common' ? 8 : 22, 46);
    L.flying = (L.flying || 0) + 1;
    this.tweens.add({ targets: t, x: at.x, y: at.y, duration: 420, ease: 'Cubic.easeInOut', onComplete: () => { t.destroy(); L.flying--; } });
  }

  // A lost life: the pillar grinds one step down, throwing up dust.
  drop(i, lives) {
    const seat = this.live.seats[i];
    seat.lives = lives;
    if (!lives) return;
    this.tweens.killTweensOf(seat.root);
    this.tweens.add({ targets: seat.root, y: topY(lives), duration: 600, ease: 'Bounce.easeOut' });
    burst(this, seat.x, PIT.y + 16, 0x8d82c0, 18, 50);
    hallSfx.play('pillar');
  }

  // Out: the player tumbles off and the pillar sinks out of sight.
  fall(i) {
    const seat = this.live.seats[i];
    if (seat.fallen) return;
    seat.fallen = true;
    this.tweens.killTweensOf(seat.root);
    this.tweens.add({ targets: seat.hero, y: 120, angle: i % 2 ? 160 : -160, alpha: 0, duration: 900, ease: 'Quad.easeIn' });
    this.tweens.add({ targets: seat.root, y: 300, delay: 300, duration: 900, ease: 'Quad.easeIn' });
    burst(this, seat.x, PIT.y + 10, 0xb08aff, 24, 70);
    hallSfx.play('fall');
  }

  // ---------- the artifact ----------

  explode(i) {
    const urn = this.live.urn, seat = this.live.seats[i];
    sfx.play('explode');
    this.cameras.main.flash(300, 255, 190, 110);
    this.cameras.main.shake(420, 0.018);
    for (const [c, n, d] of [[0xff6a2a, 30, 90], [0xffd75e, 26, 70], [0xe0a83c, 16, 46], [0x7df0ff, 12, 60]]) burst(this, urn.x, urn.y, c, n, d);
    const ring = this.add.circle(urn.x, urn.y, 12).setStrokeStyle(3, 0xffe6a0);
    this.page.add(ring);
    this.tweens.add({ targets: ring, scale: 7, alpha: 0, duration: 520, ease: 'Cubic.easeOut', onComplete: () => ring.destroy() });
    const smoke = Array.from({ length: 7 }, (_, k) => this.add.image(seat.x + rand(-14, 14), urn.y + rand(-8, 8), lightTex(this, 'light_soot', '70,62,84')).setDisplaySize(34, 34));
    this.page.add(smoke);
    smoke.forEach(o => this.tweens.add({ targets: o, y: o.y - rand(24, 50), x: o.x + rand(-16, 16), displayWidth: 70, displayHeight: 70, alpha: 0, duration: rand(900, 1500), onComplete: () => o.destroy() }));
    urn.gone = this.time.now + 900;      // then a fresh one appears
  }

  moveArtifact(time) {
    const urn = this.live.urn, s = this.match;
    if (!urn) return;
    const away = this.time.now < (urn.gone || 0) || s.phase === 'over';
    urn.setVisible(!away);
    if (away) { urn.seat = -1; return; }
    const seat = this.live.seats[s.seat], turn = s.phase === 'turn';
    if (urn.seat !== s.seat) {
      // thrown in an arc to the next pair of hands
      const from = urn.seat < 0 ? { x: seat.x, y: 100 } : { x: urn.x, y: urn.y };
      urn.hop = { from, t0: this.time.now, ms: urn.seat < 0 ? 500 : 380 };
      urn.seat = s.seat;
      if (turn) sfx.play('pass');
    }
    const level = s.danger ?? dangerOf(s, this.clock);
    if (level !== urn.level) { urn.level = level; urn.body.setTexture(this.urns[level]); if (level) sfx.play('crack'); }
    const k = Math.min(1, (this.time.now - urn.hop.t0) / urn.hop.ms);
    const shake = turn ? [0, 0.4, 1, 2][level] : 0;
    const hold = seat.root.y - 20, side = seat.x + 26;      // in their hands, beside them
    urn.x = urn.hop.from.x + (side - urn.hop.from.x) * k + rand(-shake, shake);
    urn.y = urn.hop.from.y + (hold - urn.hop.from.y) * k - Math.sin(k * Math.PI) * 34 + rand(-shake, shake);
    urn.body.setScale(1 + [0.02, 0.04, 0.08, 0.16][level] * Math.sin(time / [320, 200, 110, 60][level]));
    urn.glow.setAlpha(turn ? 0.35 + level * 0.2 + 0.1 * Math.sin(time / 120) : 0.3);
    // it ticks, faster and faster
    if (turn && this.time.now > urn.tickAt) { urn.tickAt = this.time.now + [900, 600, 340, 170][level]; sfx.play('tick'); }
  }

  // Sound and words that time is nearly up.
  warn(s, left) {
    const L = this.live, turn = s.phase === 'turn';
    const burst = this.mode === 'artifact' && turn && (s.fuseEnd ? s.fuseEnd - this.clock < 4500 : s.danger === 3);
    L.alert.setVisible(burst && Math.floor(this.time.now / 250) % 2 === 0);
    if (burst && this.time.now >= L.alarmAt) {
      // faster as it gets closer
      L.alarmAt = this.time.now + Math.max(360, s.fuseEnd ? (s.fuseEnd - this.clock) / 5 : 0);
      sfx.play('alarm');
      sfx.play('heartbeat');
    }
    if (this.mode !== 'archive') return;
    const secs = turn ? Math.ceil(left / 1000) : 6;
    if (secs < L.tick && secs > 0 && secs <= 5) hallSfx.play('warn');
    L.tick = secs > 5 ? 6 : secs;
  }

  // A beam from the vault onto whoever must answer, redder as time runs out.
  spot(seat, hurry) {
    this.beam.clear();
    if (!seat) return;
    this.beam.aim(seat.x, seat.root.y, hurry ? 0xff5a44 : 0xffe6a0, hurry ? 0.5 + 0.5 * Math.sin(this.time.now / 90) : 0);
  }

  // ---------- the end ----------

  showEnd() {
    const s = this.match;
    if (!s || s.phase !== 'over') return;
    const end = summary(s, this.ctx);
    this.clearPage();
    const winner = end.winner === null ? 'Nobody' : s.players[end.winner].name;
    this.board(64, 18, 352, 56);
    this.say(240, 37, winner === 'You' ? 'YOU WIN!' : `${winner.toUpperCase()} WINS!`, { title: true, size: 12, ox: 0.5, oy: 0.5, color: '#ffd75e' });
    this.say(240, 59, `${s.log.length} answer${s.log.length === 1 ? '' : 's'} given in the arena`, { ox: 0.5, oy: 0.5, color: '#c9b8ff' });
    this.cheer(3000);
    this.shade(80, 182, 0.92);

    this.say(52, 84, 'Rarest answers', { color: '#ffd75e' });
    if (!end.rarest.length) this.say(52, 100, 'None this time.', { color: '#c9b8ff' });
    end.rarest.forEach((a, i) => this.say(52, 100 + i * 14, a.name, { color: a.rarity === 'deep' ? '#7df0ff' : COLORS[a.seat] }));

    this.say(206, 84, 'You could have said', { color: '#ffd75e' });
    let y = 100;
    for (const m of end.missed.slice(-3)) {
      const q = this.say(206, y, m.text, { size: 12, color: '#c9b8ff', wrap: 224, spacing: -2 });
      const a = this.say(206, y + q.height, m.names.join(', '), { wrap: 224, spacing: -4 });
      y += q.height + a.height + 4;
      if (y > 208) break;
    }
    if (!this.net) {
      this.btn(62, 236, 112, 20, 'Play again', () => this.begin(), { fill: 0x1f6b3a, hover: 0x2f8f52 });
      this.btn(184, 236, 112, 20, 'Change players', () => this.showSetup());
    } else {
      if (!this.isGuest()) this.btn(62, 236, 112, 20, 'Play again', () => this.netStart(), { fill: 0x1f6b3a, hover: 0x2f8f52 });
      else this.say(62, 240, 'Host picks next', { color: '#c9b8ff' });
      this.btn(184, 236, 112, 20, 'Leave room', () => this.showSetup());
    }
    this.btn(306, 236, 112, 20, 'Other games', () => this.showGames());
  }

  // ---------- leaving ----------

  escape() {
    const playing = this.match && this.match.phase !== 'over' && this.live;
    if (playing && !(this.time.now < this.sureUntil)) {
      this.sureUntil = this.time.now + 2500;
      floatText(this, 240, 140, 'Press ESC again to leave', '#ffd75e');
      return;
    }
    if (this.picking) this.leave();
    else this.showGames();
  }

  leave() {
    this.netLeave();
    this.match = null;
    this.dropField();
    this.scene.start(this.back.scene, this.back.data);
  }

  // ---------- every frame ----------

  update(time, delta) {
    const dt = Math.min(delta, 100), now = this.time.now;
    for (const m of this.dust) {
      m.y -= m.vy * dt / 1000;
      if (m.y < 140) m.y = 250;
      m.x += Math.sin(time / 700 + m.ph) * 0.08;
      m.setAlpha(0.3 + 0.3 * Math.sin(time / 400 + m.ph));
    }
    this.life.update(time);
    this.mist.setAlpha(0.55 + 0.2 * Math.sin(time / 900));
    for (const f of this.fans) {
      const up = now < f.up;
      f.img.setTexture(f.keys[up ? 1 : 0]).setY(f.y - (up ? Math.round(Math.abs(Math.sin(time / 110 + f.ph)) * 4) : Math.sin(time / 900 + f.ph) > 0.85 ? 1 : 0));
    }

    const s = this.match, L = this.live;
    this.codeField?.place();
    // Time the hidden-tab timer has already counted is not counted twice.
    if (this.net) this.net.drawn = performance.now();
    if (!s || !L) { this.field?.place(); return; }
    this.clock += dt;
    if (s.phase !== 'over' && !this.isGuest()) {
      this.hear(tick(s, this.ctx, this.clock));
      if (this.net) this.netPulse();
      else this.think();
    }
    if (this.live !== L) return;
    this.field.place();

    const q = this.ctx.prompts[s.prompt];
    L.number.setText(`Question ${s.number}`);
    if (L.question.text !== q.text) L.question.setText(q.text);

    const whole = s.phase === 'turn' ? s.deadline - s.turnStart : 1;
    const left = s.phase === 'turn' ? Math.max(0, s.deadline - this.clock) : 0;
    L.time.scaleX = s.phase === 'turn' ? left / whole : 1;
    L.time.setFillStyle(s.phase !== 'turn' ? 0x6d6796 : left < 5000 ? 0xff5a4a : left < 9000 ? 0xffc04a : 0x8fe88f);
    L.seconds.setText(s.phase === 'turn' && this.mode === 'archive' ? String(Math.ceil(left / 1000)) : '');

    const skip = Math.max(0, s.used.length - L.tablets.length);      // the newest eight
    L.tablets.forEach((t, i) => {
      const u = s.used[i + skip];
      // the newest tablet stays blank until its answer has landed
      const str = u && !(L.flying && i + skip === s.used.length - 1) ? (u.rarity === 'deep' ? '\u2605 ' : '') + u.name : '';
      t.back.setStrokeStyle(1, str ? TINT[u.seat] : 0x55506a).setFillStyle(0x120e1c, str ? 0.92 : 0.45);
      if (t.label.text !== str) {
        t.label.setText(str).setColor(u ? COLORS[u.seat] : '#ffffff').setFontSize(16);
        for (let size = 16; t.label.width > 98 && size > 10;) t.label.setFontSize(--size);
      }
    });

    let banner = '';
    if (s.phase === 'reading') banner = (L.reason ? L.reason + '\n\n' : '') + `Get ready, ${s.players[s.seat].name}...`;
    else if (s.phase === 'over') banner = L.reason;
    L.banner.setText(banner);
    // While the next question comes up, the book already says what happened.
    if (this.time.now > L.wordUntil || s.phase !== 'turn') L.word.setText('');

    let lit = null;
    L.seats.forEach((seat, i) => {
      const p = s.players[i], mine = s.seat === i && s.phase !== 'over' && !p.out;
      if (mine && s.phase === 'turn') lit = seat;
      seat.ring.setVisible(mine || (s.phase === 'over' && s.winner === i)).setScale(1 + 0.08 * Math.sin(time / 160));
      seat.hearts.forEach((h, k) => h.setColor(k < p.lives ? '#ff5a6e' : '#4a4460'));
      if (!seat.fallen) seat.hero.setY(3 - (mine && Math.sin(time / 160) > 0 ? 2 : 0) - (s.winner === i ? Math.round(Math.abs(Math.sin(time / 180)) * 8) : 0));
      seat.deep.setText(p.deep && !p.out ? '\u2605'.repeat(p.deep) + ' deep' : '');
    });
    this.warn(s, left);
    this.spot(lit, this.mode === 'artifact' ? (s.danger ?? dangerOf(s, this.clock)) === 3 : left < 5000);
    this.moveArtifact(time);
  }
}

Object.assign(ArchiveScene.prototype, online);

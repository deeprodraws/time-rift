// The overworld: walk around the chapter's map before the boss fight.
//
//  - Talk to people (they explain the history in their own words).
//  - Collect time shards (each one is a short scroll of notes). Enough shards
//    open the rift gate, which leads to the boss.
//  - Rift wisps wander the map. Touch one and you get a vocab question; beat
//    it and the team starts the boss fight with combo already charged.
//
// Everything comes from the "world" block of the chapter JSON. The map is rows
// of characters: tiles are listed in core/tiles.js, and these place things:
//   @ player start   * time shard   w rift wisp   G rift gate   1-9 a person from world.npcs
//
// Started with the same config BattleScene takes, and hands it on with startCombo added.

import { W, H, CLASSES } from '../config.js';
import { fitCamera } from '../core/pixel.js';
import { txt, burst, floatText } from '../core/ui.js';
import { DialogBox } from '../core/dialog.js';
import { paintMap, isBlocked, TILE } from '../core/tiles.js';
import { music } from '../core/music.js';
import { sfx } from '../core/sfx.js';
import { QuestionDeck } from '../data/QuestionDeck.js';
import { clamp, shuffle, rand } from '../core/util.js';

const SPEED = 78;
const WISP_SPEED = 24;
const COMBO_PER_WISP = 12;
const COMBO_CAP = 60;

export default class WorldScene extends Phaser.Scene {
  constructor() { super('World'); }

  init(cfg) { this.cfg = cfg; }

  create() {
    fitCamera(this);
    const chapter = this.cfg.chapter;
    const world = chapter.world;
    this.world = world;
    this.rows = world.map;
    this.need = world.shardsNeeded || 5;
    this.got = 0;
    this.charge = 0;
    this.quiz = null;
    this.invuln = 0;
    this.leaving = false;
    this.gateArmed = true;
    this.deck = new QuestionDeck(chapter.vocab);
    const myCls = this.cfg.players.find(p => p.id === this.cfg.localPlayerId).cls;

    // Map: one big pre-painted image inside a layer we slide around as the "camera".
    this.map = paintMap(this, 'worldmap', this.rows);
    this.layer = this.add.container(0, 0);
    this.layer.add(this.add.image(0, 0, 'worldmap').setOrigin(0));

    this.npcs = [];
    this.shards = [];
    this.wisps = [];
    let start = { x: 40, y: 40 };
    const scrolls = world.scrolls || [];
    this.rows.forEach((row, ty) => {
      for (let tx = 0; tx < row.length; tx++) {
        const ch = row[tx];
        const x = tx * TILE + 8, y = ty * TILE + 14;
        if (ch === '@') start = { x, y };
        else if (ch === '*') {
          const img = this.add.image(x, y, 'shard').setOrigin(0.5, 1);
          this.tweens.add({ targets: img, y: y - 3, duration: 700, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
          this.shards.push({ img, x, y, text: scrolls[this.shards.length] });
          this.layer.add(img);
        } else if (ch === 'w') {
          const img = this.add.image(x, y, 'wisp').setOrigin(0.5, 1);
          this.wisps.push({ img, x, y, vx: 0, vy: 0, think: 0 });
          this.layer.add(img);
        } else if (ch === 'G') {
          this.gate = { x, y, img: this.add.image(x, y + 2, 'gate').setOrigin(0.5, 1).setAlpha(0.45) };
          this.tweens.add({ targets: this.gate.img, scaleX: 0.86, duration: 900, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
          this.layer.add(this.gate.img);
        } else if (world.npcs && world.npcs[ch]) {
          const def = world.npcs[ch];
          const key = this.textures.exists(def.sprite) ? def.sprite : 'healer';
          const img = this.add.image(x, y, key).setOrigin(0.5, 1);
          const npc = { def, img, x, y };
          img.setInteractive({ useHandCursor: true }).on('pointerdown', () => { if (this.near(npc, 34)) this.talk(npc); });
          this.npcs.push(npc);
          this.layer.add(img);
        }
      }
    });
    this.need = Math.min(this.need, this.shards.length);

    this.px = start.x;
    this.py = start.y;
    this.player = this.add.image(this.px, this.py, myCls).setOrigin(0.5, 1);
    this.layer.add(this.player);

    // HUD (not inside the layer, so it stays put)
    this.add.rectangle(0, 0, W, 16, 0x000000, 0.72).setOrigin(0).setDepth(100);
    txt(this, 4, 0, world.name || chapter.title, { color: '#c9b8ff' }).setDepth(101);
    this.shardText = txt(this, W / 2, 0, '', { ox: 0.5, color: '#7df0ff' }).setDepth(101);
    this.chargeText = txt(this, W - 4, 0, '', { ox: 1, color: '#ffd75e' }).setDepth(101);
    this.add.rectangle(0, H - 15, W, 15, 0x000000, 0.72).setOrigin(0).setDepth(100);
    this.hint = txt(this, W / 2, H - 16, '', { ox: 0.5, color: '#ffffff' }).setDepth(101);
    this.refreshHud();

    this.dialog = new DialogBox(this, { y: H - 86 });
    this.keys = this.input.keyboard.addKeys('W,A,S,D,UP,DOWN,LEFT,RIGHT');
    this.input.keyboard.on('keydown-SPACE', () => this.interact());
    this.input.keyboard.on('keydown-ENTER', () => this.interact());
    this.input.keyboard.on('keydown', ev => { if (ev.key >= '1' && ev.key <= '3') this.answer(Number(ev.key) - 1); });

    music.play('world');
    this.cameras.main.fadeIn(400, 0, 0, 0);
    this.moveCamera();
    if (world.intro) this.dialog.say([{ name: world.name, text: world.intro }]);
  }

  // ---------- helpers ----------

  blockedAt(x, y) {
    const row = this.rows[Math.floor(y / TILE)];
    if (!row) return true;
    const ch = row[Math.floor(x / TILE)];
    return ch === undefined || isBlocked(ch);
  }

  // Can something with its feet at (x, y) stand there?
  free(x, y) {
    return !this.blockedAt(x - 4, y - 6) && !this.blockedAt(x + 4, y - 6) && !this.blockedAt(x - 4, y - 1) && !this.blockedAt(x + 4, y - 1);
  }

  near(o, dist) { return Math.hypot(o.x - this.px, o.y - this.py) < dist; }

  refreshHud() {
    const open = this.got >= this.need;
    this.shardText.setText(open ? 'The rift is OPEN - head north-east!' : `Time shards ${this.got}/${this.need}`);
    this.chargeText.setText(this.charge ? `Combo charge +${this.charge}%` : '');
    if (this.gate) this.gate.img.setAlpha(open ? 1 : 0.45);
  }

  moveCamera() {
    const cx = clamp(this.px - W / 2, 0, Math.max(0, this.map.width - W));
    const cy = clamp(this.py - H / 2, 0, Math.max(0, this.map.height - H));
    this.camX = cx;
    this.camY = cy;
    this.layer.setPosition(-Math.round(cx), -Math.round(cy));
  }

  busy() { return this.dialog.active || this.dialog.justClosed || !!this.quiz || this.leaving; }

  // ---------- interactions ----------

  interact() {
    if (this.busy()) return;
    const npc = this.npcs.find(n => this.near(n, 24));
    if (npc) this.talk(npc);
  }

  talk(npc) {
    if (this.busy()) return;
    sfx.play('talk');
    this.dialog.say(npc.def.lines.map(text => ({ name: npc.def.name, text })));
  }

  collect(shard) {
    this.shards.splice(this.shards.indexOf(shard), 1);
    shard.img.destroy();
    this.got++;
    sfx.play('pickup');
    burst(this, shard.x - this.camX, shard.y - 8 - this.camY, 0x7df0ff, 10, 26);
    this.refreshHud();
    const title = `Time shard ${this.got}/${this.need}`;
    const pages = [];
    if (shard.text) pages.push({ name: title, text: shard.text });
    if (this.got === this.need) pages.push({ name: 'The rift stirs', text: 'You have enough shards. The rift on the north-east shore is open. Step in when you are ready for the boss.' });
    if (pages.length) this.dialog.say(pages);
  }

  enterGate() {
    if (this.got < this.need) {
      const left = this.need - this.got;
      this.dialog.say([{ name: 'The rift', text: `It is sealed. Find ${left} more time shard${left === 1 ? '' : 's'}.` }]);
      return;
    }
    this.leaving = true;
    sfx.play('phase');
    this.cameras.main.flash(300, 200, 170, 255);
    this.cameras.main.fadeOut(700, 20, 10, 40);
    this.cameras.main.once('camerafadeoutcomplete', () => {
      this.scene.start('Battle', { ...this.cfg, startCombo: this.charge });
    });
  }

  // ---------- wisp quiz ----------

  startQuiz(wisp) {
    const e = this.deck.next();
    const wrong = this.deck.distractors(e.id, 2, it => it.definition).map(d => d.it.definition);
    const opts = shuffle([e.it.definition, ...wrong]);
    const root = this.add.container(0, 0).setDepth(200);
    const x = 60, y = 44, w = W - 120;
    root.add(this.add.rectangle(0, 0, W, H, 0x000000, 0.55).setOrigin(0));
    root.add(this.add.rectangle(x, y, w, 178, 0x000000).setOrigin(0).setStrokeStyle(2, 0xb06bff));
    root.add(this.add.image(x + 16, y + 16, 'wisp').setScale(2));
    root.add(txt(this, x + 36, y + 4, 'A rift wisp blocks your way!', { color: '#b06bff' }));
    root.add(txt(this, x + 36, y + 18, 'What is: ' + e.it.term + '?', { color: '#ffd75e' }));
    const rows = opts.map((str, i) => {
      const ry = y + 42 + i * 44;
      const bg = this.add.rectangle(x + 8, ry, w - 16, 40, 0x14102a).setOrigin(0).setStrokeStyle(1, 0x8a84b8);
      const num = txt(this, x + 14, ry + 20, String(i + 1), { oy: 0.5, color: '#ffd75e' });
      const label = txt(this, x + 28, ry + 20, str, { oy: 0.5, wrap: w - 44, spacing: -2 });
      bg.setInteractive({ useHandCursor: true }).on('pointerdown', () => this.answer(i));
      root.add([bg, num, label]);
      return bg;
    });
    this.quiz = { wisp, e, root, rows, answer: opts.indexOf(e.it.definition), done: false };
  }

  answer(i) {
    const q = this.quiz;
    if (!q || q.done || i < 0 || i >= q.rows.length) return;
    q.done = true;
    const ok = i === q.answer;
    this.deck.mark(q.e.id, ok);
    q.rows[q.answer].setFillStyle(0x1f6b3a);
    if (!ok) q.rows[i].setFillStyle(0x7a1f2a);
    sfx.play(ok ? 'ok' : 'bad');
    this.time.delayedCall(ok ? 800 : 2200, () => {
      q.root.destroy(true);
      this.quiz = null;
      const w = q.wisp;
      if (ok) {
        this.wisps.splice(this.wisps.indexOf(w), 1);
        burst(this, w.x - this.camX, w.y - 6 - this.camY, 0xb06bff, 12, 30);
        w.img.destroy();
        this.charge = Math.min(COMBO_CAP, this.charge + COMBO_PER_WISP);
        floatText(this, this.px - this.camX, this.py - 22 - this.camY, `Combo +${COMBO_PER_WISP}%`, '#ffd75e');
        this.refreshHud();
      } else {
        this.invuln = 2500;   // the wisp stays; walk away or try again
      }
    });
  }

  // ---------- frame ----------

  update(time, delta) {
    const dt = Math.min(delta, 100);
    this.dialog.update(dt);
    if (this.busy()) return;
    const step = SPEED * dt / 1000;

    // Player: keyboard first, otherwise walk toward a held pointer.
    const k = this.keys;
    let dx = (k.RIGHT.isDown || k.D.isDown ? 1 : 0) - (k.LEFT.isDown || k.A.isDown ? 1 : 0);
    let dy = (k.DOWN.isDown || k.S.isDown ? 1 : 0) - (k.UP.isDown || k.W.isDown ? 1 : 0);
    if (!dx && !dy) {
      const p = this.input.activePointer;
      if (p.isDown && p.worldY > 16 && p.worldY < H - 15) {
        const tx = p.worldX + this.camX - this.px, ty = p.worldY + this.camY - (this.py - 6);
        const d = Math.hypot(tx, ty);
        if (d > 4) { dx = tx / d; dy = ty / d; }
      }
    } else if (dx && dy) { dx *= 0.7071; dy *= 0.7071; }
    if (dx && this.free(this.px + dx * step, this.py)) this.px += dx * step;
    if (dy && this.free(this.px, this.py + dy * step)) this.py += dy * step;
    if (dx) this.player.setFlipX(dx < 0);
    this.player.setPosition(Math.round(this.px), Math.round(this.py));

    // Blink while safe from wisps.
    if (this.invuln > 0) this.invuln -= dt;
    this.player.setAlpha(this.invuln > 0 && Math.floor(this.invuln / 100) % 2 ? 0.4 : 1);

    // Wisps drift around at random.
    for (const w of this.wisps) {
      w.think -= dt;
      if (w.think <= 0) {
        w.think = rand(700, 1900);
        const a = Math.random() * Math.PI * 2;
        const idle = Math.random() < 0.25;
        w.vx = idle ? 0 : Math.cos(a) * WISP_SPEED;
        w.vy = idle ? 0 : Math.sin(a) * WISP_SPEED;
      }
      const nx = w.x + w.vx * dt / 1000, ny = w.y + w.vy * dt / 1000;
      if (this.free(nx, ny)) { w.x = nx; w.y = ny; } else { w.think = 0; }
      w.img.setPosition(Math.round(w.x), Math.round(w.y + Math.sin(time / 260 + w.x) * 1.5));
      if (this.invuln <= 0 && this.near(w, 11)) { this.startQuiz(w); break; }
    }

    // Shards and the gate.
    const shard = this.shards.find(s => this.near(s, 10));
    if (shard && !this.busy()) this.collect(shard);
    if (this.gate) {
      const close = this.near(this.gate, 14);
      if (close && this.gateArmed && !this.busy()) { this.gateArmed = false; this.enterGate(); }
      if (!close) this.gateArmed = true;
    }

    // Draw order by feet position (the map image is first in the list and stays there).
    const list = this.layer.list;
    for (let i = 2; i < list.length; i++) {
      const o = list[i];
      let j = i - 1;
      while (j >= 1 && list[j].y > o.y) { list[j + 1] = list[j]; j--; }
      list[j + 1] = o;
    }

    const talkTo = this.npcs.find(n => this.near(n, 24));
    this.hint.setText(talkTo ? `SPACE or tap: talk to ${talkTo.def.name}` : 'Move: arrows / WASD or hold click');
    this.moveCamera();
  }
}

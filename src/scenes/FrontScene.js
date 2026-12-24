// The front page: Today's Dive in the middle, the other quiz games beside it and
// the way into the adventure below. It stands at the top of The Descent's shaft,
// so a dive starts right here with nothing to load. Settings are in front.js.

import { sfx } from '../core/sfx.js';
import { paintIsles } from '../core/menuart.js';
import DescentScene, { GOOD, loadDives } from '../arena/DescentScene.js';
import { DIVE, daySeed } from '../arena/descent.js';
import { lightTex } from '../arena/fire.js';
import { paintBooks } from '../arena/halllife.js';
import { need, isReady, hurry } from '../core/stages.js';
import { CURRENT_CHAPTER } from '../front.js';

const MID = { ox: 0.5, oy: 0.5 };
const ADD = Phaser.BlendModes.ADD;

export default class FrontScene extends DescentScene {
  constructor() { super('Front'); }

  init(data) {
    super.init(data);
    this.home = false;
  }

  create() {
    if (!this.textures.exists('menu_arch')) paintIsles(this);
    if (!this.textures.exists('hall_book0_0')) paintBooks(this);
    super.create();
    // The rest of the game loads behind this page. If that fails, a click tries again.
    this.time.delayedCall(400, () => need('adventure').catch(() => {}));
  }

  clearPage() {
    super.clearPage();
    hurry(false);
    this.home = false;
  }

  pic(x, y, key) {
    const p = this.add.image(x, y, key);
    this.page.add(p);
    return p;
  }

  // The dive's own start page is this front page.
  showStart() {
    this.clearPage();
    this.home = true;
    this.dive = null;
    this.depthTo = 0;
    const saved = loadDives(), done = saved.day === daySeed();

    this.say(240, 21, 'TIME RIFT', { ...MID, title: true, size: 24, color: '#ffd75e' }).setStroke('#120a18', 6);
    this.say(240, 42, 'How deep does your history go?', MID).setStroke('#120a18', 4);

    // the middle: Today's Dive
    this.box(148, 170, 184, 60, 0x7df0ff);
    this.say(240, 179, 'THE DESCENT', { ...MID, title: true, size: 8, color: '#7df0ff' });
    this.btn(156, 187, 168, 26, "TODAY'S DIVE", () => this.begin(true), { ...GOOD, title: true, size: 12 });
    this.say(154, 221, `Chapters 1 to ${CURRENT_CHAPTER}`, { oy: 0.5, color: '#c9b8ff' });
    this.say(326, 221, done ? `Today: ${saved.score}` : saved.best ? `Best: ${saved.best}` : 'New!', { ox: 1, oy: 0.5, color: done ? '#ffd75e' : '#9be79b' });

    this.card(12, 0xd9b25a, this.shaft.disc, 0.4, 'Free Dive', 'Solo', 'Pick your units.\nNew questions.');
    this.btn(22, 204, 104, 18, 'Pick units', () => this.showPicker(), { stroke: 0xd9b25a });
    this.card(344, 0xb08aff, 'hall_book0_0', 2, 'The Deep Archive', '1 to 4 players', 'Take turns.\nDo not fall in.');
    this.btn(350, 204, 48, 18, 'Play', () => this.archive('setup'), { stroke: 0xb08aff });
    this.btn(402, 204, 60, 18, 'Join', () => this.archive('online'), { stroke: 0x7df0ff, color: '#7df0ff' });

    // the way into the adventure
    const door = this.box(12, 236, 456, 28, 0xb08aff, 0x1c1038);
    door.setInteractive({ useHandCursor: true })
      .on('pointerover', () => door.setFillStyle(0x38206a, 0.96)).on('pointerout', () => door.setFillStyle(0x1c1038, 0.96))
      .on('pointerdown', () => { sfx.play('portal'); this.enter('adventure', 'Opening the rift...', () => this.scene.start('Menu')); });
    for (const x of [30, 450]) {
      this.pic(x, 262, 'menu_halo').setTint(0xb08aff).setBlendMode(ADD).setAlpha(0.5).setScale(0.8);
      this.pic(x, 263, 'menu_glow').setOrigin(0.5, 1).setTint(0xb08aff).setScale(0.8);
      this.pic(x, 263, 'menu_arch').setOrigin(0.5, 1).setScale(0.8);
    }
    this.say(240, 245, 'ENTER THE RIFT', { ...MID, title: true, size: 8, color: '#e0c8ff' });
    this.say(240, 256, 'The adventure: 30 chapters, bosses and Rift Island', { ...MID, color: '#c9b8ff' });
  }

  box(x, y, w, h, edge, fill = 0x120e1c) {
    const r = this.add.rectangle(x, y, w, h, fill, 0.96).setOrigin(0).setStrokeStyle(1, edge);
    this.page.add(r);
    return r;
  }

  card(x, edge, key, scale, name, who, what) {
    const mid = x + 62;
    this.box(x, 84, 124, 146, edge);
    this.pic(mid, 108, lightTex(this, 'light_pit', '150,90,255')).setDisplaySize(100, 46).setBlendMode(ADD);
    this.pic(mid, 108, key).setScale(scale);
    this.say(mid, 138, name, { ...MID, color: '#ffd75e' });
    this.say(mid, 151, who, { ...MID, color: '#9be79b' });
    this.say(mid, 160, what, { ox: 0.5, color: '#e8e0f8', align: 'center', spacing: -4 });
  }

  // Free Dive: which units?
  showPicker() {
    this.clearPage();
    this.dive = null;
    this.depthTo = 0;
    this.plate(90, 8, 300, 46, 0.94);
    this.say(240, 23, 'FREE DIVE', { ...MID, title: true, size: 16, color: '#7df0ff' });
    this.say(240, 42, `${DIVE.questions} new questions. The rarer, the deeper.`, MID);
    this.freeDive(114);
    this.btn(180, 247, 120, 18, 'Main page', () => this.showStart());
  }

  archive(open) {
    this.enter('arena', 'Lighting the torches...', () =>
      this.scene.start('Archive', { cls: this.cls, open, back: { scene: 'Front', data: { cls: this.cls } } }));
  }

  // ---------- the parts that load after this page (core/stages.js) ----------

  // Go somewhere, waiting for it to load if it has not yet.
  enter(stage, words, go, tries = 1) {
    if (isReady(stage)) { go(); return; }
    this.clearPage();
    this.plate(96, 178, 288, 50, 0.96);
    const line = this.say(240, 192, words, { ...MID, color: '#ffd75e' });
    const track = this.add.rectangle(140, 206, 200, 8, 0x140e24).setOrigin(0).setStrokeStyle(1, 0xd9b25a);
    const glow = this.add.rectangle(141, 207, 40, 6, 0xffd75e).setOrigin(0);
    this.page.add([track, glow]);
    this.tweens.add({ targets: glow, x: 299, duration: 900, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
    this.btn(180, 247, 120, 18, 'Main page', () => this.showStart());
    hurry(true);
    const here = () => line.active && this.sys.isActive();       // still on this page?
    need(stage).then(() => { if (here()) go(); }, err => {
      console.warn('[front]', err);
      if (!here()) return;
      hurry(false);
      line.setText('That did not load. Is the internet on?').setColor('#ff8a8a');
      track.destroy(); glow.destroy();
      // Some browsers remember a file that failed, and only a fresh page asks for it again.
      this.btn(180, 204, 120, 18, 'Try again', () => (tries > 1 ? location.reload() : this.enter(stage, words, go, tries + 1)), GOOD);
    });
  }

  // ---------- small differences from a dive in the arena ----------

  repick() { this.home ? this.showStart() : this.showPicker(); }
  menuLabel() { return 'Main page'; }
  escape() { if (!this.home) super.escape(); }
  leave() { this.showStart(); }

  go(clicked) {
    if (this.home) this.begin(true);
    else super.go(clicked);
  }
}

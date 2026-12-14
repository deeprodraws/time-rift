// Title -> chapter select -> class select. Builds the same config object a
// multiplayer lobby will build later, then starts BattleScene.

import { loadSave } from '../core/save.js';
import { W, H, CLASSES, CLASS_ORDER, BOT_NAMES } from '../config.js';
import { fitCamera } from '../core/pixel.js';
import { txt, button } from '../core/ui.js';
import { sfx } from '../core/sfx.js';
import { music } from '../core/music.js';
import { loadChapter } from '../data/chapters.js';

export default class MenuScene extends Phaser.Scene {
  constructor() { super('Menu'); }

  create() {
    fitCamera(this);
    this.busy = false;
    if (this.story === undefined) this.story = true;
    music.play('story');
    this.drawBackdrop();

    const title = txt(this, W / 2, 34, 'TIME RIFT', { title: true, size: 24, ox: 0.5, oy: 0.5, color: '#ffd75e' });
    const ghost = txt(this, W / 2 + 2, 36, 'TIME RIFT', { title: true, size: 24, ox: 0.5, oy: 0.5, color: '#7b3fe4' }).setDepth(-1);
    this.tweens.add({ targets: [title, ghost], y: '+=2', duration: 1200, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
    txt(this, W / 2, 56, 'AP World History Boss Raid', { ox: 0.5, oy: 0.5, color: '#c9b8ff' });

    this.page = this.add.container(0, 0);
    this.status = txt(this, W / 2, H - 10, '', { ox: 0.5, oy: 0.5, color: '#ff8a8a' });
    this.showChapters();
  }

  drawBackdrop() {
    const g = this.add.graphics().setDepth(-5);
    for (let i = 0; i < 70; i++) {
      g.fillStyle(Phaser.Utils.Array.GetRandom([0x3a2d6a, 0x7b3fe4, 0xc9b8ff]), 1);
      g.fillRect(Phaser.Math.Between(0, W), Phaser.Math.Between(0, H), 1, 1);
    }
  }

  setPage(build) {
    this.page.removeAll(true);
    this.status.setText('');
    build();
  }

  showChapters() {
    this.setPage(() => {
      const index = this.cache.json.get('chapterIndex');
      const chapters = (index && index.chapters) || [];
      this.page.add(txt(this, W / 2, 82, 'HOST: PICK A CHAPTER', { ox: 0.5, oy: 0.5, color: '#9c96c8' }));
      if (!chapters.length) {
        this.status.setText('No chapters found in data/chapters/index.json');
        return;
      }
      // With few chapters each gets a tall button: title on top, subtitle
      // under it. With many, one line each (the button shrinks long labels).
      const list = chapters.slice(0, 6), tall = list.length <= 3;
      list.forEach((meta, i) => {
        const bw = 340, x = W / 2 - bw / 2;
        if (!tall) {
          const label = meta.subtitle ? `${meta.title}  (${meta.subtitle})` : meta.title;
          this.page.add(button(this, x, 94 + i * 19, bw, 17, label, () => this.showClasses(meta)));
          return;
        }
        const b = button(this, x, 94 + i * 38, bw, 34, meta.title, () => this.showClasses(meta));
        if (meta.subtitle) {
          b.label.setY(11);
          const sub = txt(this, bw / 2, 24, meta.subtitle, { ox: 0.5, oy: 0.5, color: '#9c96c8' });
          let size = 16;
          while (sub.width > bw - 8 && size > 8) sub.setFontSize(--size);
          b.add(sub);
        }
        this.page.add(b);
      });
      this.page.add(txt(this, W / 2, H - 58, 'Pick a chapter to play solo or to host a room.', { ox: 0.5, oy: 0.5, color: '#6d6796' }));
      this.page.add(txt(this, W / 2, H - 14, 'Music made with ElevenMusic', { ox: 0.5, oy: 0.5, color: '#4f4a72' }));
      this.page.add(button(this, W / 2 - 100, H - 46, 200, 22, 'JOIN A ROOM WITH A CODE', () => this.scene.start('Lobby', { role: 'join' }), { stroke: 0x7df0ff, color: '#7df0ff' }));
    });
  }

  showClasses(meta) {
    this.setPage(() => {
      this.page.add(txt(this, W / 2, 78, meta.title + '  -  CHOOSE YOUR CLASS', { ox: 0.5, oy: 0.5, color: '#9c96c8', wrap: W - 16, align: 'center', spacing: -3 }));
      const cw = 108, gap = 8, x0 = (W - (cw * 4 + gap * 3)) / 2;
      CLASS_ORDER.forEach((id, i) => {
        const c = CLASSES[id];
        const x = x0 + i * (cw + gap), y = 90;
        const card = this.add.rectangle(x, y, cw, 150, 0x14102a).setOrigin(0).setStrokeStyle(1, c.color);
        const sprite = this.add.image(x + cw / 2, y + 30, id).setScale(3);
        const name = txt(this, x + cw / 2, y + 62, c.name.toUpperCase(), { ox: 0.5, oy: 0.5, color: c.css });
        const skill = txt(this, x + cw / 2, y + 75, c.skill, { ox: 0.5, oy: 0.5, color: '#ffffff' });
        const desc = txt(this, x + cw / 2, y + 84, c.desc, { ox: 0.5, wrap: cw - 10, align: 'center', color: '#9c96c8', spacing: -3 });
        card.setInteractive({ useHandCursor: true })
          .on('pointerover', () => { card.setFillStyle(0x2a2356); sprite.y = y + 28; })
          .on('pointerout', () => { card.setFillStyle(0x14102a); sprite.y = y + 30; })
          .on('pointerdown', () => { sfx.play('select'); this.begin(meta, id); });
        this.page.add([card, sprite, name, skill, desc]);
      });
      this.page.add(button(this, 8, H - 22, 60, 18, '< Back', () => this.showChapters()));
      // Story mode plays the chapter's cutscene and overworld first (if it has them).
      const label = () => 'Mode: ' + (this.story ? 'STORY + BOSS' : 'BOSS ONLY');
      const mode = button(this, W - 148, H - 22, 140, 18, label(), () => {
        this.story = !this.story;
        mode.label.setText(label());
      });
      this.page.add(mode);
      this.page.add(button(this, 84, H - 22, 232, 18, 'Host a multiplayer room (boss only)', () => this.scene.start('Lobby', { role: 'host', meta }), { stroke: 0x7df0ff, color: '#7df0ff' }));
    });
  }

  async begin(meta, cls) {
    if (this.busy) return;
    this.busy = true;
    this.status.setColor('#c9b8ff').setText('Opening the rift...');
    try {
      const chapter = await loadChapter(meta);
      const others = CLASS_ORDER.filter(c => c !== cls);
      const players = [
        { id: 'p1', name: 'YOU', cls, isBot: false },
        ...others.map((c, i) => ({ id: 'bot' + (i + 1), name: BOT_NAMES[i], cls: c, isBot: true }))
      ];
      const cfg = { mode: 'local', chapter, players, localPlayerId: 'p1', story: this.story };
      const first = this.story && chapter.world ? (chapter.world.scene || 'World') : 'Battle';
      // A saved journey skips the opening cutscene and resumes in the overworld.
      const resume = first !== 'Battle' && !!loadSave(chapter.id);
      const intro = !resume && this.story && chapter.cutscenes && chapter.cutscenes.intro;
      if (intro) this.scene.start('Cutscene', { shots: intro, music: chapter.storyMusic, next: { key: first, data: cfg } });
      else this.scene.start(first, cfg);
    } catch (err) {
      this.busy = false;
      this.status.setColor('#ff8a8a').setText('Chapter error: ' + err.message);
    }
  }
}

// Undertale-style text box with a typewriter effect. Used by cutscenes and
// the overworld. Advance with Space, Enter or a click / tap.

import { W, H } from '../config.js';
import { txt } from './ui.js';
import { sfx } from './sfx.js';
import { portraitKey, loadFaces, SIZE } from '../portraits/index.js';

const CHARS_PER_MS = 0.05;
const LETTERS_PER_SYLLABLE = 4;   // how often a speaker's voice is heard

export class DialogBox {
  constructor(scene, o = {}) {
    this.scene = scene;
    loadFaces(scene.cfg?.chapter?.id);
    this.y = o.y ?? H - 74;
    this.h = o.h ?? 66;
    this.active = false;
    this.closedAt = -1000;
    this.root = scene.add.container(0, 0).setDepth(300).setVisible(false);
    const bg = scene.add.rectangle(16, this.y, W - 32, this.h, 0x000000).setOrigin(0).setStrokeStyle(2, 0xffffff);
    this.name = txt(scene, 26, this.y + 4, '', { color: '#ffd75e' });
    // faceIn: a small face inside the box (rooms are too small for a big one standing on it)
    this.faceIn = !!o.faceIn;
    this.body = txt(scene, 26, this.y + 19, '', { wrap: W - 56 - (this.faceIn ? 58 : 0), spacing: -2 });
    this.more = txt(scene, W - 30, this.y + this.h - 16, '>', { color: '#ffd75e' });
    // the speaker's face, if they have one, stands on the box
    const faceY = this.y >= SIZE ? this.y - SIZE + 1 : this.y + this.h - 1;
    this.face = scene.add.image(W - 24, faceY, '__DEFAULT').setOrigin(1, 0).setVisible(false);
    if (this.faceIn) {
      const sc = Math.min(1, (this.h - 6) / SIZE);
      this.face.setScale(sc).setPosition(W - 22, this.y + 3);
      bg.setStrokeStyle(2, 0xffffff);
    }
    this.root.add([bg, this.name, this.body, this.more, this.face]);

    // How many lines fit under a speaker's name.
    this.body.setText('A'); const one = this.body.height; this.body.setText('A\nA');
    this.lineH = Math.max(8, this.body.height - one);
    this.body.setText('');

    scene.input.on('pointerdown', () => this.advance());
    scene.input.keyboard.on('keydown-SPACE', () => this.advance());
    scene.input.keyboard.on('keydown-ENTER', () => this.advance());
  }

  // pages: [{ name, text }]
  say(pages, onDone) {
    // Text that is too long for the box is split over extra pages.
    this.pages = [];
    pages.forEach(p => {
      const lines = this.body.getWrappedText(p.text);
      const max = Math.max(1, Math.floor((this.h - (p.name ? 18 : 7) - 4) / this.lineH));
      const face = portraitKey(this.scene, p.name, p.text);
      for (let i = 0; i < lines.length; i += max) this.pages.push({ name: p.name, text: lines.slice(i, i + max).join('\n'), face });
    });
    this.i = 0;
    this.onDone = onDone;
    this.active = true;
    this.root.setVisible(true);
    this.showPage();
  }

  showPage() {
    const p = this.pages[this.i];
    this.openedAt = this.scene.time.now;
    this.name.setText(p.name || '');
    if (p.face) this.face.setTexture(p.face);
    this.face.setVisible(!!p.face);
    this.body.y = this.y + (p.name ? 18 : 7);
    // Wrap up front so words do not jump lines while typing.
    this.full = this.body.getWrappedText(p.text).join('\n');
    this.count = 0;
    this.shown = 0;
    this.body.setText('');
    this.more.setVisible(false);
  }

  update(dt) {
    if (!this.active || this.shown >= this.full.length) return;
    this.count += dt * CHARS_PER_MS;
    const n = Math.min(this.full.length, Math.floor(this.count));
    if (n !== this.shown) {
      const said = Math.floor(n / LETTERS_PER_SYLLABLE) !== Math.floor(this.shown / LETTERS_PER_SYLLABLE);
      if (said && /\w/.test(this.full[n - 1])) sfx.syllable(this.pages[this.i].name);
      this.shown = n;
      this.body.setText(this.full.slice(0, n));
      if (n >= this.full.length) this.more.setVisible(true);
    }
  }

  advance() {
    if (!this.active || this.scene.time.now - this.openedAt < 180) return;
    if (this.shown < this.full.length) {
      this.shown = this.count = this.full.length;
      this.body.setText(this.full);
      this.more.setVisible(true);
      return;
    }
    this.i++;
    if (this.i < this.pages.length) { this.showPage(); return; }
    this.close();
    const cb = this.onDone;
    this.onDone = null;
    if (cb) cb();
  }

  // True for a moment after closing, so the key press or click that closed the
  // box cannot also start a new conversation.
  get justClosed() { return this.scene.time.now - this.closedAt < 250; }

  close() {
    this.active = false;
    this.closedAt = this.scene.time.now;
    this.root.setVisible(false);
  }
}

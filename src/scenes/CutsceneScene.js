// Letterboxed pixel cutscenes, driven entirely by chapter JSON.
//
// A cutscene is a list of shots:
//   { "bg": "court",                      background name from core/backdrops.js
//     "actors": [ { "sprite": "samurai", "x": 120, "toX": 220, "flip": true, "scale": 3, "y": 168 } ],
//     "speaker": "Hojo Tokimune",         optional name over the text
//     "text": "...",
//     "fx": "shake" | "flash" }           optional
// Space / Enter / click advances. Esc or the Skip button jumps to the end.
//
// Started with { shots, next: { key, data } }.

import { W, H } from '../config.js';
import { fitCamera } from '../core/pixel.js';
import { button } from '../core/ui.js';
import { DialogBox } from '../core/dialog.js';
import { paintBackdrop, GROUND_Y } from '../core/backdrops.js';
import { music } from '../core/music.js';
import { sfx } from '../core/sfx.js';

export default class CutsceneScene extends Phaser.Scene {
  constructor() { super('Cutscene'); }

  init(data) { this.shots = data.shots || []; this.next = data.next; this.track = data.music || 'story'; }

  create() {
    fitCamera(this);
    this.finished = false;
    this.idx = -1;
    this.stage = this.add.container(0, 0);
    // Letterbox bars
    this.add.rectangle(0, 0, W, 18, 0x000000).setOrigin(0).setDepth(200);
    this.add.rectangle(0, 196, W, H - 196, 0x000000).setOrigin(0).setDepth(200);
    this.dialog = new DialogBox(this, { y: 200, h: 66 });
    button(this, W - 62, 2, 58, 14, 'Skip >>', () => this.finish(), { fill: 0x000000, stroke: 0x6d6796, color: '#9c96c8' }).setDepth(310);
    this.input.keyboard.on('keydown-ESC', () => this.finish());
    music.play(this.track);
    this.nextShot();
  }

  nextShot() {
    if (this.finished) return;
    this.idx++;
    if (this.idx >= this.shots.length) { this.finish(); return; }
    const shot = this.shots[this.idx];

    this.tweens.killAll();
    this.time.removeAllEvents();
    this.stage.removeAll(true);
    paintBackdrop(this, this.stage, shot.bg);

    (shot.actors || []).forEach(a => {
      if (!this.textures.exists(a.sprite)) return;
      const img = this.add.image(a.x, a.y ?? GROUND_Y, a.sprite).setOrigin(0.5, 1).setScale(a.scale ?? 3).setFlipX(!!a.flip);
      this.stage.add(img);
      if (a.toX != null || a.toY != null) {
        this.tweens.add({ targets: img, x: a.toX ?? a.x, y: a.toY ?? img.y, duration: 1600, ease: 'Quad.easeOut' });
      }
      // A tiny idle bob so nobody stands frozen.
      this.tweens.add({ targets: img, scaleY: (a.scale ?? 3) * 0.96, duration: 600 + Math.random() * 300, yoyo: true, repeat: -1 });
    });

    this.cameras.main.fadeIn(350, 0, 0, 0);
    if (shot.fx === 'shake') this.cameras.main.shake(900, 0.006);
    if (shot.fx === 'flash') this.cameras.main.flash(500, 200, 170, 255);
    sfx.play('talk');
    this.dialog.say([{ name: shot.speaker, text: shot.text }], () => this.nextShot());
  }

  finish() {
    if (this.finished) return;
    this.finished = true;
    this.dialog.close();
    this.cameras.main.fadeOut(300, 0, 0, 0);
    this.cameras.main.once('camerafadeoutcomplete', () => this.scene.start(this.next.key, this.next.data));
  }

  update(time, delta) { this.dialog.update(delta); }
}

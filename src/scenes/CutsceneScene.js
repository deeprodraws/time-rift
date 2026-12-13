// Letterboxed pixel cutscenes, driven entirely by chapter JSON.
//
// A cutscene is a list of shots:
//   { "bg": "court",                      background name from core/backdrops.js
//     "actors": [ { "sprite": "samurai", "x": 120, "toX": 220, "flip": true, "scale": 3, "y": 168 } ],
//     "speaker": "Hojo Tokimune",         optional name over the text (that actor hops; "talks": 1 picks the second actor)
//     "text": "...",
//     "fx": "shake" | "flash" }           optional
// Space / Enter / click advances. Esc or the Skip button jumps to the end.
//
// Started with { shots, next: { key, data } }.

import { W, H } from '../config.js';
import { fitCamera } from '../core/pixel.js';
import { button } from '../core/ui.js';
import { DialogBox } from '../core/dialog.js';
import { paintBackdrop, paintAtmosphere, GROUND_Y } from '../core/backdrops.js';
import { music } from '../core/music.js';
import { sfx } from '../core/sfx.js';

export default class CutsceneScene extends Phaser.Scene {
  constructor() { super('Cutscene'); }

  init(data) { this.shots = data.shots || []; this.next = data.next; this.track = data.music || 'story'; }

  create() {
    fitCamera(this);
    this.finished = false;
    this.idx = -1;
    this.stage = this.add.container(0, 0);     // backdrop
    this.cast = this.add.container(0, 0);      // actors and their shadows
    this.front = this.add.container(0, 0);     // things near the camera
    // Letterbox bars
    this.add.rectangle(0, 0, W, 18, 0x000000).setOrigin(0).setDepth(200);
    this.add.rectangle(0, 196, W, H - 196, 0x000000).setOrigin(0).setDepth(200);
    this.dialog = new DialogBox(this, { y: 198, h: 70 });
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
    this.cast.removeAll(true);
    this.front.removeAll(true);
    this.front.x = 0;
    paintBackdrop(this, this.stage, shot.bg);
    paintAtmosphere(this, this.stage, this.front, shot.bg, this.idx);
    // The near layer slides against the far one, like a slow camera move.
    const drift = this.idx % 2 ? 7 : -7;
    this.front.x = -drift;
    this.tweens.add({ targets: this.front, x: drift, duration: 9000, ease: 'Sine.easeInOut', yoyo: true, repeat: -1 });

    const speaker = shot.speaker ? (shot.talks ?? 0) : -1;
    (shot.actors || []).forEach((a, i) => {
      if (!this.textures.exists(a.sprite)) return;
      const sc = a.scale ?? 3, y = a.y ?? GROUND_Y;
      const img = this.add.image(a.x, y, a.sprite).setOrigin(0.5, 1).setScale(sc).setFlipX(!!a.flip);
      const sh = this.add.ellipse(a.x, y - 1, img.displayWidth * 0.78, 2 * sc + 1, 0x180c30, 0.34);
      this.cast.add([sh, img]);
      const settle = () => {
        // breathe, one screen pixel at a time
        this.tweens.add({ targets: img, y: y - 1, duration: 1000 + i * 170, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
        if (i === speaker) this.tweens.add({ targets: img, y: y - 8, duration: 130, yoyo: true, repeat: 1, ease: 'Quad.easeOut' });
      };
      if (a.toX != null || a.toY != null) {
        // walk in, legs moving
        const walk = this.textures.exists(a.sprite + '_w');
        const steps = this.time.addEvent({ delay: 170, loop: true, callback: () => { if (walk) img.setTexture(img.texture.key === a.sprite ? a.sprite + '_w' : a.sprite); } });
        this.tweens.add({
          targets: img, x: a.toX ?? a.x, y: a.toY ?? y, duration: 1600, ease: 'Sine.easeOut',
          onUpdate: () => sh.setPosition(img.x, img.y - 1),
          onComplete: () => { steps.remove(); img.setTexture(a.sprite); settle(); }
        });
      } else {
        img.setAlpha(0).setY(y + 5);
        sh.setAlpha(0);
        this.tweens.add({ targets: sh, alpha: 0.34, duration: 300, delay: i * 110 });
        this.tweens.add({ targets: img, alpha: 1, y, duration: 300, delay: i * 110, ease: 'Quad.easeOut', onComplete: settle });
      }
      if (speaker >= 0 && i !== speaker) img.setTint(0xcfc8dc);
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

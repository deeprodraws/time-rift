// The punishment for a wrong answer: a few seconds of bullet dodging in the
// player's box, while the correct answer stays on screen.
// Move with arrows / WASD, or hold the mouse / finger to drag the soul.
//
// Bullets are pooled images moved by hand (no physics engine) to stay cheap.

import { BALANCE as B } from '../config.js';
import { txt } from '../core/ui.js';
import { rand, pick, clamp } from '../core/util.js';

const SOUL_SPEED = 95;   // px per second
const HIT_RADIUS = 4.5;

export class DodgePhase {
  constructor(scene, box) {
    this.scene = scene;
    this.box = box;
    this.active = false;
    this.arena = { x: box.x + box.w / 2 - 80, y: box.y + 54, w: 160, h: 102 };
    const a = this.arena;

    this.root = scene.add.container(0, 0).setDepth(20).setVisible(false);
    this.reveal = txt(scene, box.x + 6, box.y + 2, '', { wrap: box.w - 12, color: '#7dff9a', spacing: -3 });
    this.frame = scene.add.rectangle(a.x, a.y, a.w, a.h, 0x000000).setOrigin(0).setStrokeStyle(2, 0xffffff);
    this.hint = txt(scene, box.x + 6, a.y + 22, 'DODGE!\nArrows,\nWASD or\nhold\nclick', { color: '#9c96c8', spacing: -3 });
    this.soul = scene.add.image(0, 0, 'soul');
    this.root.add([this.reveal, this.frame, this.hint, this.soul]);

    this.bullets = [];
    this.pool = [];
    // A chapter can dress the bullets: boss.bullets = { rain, side, aimed, fan } texture keys.
    const boss = scene.cfg && scene.cfg.chapter && scene.cfg.chapter.boss;
    this.skins = (boss && boss.bullets) || {};
    this.keys = scene.input.keyboard.addKeys('W,A,S,D,UP,DOWN,LEFT,RIGHT');
  }

  // opts: { phase, reveal, onHit, onDone }
  start(opts) {
    this.stop();
    this.opts = opts;
    this.phase = opts.phase;
    this.active = true;
    this.t = 0;
    this.duration = B.dodgeMs[this.phase - 1];
    this.inv = 0;
    this.spawnT = 350;
    this.burstT = 900;
    this.reveal.setFontSize(16).setText(opts.reveal || '');
    if (this.reveal.height > 50) this.reveal.setFontSize(12);
    const a = this.arena;
    this.soul.setPosition(a.x + a.w / 2, a.y + a.h / 2).setAlpha(1);
    this.root.setVisible(true);
  }

  stop() {
    this.active = false;
    this.root.setVisible(false);
    while (this.bullets.length) {
      const b = this.bullets.pop();
      b.img.setVisible(false);
      this.pool.push(b);
    }
  }

  fire(x, y, vx, vy, kind) {
    let b = this.pool.pop();
    if (!b) {
      b = { img: this.scene.add.image(0, 0, 'bullet') };
      this.root.add(b.img);
    }
    b.x = x; b.y = y; b.vx = vx; b.vy = vy;
    const skin = this.skins[kind], key = skin && this.scene.textures.exists(skin) ? skin : 'bullet';
    b.img.setTexture(key).setRotation(key === 'bullet' ? 0 : Math.atan2(vy, vx));
    b.img.setPosition(x, y).setVisible(true);
    this.bullets.push(b);
  }

  spawn() {
    const a = this.arena;
    const s = this.soul;
    const rain = () => this.fire(rand(a.x + 4, a.x + a.w - 4), a.y + 2, rand(-8, 8), rand(50, 72), 'rain');
    const side = () => {
      const left = Math.random() < 0.5;
      this.fire(left ? a.x + 2 : a.x + a.w - 2, rand(a.y + 6, a.y + a.h - 6), (left ? 1 : -1) * rand(58, 80), 0, 'side');
    };
    const aimed = () => {
      const x = rand(a.x + 4, a.x + a.w - 4);
      const y = Math.random() < 0.5 ? a.y + 2 : a.y + a.h - 2;
      const ang = Math.atan2(s.y - y, s.x - x);
      this.fire(x, y, Math.cos(ang) * 72, Math.sin(ang) * 72, 'aimed');
    };
    if (this.phase === 1) { rain(); return 320; }
    if (this.phase === 2) { pick([rain, side, side])(); return 250; }
    pick([aimed, side, rain])();
    return 240;
  }

  // Phase 3 only: a fan of bullets from the middle of a random wall.
  burstFan() {
    const a = this.arena;
    const from = pick([
      { x: a.x + a.w / 2, y: a.y + 2, ang: Math.PI / 2 },
      { x: a.x + 2, y: a.y + a.h / 2, ang: 0 },
      { x: a.x + a.w - 2, y: a.y + a.h / 2, ang: Math.PI }
    ]);
    for (let i = -2; i <= 2; i++) {
      const ang = from.ang + i * 0.32;
      this.fire(from.x, from.y, Math.cos(ang) * 58, Math.sin(ang) * 58, 'fan');
    }
  }

  update(dt) {
    if (!this.active) return;
    const a = this.arena, s = this.soul, k = this.keys;
    const step = SOUL_SPEED * dt / 1000;

    // Movement: keyboard first, otherwise follow a held pointer.
    let dx = (k.RIGHT.isDown || k.D.isDown ? 1 : 0) - (k.LEFT.isDown || k.A.isDown ? 1 : 0);
    let dy = (k.DOWN.isDown || k.S.isDown ? 1 : 0) - (k.UP.isDown || k.W.isDown ? 1 : 0);
    if (!dx && !dy) {
      const p = this.scene.input.activePointer;
      if (p.isDown) {
        const px = p.worldX - s.x, py = p.worldY - s.y;
        const d = Math.hypot(px, py);
        if (d > 2) { dx = px / d; dy = py / d; }
      }
    } else if (dx && dy) {
      dx *= 0.7071; dy *= 0.7071;
    }
    s.x = clamp(s.x + dx * step, a.x + 6, a.x + a.w - 6);
    s.y = clamp(s.y + dy * step, a.y + 6, a.y + a.h - 6);

    // Spawning stops a little before the end so the box clears.
    this.t += dt;
    if (this.t < this.duration - 500) {
      this.spawnT -= dt;
      if (this.spawnT <= 0) this.spawnT += this.spawn();
      if (this.phase === 3) {
        this.burstT -= dt;
        if (this.burstT <= 0) { this.burstT += 1200; this.burstFan(); }
      }
    }

    // Bullets.
    if (this.inv > 0) this.inv -= dt;
    s.setAlpha(this.inv > 0 && Math.floor(this.inv / 80) % 2 ? 0.25 : 1);
    for (let i = this.bullets.length - 1; i >= 0; i--) {
      const b = this.bullets[i];
      b.x += b.vx * dt / 1000;
      b.y += b.vy * dt / 1000;
      b.img.setPosition(Math.round(b.x), Math.round(b.y));
      const out = b.x < a.x + 1 || b.x > a.x + a.w - 1 || b.y < a.y + 1 || b.y > a.y + a.h - 1;
      const hit = !out && this.inv <= 0 && Math.hypot(b.x - s.x, b.y - s.y) < HIT_RADIUS;
      if (hit) {
        this.inv = 800;
        this.opts.onHit();
        if (!this.active) return;   // the hit may have downed the player
      }
      if (out || hit) {
        b.img.setVisible(false);
        this.bullets.splice(i, 1);
        this.pool.push(b);
      }
    }

    if (this.t >= this.duration) {
      const done = this.opts.onDone;
      this.stop();
      done();
    }
  }
}

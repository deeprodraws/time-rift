// A side-on fight stage that any boss fight or minigame can stand in front of:
// a painted sky, two drifting hill layers and the ground, weather, fire and
// smoke, light on the action with darker edges, screen shake, punch-in zoom,
// hit flashes, and a cinematic entrance with a title card.
//
//   const stage = new Stage(scene, 'paddy');
//   stage.actors.add(sprite);              // things that stand on the ground
//   stage.entrance({ title, sub }, () => start());
//   stage.update(dt) every frame.
//
// Kept light for school Chromebooks: every layer is one baked texture, and
// each particle effect has a small cap on live particles.

import { W, H, FONT_TITLE } from '../config.js';
import { txt } from '../core/ui.js';
import { sfx } from '../core/sfx.js';
import { canvasTex, paintSky, rng, num } from './paint.js';
import { themeOf, paintGround, LAYER_H, GROUND_Y, FEET_Y } from './themes.js';

export { GROUND_Y, FEET_Y };

export function ensureFx(scene) {
  const T = scene.textures;
  if (!T.exists('fx_dot')) canvasTex(scene, 'fx_dot', 2, 2, p => p.R('#ffffff', 0, 0, 2, 2));
  if (!T.exists('fx_line')) canvasTex(scene, 'fx_line', 1, 5, p => { p.R('#ffffff', 0, 0, 1, 5); });
  if (!T.exists('fx_soft')) canvasTex(scene, 'fx_soft', 8, 8, p => { p.E('#ffffff', 4, 4, 4, 4, 0.35); p.E('#ffffff', 4, 4, 2.6, 2.6, 0.6); p.E('#ffffff', 4, 4, 1.4, 1.4, 1); });
  if (!T.exists('fx_smoke')) canvasTex(scene, 'fx_smoke', 16, 12, p => { p.E('#ffffff', 8, 6, 8, 6, 0.5); p.E('#ffffff', 6, 5, 5, 4, 0.6); p.E('#ffffff', 10, 7, 4, 3, 0.5); });
  if (!T.exists('fx_glow')) {
    const t = T.createCanvas('fx_glow', 64, 64), c = t.getContext();
    const g = c.createRadialGradient(32, 32, 0, 32, 32, 32);
    g.addColorStop(0, 'rgba(255,255,255,0.9)'); g.addColorStop(0.35, 'rgba(255,255,255,0.35)'); g.addColorStop(1, 'rgba(255,255,255,0)');
    c.fillStyle = g; c.fillRect(0, 0, 64, 64); t.refresh();
  }
  if (!T.exists('fx_vignette')) {
    const t = T.createCanvas('fx_vignette', W, H), c = t.getContext();
    const g = c.createRadialGradient(W / 2, H * 0.36, 40, W / 2, H * 0.4, W * 0.62);
    g.addColorStop(0, 'rgba(10,4,20,0)'); g.addColorStop(0.55, 'rgba(10,4,20,0.25)'); g.addColorStop(1, 'rgba(10,4,20,0.95)');
    c.fillStyle = g; c.fillRect(0, 0, W, H); t.refresh();
  }
  if (!T.exists('fx_cloud')) canvasTex(scene, 'fx_cloud', W, 40, (p, w) => {
    const r = rng(11);
    for (let i = 0; i < 9; i++) { const x = r() * w, y = 10 + r() * 20, rx = 18 + r() * 30; p.E('#ffffff', x, y, rx, 6 + r() * 5, 0.5); p.E('#ffffff', x - rx * 0.3, y - 3, rx * 0.5, 4, 0.5); }
  });
}

export class Stage {
  constructor(scene, themeId, o = {}) {
    this.scene = scene;
    this.id = themeId;
    this.theme = themeOf(themeId);
    const th = this.theme;
    ensureFx(scene);
    this.paintLayers();

    this.root = scene.add.container(W / 2, H / 2).setDepth(o.depth ?? -10);
    this.inner = scene.add.container(-W / 2, -H / 2);
    this.root.add(this.inner);
    const add = obj => { this.inner.add(obj); return obj; };

    add(scene.add.image(0, 0, this.key('sky')).setOrigin(0));
    if (th.glow) {
      this.sun = add(scene.add.image(th.glow.x, th.glow.y, 'fx_glow').setTint(num(th.glow.c)).setBlendMode('ADD').setScale(th.glow.r / 14).setAlpha(0.35));
    }
    if (th.clouds) this.clouds = add(scene.add.tileSprite(0, 8, W, 40, 'fx_cloud').setOrigin(0).setTint(num(th.clouds)).setAlpha(0.55));
    this.far = add(scene.add.container(0, 0));
    this.far.add(scene.add.tileSprite(0, 0, W + 16, LAYER_H, this.key('far')).setOrigin(0).setX(-8));
    this.mist = add(scene.add.tileSprite(0, 52, W, 40, 'fx_cloud').setOrigin(0).setTint(num(th.light || '#ffffff')).setAlpha(0.12));
    this.mid = add(scene.add.container(0, 0));
    this.mid.add(scene.add.tileSprite(-8, 0, W + 16, LAYER_H, this.key('mid')).setOrigin(0));
    this.near = add(scene.add.container(0, 0));
    this.near.add(scene.add.image(0, GROUND_Y, this.key('ground')).setOrigin(0));
    this.light = add(scene.add.image(W * 0.55, FEET_Y - 20, 'fx_glow').setTint(num(th.light || '#ffffff')).setBlendMode('ADD').setScale(4.2, 2.2).setAlpha(0.16));
    this.actors = scene.add.container(0, 0);
    this.near.add(this.actors);
    this.fx = scene.add.container(0, 0);
    this.near.add(this.fx);
    this.weatherLayer = add(scene.add.container(0, 0));
    this.mood = add(scene.add.rectangle(0, 0, W, H, 0xff2a1a, 1).setOrigin(0).setAlpha(0));
    this.flashRect = add(scene.add.rectangle(0, 0, W, H, 0xffffff, 1).setOrigin(0).setAlpha(0));
    this.vig = add(scene.add.image(0, 0, 'fx_vignette').setOrigin(0).setAlpha(th.vignette ?? 0.55));

    (th.fires || []).forEach(([x, y, s]) => this.fire(x, y, s, this.mid));
    this.weather(th.weather);

    this.t = 0;
    this.shakeT = 0; this.shakeAmp = 0;
    this.phase = 1;
    this.lightning = th.weather === 'storm' ? 3000 : 0;
    this.sparkers = {};
  }

  key(part) { return 'stg_' + this.id + '_' + part; }

  paintLayers() {
    const s = this.scene, th = this.theme;
    canvasTex(s, this.key('sky'), W, H, (p, w, h) => {
      paintSky(p, w, h, th.sky[0], th.sky[1]);
      if (th.stars) { const r = rng(9); for (let i = 0; i < th.stars; i++) p.R(r() < 0.3 ? '#fff3b8' : '#e8e0ff', r() * w, r() * 70, 1, 1); }
      if (th.glow && th.glow.a >= 0.6) { p.E(th.glow.c, th.glow.x, th.glow.y, th.glow.r * 1.5, th.glow.r * 1.5, 0.15); p.E(th.glow.c, th.glow.x, th.glow.y, th.glow.r, th.glow.r, th.glow.a); }
    });
    canvasTex(s, this.key('far'), W, LAYER_H, (p, w, h) => th.far(p, w, h, rng(3)));
    canvasTex(s, this.key('mid'), W, LAYER_H, (p, w, h) => th.mid(p, w, h, rng(5)));
    canvasTex(s, this.key('ground'), W, H - GROUND_Y, (p, w, h) => paintGround(p, w, h, th.ground, rng(7)));
  }

  // ---------------------------------------------------------- particles

  emitter(layer, key, cfg) {
    const e = this.scene.add.particles(0, 0, key, cfg);
    layer.add(e);
    return e;
  }

  fire(x, y, s = 1, layer = this.fx) {
    const flame = this.emitter(layer, 'fx_soft', {
      x, y, speedY: { min: -26 * s, max: -44 * s }, speedX: { min: -6, max: 6 }, lifespan: { min: 380, max: 700 },
      scale: { start: 0.9 * s, end: 0.1 }, alpha: { start: 1, end: 0 }, tint: [0xffd75e, 0xff8a2a, 0xff5a1a],
      blendMode: 'ADD', frequency: 60, maxAliveParticles: 16
    });
    const smoke = this.emitter(layer, 'fx_smoke', {
      x, y: y - 10 * s, speedY: { min: -10, max: -20 }, speedX: { min: -12, max: -4 }, lifespan: 2600,
      scale: { start: 0.4 * s, end: 1.4 * s }, alpha: { start: 0.35, end: 0 }, tint: 0x2a2030, frequency: 260, maxAliveParticles: 10
    });
    const glow = this.scene.add.image(x, y - 4, 'fx_glow').setTint(0xff8a3a).setBlendMode('ADD').setScale(1.3 * s).setAlpha(0.5);
    layer.add(glow);
    this.scene.tweens.add({ targets: glow, alpha: 0.25, scale: 1.1 * s, duration: 140 + Math.random() * 80, yoyo: true, repeat: -1 });
    return { flame, smoke, glow, destroy() { flame.destroy(); smoke.destroy(); glow.destroy(); } };
  }

  weather(kind) {
    if (this.weatherFx) { this.weatherFx.forEach(e => e.destroy()); }
    this.weatherFx = [];
    const L = this.weatherLayer, R = (x, y, w, h) => ({ type: 'random', source: new Phaser.Geom.Rectangle(x, y, w, h) });
    const add = (key, cfg) => this.weatherFx.push(this.emitter(L, key, cfg));
    switch (kind) {
      case 'rain': case 'storm':
        add('fx_line', { emitZone: R(-40, -10, W + 80, 4), speedY: { min: 260, max: 320 }, speedX: -70, rotate: 13, lifespan: 900,
          alpha: { start: 0.55, end: 0.3 }, tint: 0xc8e0ff, frequency: kind === 'storm' ? 10 : 22, maxAliveParticles: kind === 'storm' ? 110 : 60 });
        break;
      case 'snow':
        add('fx_dot', { emitZone: R(-20, -6, W + 40, 4), speedY: { min: 14, max: 30 }, speedX: { min: -14, max: 6 }, lifespan: 9000,
          scale: { min: 0.5, max: 1 }, alpha: 0.85, frequency: 110, maxAliveParticles: 80 });
        break;
      case 'embers':
        add('fx_dot', { emitZone: R(0, GROUND_Y - 4, W, 10), speedY: { min: -18, max: -40 }, speedX: { min: -10, max: 10 }, lifespan: 3200,
          scale: { start: 0.8, end: 0.2 }, alpha: { start: 1, end: 0 }, tint: [0xffb040, 0xff6a20], blendMode: 'ADD', frequency: 140, maxAliveParticles: 30 });
        break;
      case 'dust':
        add('fx_dot', { emitZone: R(W, 50, 10, 50), speedX: { min: -24, max: -50 }, speedY: { min: -3, max: 3 }, lifespan: 12000,
          scale: { min: 0.4, max: 0.8 }, alpha: { start: 0.5, end: 0 }, tint: num(this.theme.ground.top), frequency: 260, maxAliveParticles: 40 });
        break;
      case 'spores':
        add('fx_dot', { emitZone: R(0, 20, W, 80), speedX: { min: -8, max: 4 }, speedY: { min: -6, max: 4 }, lifespan: 5000,
          scale: { min: 0.4, max: 0.9 }, alpha: { start: 0, end: 0.6, ease: 'Sine.easeInOut' }, tint: 0xa8d880, frequency: 180, maxAliveParticles: 26 });
        add('fx_smoke', { emitZone: R(W, 60, 10, 40), speedX: { min: -10, max: -18 }, lifespan: 26000, scale: { min: 2, max: 3.5 },
          alpha: { start: 0.18, end: 0 }, tint: 0x7a9a6a, frequency: 1400, maxAliveParticles: 12 });
        break;
      case 'smoke': case 'fog': case 'clouds':
        add('fx_smoke', { emitZone: R(W, kind === 'clouds' ? 20 : 54, 10, 44), speedX: { min: -10, max: -20 }, speedY: { min: -2, max: 2 }, lifespan: 26000,
          scale: { min: 2, max: 4 }, alpha: { start: kind === 'fog' ? 0.14 : 0.22, end: 0 }, tint: kind === 'smoke' ? 0x5a5460 : 0xf0f0f0, frequency: 1200, maxAliveParticles: 14 });
        break;
      case 'sparks':
        add('fx_dot', { emitZone: R(0, 10, W, 90), speedY: { min: -6, max: -14 }, lifespan: 4000, scale: { start: 0.8, end: 0 },
          alpha: { start: 1, end: 0 }, tint: [0xc9b8ff, 0x7b3fe4, 0xffd75e], blendMode: 'ADD', frequency: 150, maxAliveParticles: 30 });
        break;
      default:
    }
  }

  // ---------------------------------------------------------- hits and feel

  shake(power = 1, ms = 220) { this.shakeAmp = Math.max(this.shakeAmp, 1.6 * power); this.shakeT = Math.max(this.shakeT, ms); }

  punch(amount = 0.04, ms = 160) {
    this.scene.tweens.killTweensOf(this.root);
    this.root.setScale(1 + amount);
    this.scene.tweens.add({ targets: this.root, scale: 1, duration: ms, ease: 'Quad.easeOut' });
  }

  flash(color = 0xffffff, alpha = 0.45, ms = 120) {
    this.flashRect.setFillStyle(color, 1).setAlpha(alpha);
    this.scene.tweens.killTweensOf(this.flashRect);
    this.scene.tweens.add({ targets: this.flashRect, alpha: 0, duration: ms });
  }

  sparks(color) {
    if (!this.sparkers[color]) {
      this.sparkers[color] = this.emitter(this.fx, 'fx_dot', {
        speed: { min: 40, max: 120 }, angle: { min: 0, max: 360 }, lifespan: { min: 200, max: 420 }, gravityY: 160,
        scale: { start: 1, end: 0.2 }, tint: color, blendMode: 'ADD', emitting: false
      });
    }
    return this.sparkers[color];
  }

  impact(x, y, color = 0xffffff, size = 1) {
    this.sparks(color).explode(Math.round(8 * size), x, y);
    const ring = this.scene.add.circle(x, y, 4 * size).setStrokeStyle(2, color).setBlendMode('ADD');
    this.fx.add(ring);
    this.scene.tweens.add({ targets: ring, scale: 4, alpha: 0, duration: 260, onComplete: () => ring.destroy() });
    const puff = this.emitter(this.fx, 'fx_smoke', { x, y: y + 6, speedX: { min: -30, max: 30 }, speedY: { min: -10, max: -24 }, lifespan: 600,
      scale: { start: 0.5 * size, end: 1.2 * size }, alpha: { start: 0.4, end: 0 }, tint: 0xcfc4b0, emitting: false });
    puff.explode(4, x, y + 6);
    this.scene.time.delayedCall(800, () => puff.destroy());
  }

  dust(x, y, n = 6) {
    const e = this.emitter(this.fx, 'fx_smoke', { speedX: { min: -40, max: 40 }, speedY: { min: -6, max: -18 }, lifespan: 700,
      scale: { start: 0.4, end: 1 }, alpha: { start: 0.4, end: 0 }, tint: num(this.theme.ground.top), emitting: false });
    e.explode(n, x, y);
    this.scene.time.delayedCall(900, () => e.destroy());
  }

  // A soft additive light that follows something (a boss, a fire).
  glowAt(x, y, color, scale = 2, alpha = 0.35) {
    const g = this.scene.add.image(x, y, 'fx_glow').setTint(color).setBlendMode('ADD').setScale(scale).setAlpha(alpha);
    this.near.addAt(g, 1);
    return g;
  }

  // Phase 1 calm, 2 hotter, 3 desperate: redder light, darker edges, more weather.
  setPhase(n) {
    this.phase = n;
    const s = this.scene;
    s.tweens.add({ targets: this.mood, alpha: [0, 0.07, 0.14][n - 1] || 0.14, duration: 900 });
    s.tweens.add({ targets: this.vig, alpha: Math.min(1, (this.theme.vignette ?? 0.55) + (n - 1) * 0.15), duration: 900 });
    (this.weatherFx || []).forEach(e => { if (e.frequency > 0) e.frequency = Math.max(8, e.frequency * 0.7); });
  }

  // ---------------------------------------------------------- cards

  // Letterbox bars, drums, a title, then the fight. ~2.4 s.
  // drums: false when a transition sound is still playing as the scene opens.
  entrance({ title, sub, drums = true }, onDone) {
    const s = this.scene;
    const top = s.add.rectangle(0, 0, W, 40, 0x000000).setOrigin(0).setDepth(90).setScale(1, 0);
    const bot = s.add.rectangle(0, H, W, 40, 0x000000).setOrigin(0, 1).setDepth(90).setScale(1, 0);
    s.tweens.add({ targets: [top, bot], scaleY: 1, duration: 260, ease: 'Quad.easeOut' });
    this.root.setScale(1.35);
    s.tweens.add({ targets: this.root, scale: 1, duration: 1500, ease: 'Cubic.easeOut' });
    const beats = [0, 330, 660];
    beats.forEach(ms => s.time.delayedCall(ms, () => { if (drums) sfx.play('drum'); this.shake(0.6, 120); }));
    const name = txt(s, W / 2, 104, title.toUpperCase(), { title: true, size: 12, ox: 0.5, oy: 0.5, color: '#ffd75e' }).setDepth(92).setAlpha(0).setScale(1.6);
    const line = txt(s, W / 2, 124, sub || '', { ox: 0.5, oy: 0.5, color: '#e8e0ff', wrap: 380, align: 'center' }).setDepth(92).setAlpha(0);
    const band = s.add.rectangle(0, 92, W, 48, 0x0a0612, 0.75).setOrigin(0).setDepth(91).setScale(0, 1);
    s.time.delayedCall(1000, () => {
      sfx.play('boom');
      this.shake(2, 380);
      this.flash(0xffffff, 0.5, 220);
      s.tweens.add({ targets: band, scaleX: 1, duration: 180 });
      s.tweens.add({ targets: name, alpha: 1, scale: 1, duration: 220, ease: 'Back.easeOut' });
      s.tweens.add({ targets: line, alpha: 1, delay: 200, duration: 300 });
    });
    s.time.delayedCall(2700, () => {
      s.tweens.add({ targets: [name, line, band], alpha: 0, duration: 260 });
      s.tweens.add({ targets: [top, bot], scaleY: 0, duration: 300, onComplete: () => { [top, bot, name, line, band].forEach(o => o.destroy()); } });
      if (onDone) onDone();
    });
  }

  // A card across the stage: phase changes and big moments.
  card(big, small, color = '#ff8a8a', ms = 3000) {
    const s = this.scene;
    (this.cardParts || []).forEach(o => { if (o.active) { s.tweens.killTweensOf(o); o.destroy(); } });
    ms = Math.max(ms, Math.min(5500, 1200 + 55 * (big.length + (small || '').length)));
    const band = s.add.rectangle(0, 26, W, small ? 50 : 30, 0x0a0612, 0.8).setOrigin(0).setDepth(88);
    const a = txt(s, W / 2, 34, big, { title: true, size: 10, ox: 0.5, color }).setDepth(89);
    const b = small ? txt(s, W / 2, 50, small, { ox: 0.5, color: '#ffffff', wrap: 440, align: 'center' }).setDepth(89) : null;
    const parts = this.cardParts = [band, a, b].filter(Boolean);
    parts.forEach(o => { o.x -= W; });
    s.tweens.add({ targets: parts, x: '+=' + W, duration: 260, ease: 'Cubic.easeOut' });
    s.tweens.add({ targets: parts, x: '+=' + W, delay: ms, duration: 260, ease: 'Cubic.easeIn', onComplete: () => parts.forEach(o => o.destroy()) });
    return parts;
  }

  // ---------------------------------------------------------- frame

  // A scrolling scene (the river road) slides the far hills and the middle
  // layer slower than the ground, so the land has depth as you walk.
  pan(x) {
    this.far.list[0].tilePositionX = x * 0.12;
    this.mid.list[0].tilePositionX = x * 0.3;
  }

  update(dt) {
    this.t += dt;
    const sway = Math.sin(this.t * 0.00035) * 3;
    this.far.x = sway * 0.25;
    this.mid.x = sway * 0.55;
    this.near.x = sway * 0.9;
    if (this.clouds) this.clouds.tilePositionX += dt * 0.004;
    this.mist.tilePositionX += dt * 0.008;
    if (this.sun) this.sun.setAlpha(0.3 + Math.sin(this.t * 0.002) * 0.05);
    let ox = 0, oy = 0;
    if (this.shakeT > 0) {
      this.shakeT -= dt;
      const a = this.shakeAmp * Math.max(0, Math.min(1, this.shakeT / 200));
      ox = Math.round((Math.random() * 2 - 1) * a * 2);
      oy = Math.round((Math.random() * 2 - 1) * a * 2);
      if (this.shakeT <= 0) this.shakeAmp = 0;
    }
    this.inner.setPosition(-W / 2 + ox, -H / 2 + oy);
    if (this.lightning) {
      this.lightning -= dt;
      if (this.lightning <= 0) {
        this.lightning = 3500 + Math.random() * 5000;
        this.flash(0xe8f0ff, 0.55, 260);
        this.scene.time.delayedCall(120, () => sfx.play('crack'));
      }
    }
  }

  destroy() { this.root.destroy(true); }
}


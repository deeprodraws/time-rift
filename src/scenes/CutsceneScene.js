// Letterboxed pixel cutscenes, directed entirely from chapter JSON.
//
// A cutscene is a list of shots. The simplest shot still works:
//   { "bg": "court", "actors": [{ "sprite": "samurai", "x": 120 }], "speaker": "Name", "text": "..." }
//
// A directed shot can use any of these:
//   "anim": "ch16/voyage"            an animated shot from src/cutscenes/, in place of bg, actors and cam
//   "bg": "city"                     backdrop from core/backdrops.js
//            court estate battle kamakura sea storm city plain garden walls hall camp shelter steppe china
//            castle harbor ocean seanight savanna desert lake aztec andes rift
//   "time": "night"                  colour wash: night dusk dawn smoke gold blood dark (the cast gets a rim light in the dark)
//   "weather": "embers"              embers petals sand rain ash stars
//   "cut": "fade"                    how the shot arrives: fade (default) flash wipe hard
//   "title": "1453", "sub": "..."    a title card before anything is said
//   "cam": { "from": [x, y, zoom], "to": [x, y, zoom], "dur": 9000 }     a slow camera move
//   "props": [{ "kind": "cannon", "id": "gun", "x": 90, "flip": false, "front": false }]
//            kinds: cannon wall tent banner torch dome minaret throne chest ship dhow junk crate goods rift
//   "actors": [{ "sprite": "janissary", "id": "jan", "x": 200, "flip": true,
//                "row": 4, "gap": 24,        a rank of them, ids jan0 jan1 ...
//                "back": true,               smaller and dimmer, behind the leads
//                "from": "left",             walks in from that side
//                "hidden": true, "dark": true }]
//   "lines": [{ "speaker": "Selim", "who": "selim", "text": "...", "cutin": true, "do": [beats] }]
//            (or the single "speaker" / "text" of a simple shot). "cutin" slides in a close-up.
//   "beats": [{ "at": 600, "do": "fire", ... }]      timed action, milliseconds from the shot's start
//   "hold": 2600                     a shot with no lines moves on by itself
//
// Beats ("who" is an id, a list of ids, or a prefix like "jan*"):
//   move  { who, x, y, dur, keep }      walk there          run   same, faster with dust
//   exit  { who, side }                 leave the screen    face  { who, flip }
//   hop   { who }      emote { who, mark }      fall { who }      show / hide { who }
//   fire  { from: id | [x, y], to: [x, y], arc }     a cannon shot that explodes where it lands
//   volley { who }     muskets              boom { x, y, size }      smoke { x, y }
//   crumble { prop }   knock a wall down    rise { prop }            lift a building out of the ground
//   rift  { prop, close }                   sparkle { x, y }                 slide { prop, x, dur }
//   cam   { to: [x, y, zoom], dur }         shake { amt, dur }       flash { color }
//   grade { time, dur }                     sfx { name }
//
// Space / Enter / click advances. Esc or the Skip button jumps to the end.
// Started with { shots, next: { key, data }, music }.

import { W, H } from '../config.js';
import { fitCamera } from '../core/pixel.js';
import { button, txt } from '../core/ui.js';
import { clamp } from '../core/util.js';
import { DialogBox } from '../core/dialog.js';
import { paintBackdrop, paintAtmosphere, GROUND_Y, NIGHT_BG } from '../core/backdrops.js';
import { GRADES, makeProp, puff, boom, shot as cannonShot, crack, emote, sparkle, weather, speedLines } from '../core/cine.js';
import { music } from '../core/music.js';
import { sfx } from '../core/sfx.js';
import { sealRift } from '../fight/riftseal.js';
import { stageFor } from '../core/anime.js';
import { animShot } from '../cutscenes/index.js';
import { rift } from '../core/riftwatch.js';
import { loadReels } from '../cutscenes/reel.js';

const TOP = 18, BOTTOM = 196, CY = (TOP + BOTTOM) / 2;
const DIM = 0xcfc8dc;

export default class CutsceneScene extends Phaser.Scene {
  constructor() { super('Cutscene'); }

  init(data) { this.shots = data.shots || []; this.next = data.next; this.track = data.music || 'story'; }

  preload() { loadReels(this, this.shots.map(s => s.anim && animShot(s.anim))); }

  create() {
    fitCamera(this);
    this.finished = false;
    this.idx = -1;
    this.stage = this.add.container(0, 0);     // backdrop
    this.cast = this.add.container(0, 0);      // props, actors and their shadows
    this.fx = this.add.container(0, 0);        // smoke, shots, bubbles
    this.front = this.add.container(0, 0);     // things near the camera
    // The colour wash is split in two: most of it lies on the scenery behind the cast, and only
    // a little over everything, so the people stay readable at night.
    this.washBack = this.add.rectangle(0, TOP, W, BOTTOM - TOP, 0x000000, 0).setOrigin(0);
    this.wash = this.add.rectangle(0, TOP, W, BOTTOM - TOP, 0x000000, 0).setOrigin(0);
    this.view = this.add.container(0, 0, [this.stage, this.washBack, this.cast, this.fx, this.front, this.wash]);   // what the camera looks at
    this.over = this.add.container(0, 0).setDepth(150);   // title cards and close-ups
    this.cam = { x: W / 2, y: CY, z: 1 };
    this.shakeAmt = 0;
    this.drift = 0;

    // Letterbox bars slide shut.
    const barT = this.add.rectangle(0, -TOP, W, TOP, 0x000000).setOrigin(0).setDepth(200);
    const barB = this.add.rectangle(0, H, W, H - BOTTOM, 0x000000).setOrigin(0).setDepth(200);
    this.barT = barT; this.barB = barB;

    this.dialog = new DialogBox(this, { y: 198, h: 70 });
    // Animated shots fill the screen: a thin wooden frame and a small caption.
    this.caption = new DialogBox(this, { y: 222, h: 44 });
    this.caption.root.list[0].setFillStyle(0x0a0614, 0.8).setStrokeStyle(1, 0xc8922c);
    this.frame = this.add.graphics().setDepth(205).setVisible(false);
    this.frame.lineStyle(4, 0x6a3c20).strokeRect(2, 2, W - 4, H - 4).lineStyle(1, 0xd8a058).strokeRect(4.5, 4.5, W - 9, H - 9);
    this.anim = null;
    button(this, W - 62, 2, 58, 14, 'Skip >>', () => this.finish(), { fill: 0x000000, stroke: 0x6d6796, color: '#9c96c8', sound: null }).setDepth(310);
    this.input.keyboard.on('keydown-ESC', () => this.finish());
    const tap = () => { if (this.onTap) this.onTap(); };
    this.input.on('pointerdown', tap);
    this.input.keyboard.on('keydown-SPACE', tap);
    this.input.keyboard.on('keydown-ENTER', tap);
    music.play(this.track);
    this.nextShot();
    this.tweens.add({ targets: barT, y: 0, duration: 500, ease: 'Quad.easeOut' });
    this.tweens.add({ targets: barB, y: BOTTOM, duration: 500, ease: 'Quad.easeOut' });
  }

  // ---------- one shot ----------

  nextShot() {
    if (this.finished) return;
    this.idx++;
    if (this.idx >= this.shots.length) { this.finish(); return; }
    const shot = this.shots[this.idx];

    this.tweens.killAll();
    this.time.removeAllEvents();
    [this.stage, this.cast, this.fx, this.front, this.over].forEach(c => c.removeAll(true));
    if (this.idx > 0) { this.barT.y = 0; this.barB.y = BOTTOM; }
    if (this.wipe) { this.wipe.destroy(); this.wipe = null; }
    this.onTap = null;
    this.shakeAmt = 0;
    this.act = {};
    this.order = [];
    this.props = {};
    this.stage.setScale(1).setPosition(0, 0);
    this.lineNo = 0; this.lineWho = '';
    rift.begin();
    if (this.anim) { this.anim.stage.destroy(); this.anim = null; }

    const painter = shot.anim && animShot(shot.anim);
    this.barT.setVisible(!painter); this.barB.setVisible(!painter); this.frame.setVisible(!!painter);
    this.talker = painter ? this.caption : this.dialog;
    if (painter) {
      const stage = stageFor(this, this.stage);
      this.anim = { stage, shot: painter(stage), since: null };
      this.animate();
    } else {
      paintBackdrop(this, this.stage, shot.bg);
      paintAtmosphere(this, this.stage, this.front, shot.bg, this.idx);
    }
    // An animated shot paints everything itself: the flat shot's weather, tint, props and actors stay out.
    if (shot.weather && !painter) weather(this, this.front, shot.weather);
    this.bg = shot.bg;
    const g = this.grade(painter ? null : shot.time);
    this.washBack.setFillStyle(g[0], g[1]);
    this.wash.setFillStyle(g[0], g[2]);
    // In low light the cast gets a thin rim of moonlight or firelight so it never sinks into the dark.
    const dim = NIGHT_BG.includes(shot.bg) || ['night', 'dark', 'smoke', 'blood'].includes(shot.time);
    this.rimCol = dim ? (shot.time === 'smoke' || shot.time === 'blood' ? 0xffd9a8 : 0xbcd0ff) : null;

    ((!painter && shot.props) || []).forEach((p, i) => {
      const c = makeProp(this, p);
      (p.front ? this.front : this.cast).add(c);
      this.props[p.id || p.kind + i] = c;
    });
    this.addActors(painter ? {} : shot);

    // The near layer slides against the far one; the camera eases from one framing to another.
    this.drift = this.idx % 2 ? -7 : 7;
    this.tweens.add({ targets: this, drift: -this.drift, duration: 9000, ease: 'Sine.easeInOut', yoyo: true, repeat: -1 });
    const cam = painter ? { from: [W / 2, CY, 1] } : shot.cam || {};
    const from = cam.from || [W / 2, CY, 1], to = cam.to || (cam.from ? cam.from : [W / 2, CY, 1.05]);
    this.cam = { x: from[0], y: from[1], z: from[2] ?? 1 };
    this.tweens.add({ targets: this.cam, x: to[0], y: to[1], z: to[2] ?? 1, duration: cam.dur ?? 9000, ease: cam.ease || 'Sine.easeInOut' });
    this.applyCam();

    const cut = shot.cut || (shot.fx === 'flash' ? 'flash' : 'fade');
    if (cut === 'fade') this.cameras.main.fadeIn(350, 0, 0, 0);
    if (cut === 'flash') this.cameras.main.flash(500, 220, 200, 255);
    if (cut === 'wipe') {
      // a painted shot has no black bars, so its wipe covers the whole screen
      this.wipe = this.add.rectangle(0, painter ? 0 : TOP, W, painter ? H : BOTTOM - TOP, 0x000000).setOrigin(0).setDepth(160);
      this.tweens.add({ targets: this.wipe, x: W, duration: 420, ease: 'Quad.easeInOut' });
    }
    if (shot.fx === 'shake') this.shake(5, 900);

    const lines = shot.lines || (shot.text ? [{ speaker: shot.speaker, text: shot.text, talks: shot.talks, cutin: shot.cutin }] : []);
    const begin = () => {
      this.runBeats(shot.beats);
      if (lines.length) { this.sayLine(lines, 0); return; }
      const go = () => { this.onTap = null; this.nextShot(); };
      this.time.delayedCall(shot.hold ?? 2600, go);
      this.time.delayedCall(400, () => { this.onTap = go; });
    };
    if (shot.title) this.card(shot.title, shot.sub, begin);
    else begin();
  }

  // [colour, strength on the scenery, strength over everything] for a time of day.
  grade(time) {
    const g = GRADES[time];
    if (!g) return [0x000000, 0, 0];
    const k = NIGHT_BG.includes(this.bg) && (time === 'night' || time === 'dark') ? 0.35 : 1;   // already a dark picture
    return [g[0], g[1] * 0.78 * k, g[1] * 0.3 * k];
  }

  addActors(shot) {
    const list = [];
    (shot.actors || []).forEach(a => {
      if (!this.textures.exists(a.sprite)) return;
      const n = a.row || 1;
      for (let k = 0; k < n; k++) {
        const id = (a.id || a.sprite) + (a.row ? k : '');
        const x = a.x + k * (a.gap ?? 24);
        const y = (a.y ?? GROUND_Y) - (a.back ? 9 + (k % 2) * 3 : 0);
        list.push({ ...a, id, x, y, toX: a.toX != null ? a.toX + k * (a.gap ?? 24) : null, sc: a.scale ?? (a.back ? 2 : 3), k });
      }
    });
    list.sort((p, q) => p.y - q.y);
    list.forEach((a, i) => {
      const img = this.add.image(a.x, a.y, a.sprite).setOrigin(0.5, 1).setScale(a.sc).setFlipX(!!a.flip);
      const sh = this.add.ellipse(a.x, a.y - 1, img.displayWidth * 0.78, 2 * a.sc + 1, 0x180c30, 0.34);
      const rimCol = this.rimCol ?? (a.dark ? 0xffe2b8 : null);
      const rim = rimCol == null ? null : this.add.image(a.x - 1, a.y - 1, a.sprite).setOrigin(0.5, 1).setScale(a.sc).setFlipX(!!a.flip).setTintFill(rimCol).setAlpha(0);
      this.cast.add(rim ? [sh, rim, img] : [sh, img]);
      const rec = { img, sh, rim, key: a.sprite, y: a.y, tint: a.back ? 0xc2bcd8 : 0xffffff, i };
      // "dark" is a figure in shadow, not a black cut-out: dimmed, but its colours still show.
      if (a.dark) { rec.tint = 0x8f88b8; img.setTint(rec.tint); } else if (a.back) img.setTint(rec.tint);
      // Keep an id that another actor already uses reachable by number, as the simple shots expect.
      this.act[this.act[a.id] ? a.id + '#' + i : a.id] = rec;
      this.order.push(rec);
      if (a.hidden) { img.setVisible(false); sh.setVisible(false); return; }
      if (a.from) {
        const tx = a.x;
        img.x = a.from === 'left' ? -40 - a.k * 22 : W + 40 + a.k * 22; sh.x = img.x;
        this.walk(rec, tx, a.y, 1500 + a.k * 120, { flip: a.flip });
      } else if (a.toX != null || a.toY != null) {
        this.walk(rec, a.toX ?? a.x, a.toY ?? a.y, 1600, { flip: a.flip });
      } else {
        img.setAlpha(0).setY(a.y + 5); sh.setAlpha(0);
        this.tweens.add({ targets: sh, alpha: 0.34, duration: 300, delay: i * 60 });
        this.tweens.add({ targets: img, alpha: 1, y: a.y, duration: 300, delay: i * 60, ease: 'Quad.easeOut', onComplete: () => this.breathe(rec) });
      }
    });
    // Simple shots name their speaker by position in the list they wrote.
    this.written = (shot.actors || []).map(a => this.act[(a.id || a.sprite) + (a.row ? 0 : '')]).filter(Boolean);
  }

  // ---------- acting ----------

  who(w) {
    if (w == null) return [];
    if (Array.isArray(w)) return w.flatMap(x => this.who(x));
    if (typeof w === 'number') return this.order[w] ? [this.order[w]] : [];
    if (w.endsWith('*')) { const p = w.slice(0, -1); return Object.keys(this.act).filter(k => k.startsWith(p)).map(k => this.act[k]); }
    return this.act[w] ? [this.act[w]] : [];
  }

  breathe(a) {
    if (a.down) return;
    this.tweens.add({ targets: a.img, y: a.y - 1, duration: 1000 + a.i * 130, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
  }

  still(a) {
    this.tweens.killTweensOf(a.img);
    if (a.steps) { a.steps.remove(); a.steps = null; }
    a.img.setTexture(a.key).setAlpha(1);
    a.sh.setAlpha(0.34);
  }

  walk(a, x, y, dur, o = {}) {
    this.still(a);
    a.img.y = a.y;
    if (!o.keep) a.img.setFlipX(o.flip != null && Math.abs(x - a.img.x) < 4 ? !!o.flip : x < a.img.x);
    const legs = this.textures.exists(a.key + '_w');
    a.steps = this.time.addEvent({ delay: o.fast ? 90 : 170, loop: true, callback: () => {
      if (legs) a.img.setTexture(a.img.texture.key === a.key ? a.key + '_w' : a.key);
      if (o.fast) puff(this, this.cast, a.img.x, a.img.y - 2, { n: 1, color: 0xd8c8a0, alpha: 0.6, dur: 420 });
    } });
    a.y = y ?? a.y;
    this.tweens.add({
      targets: a.img, x, y: a.y, duration: dur, ease: o.fast ? 'Quad.easeIn' : 'Sine.easeOut',
      onUpdate: () => a.sh.setPosition(a.img.x, a.img.y - 1),
      onComplete: () => {
        if (a.steps) { a.steps.remove(); a.steps = null; }
        a.img.setTexture(a.key);
        if (o.flip != null) a.img.setFlipX(!!o.flip);
        if (o.gone) { a.img.setVisible(false); a.sh.setVisible(false); } else this.breathe(a);
      }
    });
  }

  hop(a) {
    if (a.down || a.steps) return;
    this.tweens.killTweensOf(a.img);
    a.img.y = a.y;
    this.tweens.add({ targets: a.img, y: a.y - 8, duration: 130, yoyo: true, repeat: 1, ease: 'Quad.easeOut', onComplete: () => this.breathe(a) });
  }

  shake(amt = 4, dur = 500) {
    this.tweens.add({ targets: this, shakeAmt: { from: amt, to: 0 }, duration: dur, ease: 'Quad.easeOut' });
  }

  runBeats(beats, base = 0) {
    let t = base;
    (beats || []).forEach(b => {
      t = b.at != null ? base + b.at : t;
      if (t <= 0) this.beat(b); else this.time.delayedCall(t, () => this.beat(b));
    });
  }

  beat(b) {
    if (this.finished) return;
    // Over a painted shot only the beats that touch the whole screen run. The rest act on actors and props.
    if (this.anim && !['shake', 'flash', 'sfx'].includes(b.do)) return;   // (its tear is heard when it is painted: core/riftwatch.js)
    const A = this.who(b.who);
    const at = v => (typeof v === 'string' ? (this.act[v] ? [this.act[v].img.x, this.act[v].img.y - 30] : this.props[v] ? [this.props[v].x + (this.props[v].scaleX < 0 ? -18 : 18), this.props[v].y - 12] : [W / 2, CY]) : v);
    switch (b.do) {
      case 'move': A.forEach((a, k) => this.walk(a, b.x + k * (b.gap ?? 24), b.y, (b.dur ?? 1300) + k * 60, { keep: b.keep, flip: b.flip })); break;
      case 'run': A.forEach((a, k) => this.walk(a, b.x + k * (b.gap ?? 24), b.y, (b.dur ?? 700) + k * 70, { keep: b.keep, flip: b.flip, fast: true })); break;
      case 'exit': A.forEach((a, k) => this.walk(a, b.side === 'left' ? -50 : W + 50, undefined, (b.dur ?? 1100) + k * 90, { fast: b.fast !== false, gone: true })); break;
      case 'face': A.forEach(a => a.img.setFlipX(!!b.flip)); break;
      case 'hop': A.forEach((a, k) => this.time.delayedCall(k * 60, () => this.hop(a))); break;
      case 'emote': A.forEach(a => emote(this, this.fx, a.img.x, a.img.y - a.img.displayHeight - 6, b.mark)); break;
      case 'show': A.forEach(a => { a.img.setVisible(true).setAlpha(0); a.sh.setVisible(true); this.tweens.add({ targets: a.img, alpha: 1, duration: 300, onComplete: () => this.breathe(a) }); }); if (this.props[b.prop]) this.props[b.prop].setVisible(true); break;
      case 'hide': A.forEach(a => { a.img.setVisible(false); a.sh.setVisible(false); }); if (this.props[b.prop]) this.props[b.prop].setVisible(false); break;
      case 'fall': A.forEach((a, k) => this.time.delayedCall(k * 90, () => {
        this.still(a); a.down = true;
        this.tweens.add({ targets: a.img, angle: a.img.flipX ? -90 : 90, y: a.y - 2, duration: 260, ease: 'Quad.easeIn', onComplete: () => { a.img.setTint(0x8a8296); puff(this, this.cast, a.img.x, a.y - 2, { n: 2, color: 0xd8c8a0, dur: 500 }); } });
        this.tweens.add({ targets: a.sh, alpha: 0, duration: 260 });
      })); break;
      case 'fire': {
        const from = at(b.from), to = at(b.to);
        cannonShot(this, this.fx, from, to, { arc: b.arc, dur: b.dur, onHit: () => { boom(this, this.fx, to[0], to[1], b.size ?? 1); this.shake(b.shake ?? 5, 500); } });
        this.shake(2, 200);
        break;
      }
      case 'volley': A.forEach((a, k) => this.time.delayedCall(k * 70, () => crack(this, this.fx, a.img.x + (a.img.flipX ? -12 : 12), a.img.y - a.img.displayHeight * 0.45, a.img.flipX ? -1 : 1))); break;
      case 'boom': boom(this, this.fx, b.x, b.y ?? GROUND_Y - 10, b.size ?? 1); this.shake(b.shake ?? 5, 500); break;
      case 'smoke': puff(this, this.fx, b.x, b.y ?? GROUND_Y - 10, { n: b.n ?? 4, color: b.color ?? 0x5a5560, dur: 1400 }); break;
      case 'sparkle': sparkle(this, this.fx, b.x, b.y ?? CY); sfx.play('pickup'); break;
      case 'crumble': {
        const p = this.props[b.prop];
        if (!p || !p.blocks) break;
        sfx.play('boom'); this.shake(6, 700);
        p.blocks.forEach((blk, k) => {
          const d = Math.abs(blk.x) < (b.width ?? 30) ? 0 : 1;      // the middle gives way first
          if (d && !b.all) return;
          this.tweens.add({ targets: blk, y: 4 + (k % 5) * 2, x: blk.x + ((k * 37) % 50) - 25, angle: ((k * 53) % 180) - 90, duration: 520 + (k % 7) * 60, delay: Math.max(0, (-blk.y) * -2 + 180) + (k % 5) * 30, ease: 'Quad.easeIn' });
        });
        puff(this, this.fx, p.x, p.y - 20, { n: 6, color: 0xb8a98c, dur: 1500 });
        break;
      }
      case 'rise': {
        const p = this.props[b.prop];
        if (!p) break;
        const y = p.y, sy = p.scaleY;
        p.setVisible(true).setScale(p.scaleX, 0.02);
        this.tweens.add({ targets: p, scaleY: sy, duration: b.dur ?? 1400, ease: 'Back.easeOut' });
        this.shake(2, b.dur ?? 1400);
        puff(this, this.fx, p.x - 20, y - 2, { n: 3, color: 0xd8c8a0, dur: 1200 }); puff(this, this.fx, p.x + 20, y - 2, { n: 3, color: 0xd8c8a0, dur: 1200 });
        sfx.play('rumble');
        break;
      }
      case 'rift': {
        const p = this.props[b.prop];
        if (!p) break;
        if (b.close) {
          sealRift(this, this.fx, p.x, p.y, { rift: p, size: 1.2, shake: (a, ms) => this.shake(a * 2, ms) });
        } else {
          sfx.play('rift');
          p.setAlpha(1);
          this.tweens.add({ targets: p, scaleX: 1, duration: 520, ease: 'Back.easeOut', onComplete: () => this.tweens.add({ targets: p, scaleX: 1.14, scaleY: 1.05, duration: 700, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' }) });
          this.cameras.main.flash(300, 200, 170, 255);
          this.shake(6, 700);
        }
        break;
      }
      case 'slide': { const p = this.props[b.prop]; if (p) this.tweens.add({ targets: p, x: b.x, duration: b.dur ?? 3000, ease: 'Sine.easeOut' }); break; }
      case 'cam': this.tweens.killTweensOf(this.cam); this.tweens.add({ targets: this.cam, x: b.to[0], y: b.to[1], z: b.to[2] ?? this.cam.z, duration: b.dur ?? 900, ease: b.ease || 'Cubic.easeOut' }); break;
      case 'shake': this.shake(b.amt, b.dur); break;
      case 'flash': { const c = Phaser.Display.Color.IntegerToColor(b.color ?? 0xffffff); this.cameras.main.flash(b.dur ?? 260, c.red, c.green, c.blue); break; }
      case 'grade': {
        const g = this.grade(b.time);
        this.washBack.setFillStyle(g[0], this.washBack.fillAlpha); this.wash.setFillStyle(g[0], this.wash.fillAlpha);
        this.tweens.add({ targets: this.washBack, fillAlpha: g[1], duration: b.dur ?? 1500 });
        this.tweens.add({ targets: this.wash, fillAlpha: g[2], duration: b.dur ?? 1500 });
        break;
      }
      case 'sfx': sfx.play(b.name); break;
    }
  }

  // ---------- words ----------

  sayLine(lines, k) {
    if (this.finished) return;
    this.over.removeAll(true);
    if (k >= lines.length) { this.nextShot(); return; }
    const line = lines[k];
    this.lineNo = k; this.lineWho = line.speaker || '';
    const sp = line.who != null ? this.who(line.who)[0] : line.speaker ? this.written[line.talks ?? 0] : null;
    this.order.forEach(a => {
      if (a.down) return;
      if (line.speaker && a !== sp) a.img.setTint(a.tint === 0xffffff ? DIM : 0x8a84a4); else if (a.tint === 0xffffff) a.img.clearTint(); else a.img.setTint(a.tint);
    });
    if (sp) this.hop(sp);
    if (line.cutin && sp) this.cutIn(sp, line);
    this.runBeats(line.do);
    sfx.play('talk');
    this.talker.say([{ name: line.speaker, text: line.text }], () => this.sayLine(lines, k + 1));
  }

  // A band across the screen with the speaker's face in close-up.
  cutIn(a, line) {
    const y0 = 58, y1 = 136, right = a.img.x > W / 2;
    const c = this.add.container(right ? W : -W, 0);
    const col = line.band ?? 0x241a4a;
    const g = this.add.graphics();
    g.fillStyle(0x000000, 0.35).fillRect(0, y0 - 6, W, y1 - y0 + 12);
    g.fillStyle(0xffffff, 1).fillRect(0, y0 - 2, W, 2).fillRect(0, y1, W, 2);
    g.fillStyle(col, 1).fillRect(0, y0, W, y1 - y0);
    c.add(g);
    speedLines(this, c, y0, y1, 0xc9b8ff);
    const key = line.face || a.key;
    const S = 6, rows = 20;
    const face = this.add.image(right ? W - 86 : 86, y1 - rows * S + 2, key).setOrigin(0.5, 0).setScale(S).setFlipX(!right);
    face.setCrop(0, 0, face.width, rows);
    c.add(face);
    if (line.speaker) c.add(txt(this, right ? 28 : W - 28, y1 - 22, line.speaker.toUpperCase(), { title: true, size: 12, color: '#ffd75e', ox: right ? 0 : 1 }));
    this.over.add(c);
    sfx.play('whoosh');
    this.tweens.add({ targets: c, x: 0, duration: 190, ease: 'Cubic.easeOut' });
    this.tweens.add({ targets: face, x: face.x + (right ? -6 : 6), duration: 5000 });
  }

  // "1453 / Constantinople": big date, a rule that draws itself, a place. It sits in the top
  // third of the picture on a soft dark band, clear of the cast standing below.
  card(title, sub, then) {
    const c = this.add.container(0, 0), y = TOP + 21;
    const band = this.add.graphics();
    band.fillStyle(0x0a0616, 0.68).fillRect(0, TOP, W, 62);
    for (let k = 0; k < 6; k++) band.fillStyle(0x0a0616, 0.68 * (1 - (k + 1) / 7)).fillRect(0, TOP + 62 + k * 3, W, 3);
    const big = txt(this, W / 2, y, title, { title: true, size: 24, color: '#ffd75e', ox: 0.5, oy: 0.5 });
    const shade = txt(this, W / 2 + 2, y + 2, title, { title: true, size: 24, color: '#5a2a8a', ox: 0.5, oy: 0.5 });
    const fit = Math.min(1, (W - 28) / Math.max(1, big.width));      // a long title shrinks to fit
    const rule = this.add.rectangle(W / 2, y + 18, 2, 2, 0xffffff).setScale(0, 1);
    const small = txt(this, W / 2, y + 32, sub || '', { ox: 0.5, oy: 0.5, color: '#f3ecdc', size: 16 });
    c.add([band, shade, big, rule, small]);
    this.over.add(c);
    band.setAlpha(0);
    this.tweens.add({ targets: band, alpha: 1, duration: 220 });
    [big, shade].forEach(t => { t.setScale(1.5 * fit).setAlpha(0); this.tweens.add({ targets: t, scale: fit, alpha: 1, duration: 260, ease: 'Back.easeOut' }); });
    small.setAlpha(0);
    this.tweens.add({ targets: rule, scaleX: (Math.max(big.width * fit, small.width) + 24) / 2, duration: 420, delay: 200, ease: 'Cubic.easeOut' });
    this.tweens.add({ targets: small, alpha: 1, y: y + 30, duration: 300, delay: 420 });
    if (this.idx > 0) sfx.play('drum');   // on the first shot the sound that brought us here is still playing
    let done = false;
    const go = () => {
      if (done || this.finished) return;
      done = true; this.onTap = null;
      this.tweens.add({ targets: c, alpha: 0, duration: 260, onComplete: () => { c.destroy(); then(); } });
    };
    this.time.delayedCall(1900, go);
    this.time.delayedCall(350, () => { if (!done) this.onTap = go; });
  }

  // ---------- camera ----------

  applyCam() {
    const c = this.cam, z = Math.max(1, c.z);
    const vx = clamp(W / 2 - c.x * z, W - W * z, 0), vy = clamp(CY - c.y * z, BOTTOM - BOTTOM * z, TOP - TOP * z);
    const cx = (W / 2 - vx) / z;
    const s = this.shakeAmt > 0.2 ? this.shakeAmt : 0;
    this.view.setScale(z).setPosition(Math.round(vx + (Math.random() * 2 - 1) * s), Math.round(vy + (Math.random() * 2 - 1) * s * 0.7));
    this.front.x = this.drift - (cx - W / 2) * 0.3;
  }

  finish() {
    if (this.finished) return;
    this.finished = true;
    this.onTap = null;
    this.dialog.close();
    this.caption.close();
    sfx.play(this.next.key === 'Battle' ? 'boss' : 'arrive');
    this.cameras.main.fadeOut(300, 0, 0, 0);
    this.cameras.main.once('camerafadeoutcomplete', () => this.scene.start(this.next.key, this.next.data));
  }

  // Move the animated shot on: its painted layers first, then its people.
  animate() {
    const a = this.anim;
    if (!a) return;
    const t = a.since == null ? 0 : this.time.now - a.since;
    rift.time(t);
    a.stage.beat(t);
    a.shot.tick(t, { talking: this.caption.active && this.caption.shown < (this.caption.full || '').length, line: this.lineNo, speaker: this.lineWho });
  }

  update(time, delta) {
    this.dialog.update(delta);
    this.caption.update(delta);
    // The clock is stale while a scene is being created, so a shot counts from its first frame.
    if (this.anim && this.anim.since == null) this.anim.since = this.time.now;
    // A long freeze (big pictures loading) must not skip the start of a shot.
    const now = this.time.now;
    if (this.anim && this.lastNow && now - this.lastNow > 600) this.anim.since = Math.min(now, this.anim.since + now - this.lastNow);
    this.lastNow = now;
    this.animate();
    this.applyCam();
    // rim lights follow their actors through walks, hops, falls and fades
    for (const a of this.order || []) {
      const r = a.rim, m = a.img;
      if (!r || !r.active || !m.active) continue;
      if (r.texture.key !== m.texture.key) r.setTexture(m.texture.key);
      r.setPosition(m.x - 1, m.y - 1).setFlipX(m.flipX).setAngle(m.angle).setVisible(m.visible).setAlpha(m.alpha * (a.down ? 0.3 : 0.85));
    }
  }
}

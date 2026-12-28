// Home screen -> class select, then core/launch.js starts the chapter.
// "Explore Rift Island" picks a class and goes to the hub instead, where the
// portals lead to the chapters.
//
// The home screen is "the Timestream": every chapter is a floating island with
// a portal, strung along a river of time that runs from the oldest chapter on
// the left to the newest on the right, with history's skyline behind it. A
// little boat carries you from island to island. It is built from
// data/chapters/index.json, so a new chapter shows up by itself: its place
// comes from "Chapter N" in its title (or an optional "number"), and an entry
// with no number goes at the end as a bonus rift. Optional extras per entry:
// "years" (shown on the card) and "color" (its portal, like "#ff8a8a").
//
// Controls: left/right (or A/D, the mouse wheel, dragging the river, or the
// arrow buttons) to travel, Enter or a click on the chosen portal to play,
// typing a number to jump straight to that chapter, and the bar at the bottom
// to jump anywhere.

import { W, H, CLASSES, CLASS_ORDER } from '../config.js';
import { fitCamera } from '../core/pixel.js';
import { txt, button, chapterHeading, titleParts } from '../core/ui.js';
import { sfx } from '../core/sfx.js';
import { music } from '../core/music.js';
import { startChapter, HAS_ARENA } from '../core/launch.js';
import { FRONT } from '../front.js';
import { loadSave } from '../core/save.js';
import { paintMenu, skylineWidth, streamColor, STREAM_Y, STREAM_H } from '../core/menuart.js';
import { faceKey, toneSquares, myTone } from '../core/skin.js';

const SP = 110;            // space between islands
const PARALLAX = 0.35;     // how fast the skyline moves next to the river
const ISLE_Y = 100;        // where an island's grass sits
const LAST = 'timeRift.menu.chapter';
const CARD_TEXT_W = 240;   // room for the title on the chapter card, left of the Play button
const toInt = c => (Math.round(c[0]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[2]);
const brighten = c => c.map(v => v + (255 - v) * 0.25);

// The chapters in timeline order, with what the home screen shows for each.
export function chapterList(index) {
  const list = ((index && index.chapters) || []).map((meta, k) => {
    const m = /^\s*chapter\s+(\d+)\s*[:.\-]?\s*/i.exec(meta.title || '');
    const num = Number.isFinite(meta.number) ? meta.number : m ? +m[1] : null;
    const name = m ? meta.title.slice(m[0].length) || meta.title : meta.title || meta.id;
    return { meta, num, name, k };
  });
  list.sort((a, b) => (a.num ?? 1e9) - (b.num ?? 1e9) || a.k - b.k);
  const span = Math.max(1, list.length - 1);
  list.forEach((c, i) => {
    c.color = typeof c.meta.color === 'string' ? parseInt(c.meta.color.replace('#', ''), 16) : toInt(brighten(streamColor(i / span)));
  });
  return list;
}

export default class MenuScene extends Phaser.Scene {
  constructor() { super('Menu'); }

  // chapter: open with that chapter picked (a dive's results link here)
  init(data) {
    this.pickHero = !!(data && data.pickHero);
    this.openAt = (data && data.chapter) || null;
  }

  create() {
    fitCamera(this);
    this.busy = false;
    this.mode = null;
    if (this.story === undefined) this.story = true;
    music.play('story');

    this.chapters = chapterList(this.cache.json.get('chapterIndex'));
    const open = this.openAt && this.chapters.find(c => c.num === this.openAt);
    if (open) try { localStorage.setItem(LAST, open.meta.id); } catch (e) { /* no storage */ }
    this.worldW = W + Math.max(0, this.chapters.length - 1) * SP;
    if (this.registry.get('menuPaintedW') !== this.worldW) {
      paintMenu(this, this.worldW, PARALLAX);
      this.registry.set('menuPaintedW', this.worldW);
    }
    this.add.image(0, 0, 'menu_far').setOrigin(0).setDepth(-20);
    const clock = this.add.image(W / 2, 66, 'menu_clock').setDepth(-19);
    this.tweens.add({ targets: clock, angle: 360, duration: 240000, repeat: -1 });

    const title = txt(this, W / 2, 20, 'TIME RIFT', { title: true, size: 24, ox: 0.5, oy: 0.5, color: '#ffd75e' }).setDepth(5);
    const ghost = txt(this, W / 2 + 2, 22, 'TIME RIFT', { title: true, size: 24, ox: 0.5, oy: 0.5, color: '#7b3fe4' }).setDepth(4);
    this.tweens.add({ targets: [title, ghost], y: '+=2', duration: 1200, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
    txt(this, W / 2, 39, 'AP World History Boss Raid', { ox: 0.5, oy: 0.5, color: '#c9b8ff' }).setDepth(5);

    this.page = this.add.container(0, 0);
    this.status = txt(this, W / 2, H - 10, '', { ox: 0.5, oy: 0.5, color: '#ff8a8a' }).setDepth(30);

    this.input.keyboard.on('keydown', ev => this.onKey(ev));
    this.input.on('wheel', (p, over, dx, dy) => this.onWheel(dx, dy));
    this.input.on('pointerdown', p => this.onDown(p));
    this.input.on('pointermove', p => this.onMove(p));
    this.input.on('pointerup', p => this.onUp(p));

    if (this.pickHero) this.showClasses(null);
    else this.showChapters();
  }

  setPage(build) {
    this.page.removeAll(true);
    this.status.setText('');
    this.world = null; this.nodes = null; this.dots = null; this.drag = null;
    build();
  }

  // ------------------------------------------------------------ the Timestream
  showChapters() {
    this.mode = 'chapters';
    this.setPage(() => {
      const list = this.chapters;
      if (!list.length) {
        this.status.setText('No chapters found in data/chapters/index.json');
        return;
      }
      let last = null;
      try { last = localStorage.getItem(LAST); } catch (e) { /* no storage */ }
      const found = list.findIndex(c => c.meta.id === last);
      this.sel = found >= 0 ? found : 0;

      // far away: the skyline of history, which moves slower than the river
      this.skyline = this.add.image(0, STREAM_Y + 2, 'menu_skyline').setOrigin(0, 1);
      this.page.add(this.skyline);

      // the river, the islands and the boat all live in one long strip
      const world = this.world = this.add.container(-this.sel * SP, 0);
      this.page.add(world);
      world.add(this.add.image(0, STREAM_Y - STREAM_H / 2, 'menu_stream').setOrigin(0));
      this.dots = [];
      for (let i = 0; i < Math.round(this.worldW / 14); i++) {
        const d = this.add.rectangle(Math.random() * this.worldW, STREAM_Y - 6 + Math.random() * 12, Math.random() < 0.3 ? 2 : 1, 1, 0xffffff, 0.35 + Math.random() * 0.4);
        d.speed = 12 + Math.random() * 26;
        world.add(d); this.dots.push(d);
      }
      this.nodes = list.map((c, i) => this.makeIsland(c, i));
      this.nodes.forEach(n => world.add(n));
      this.skiff = this.add.image(W / 2 + this.sel * SP, STREAM_Y + 7, 'menu_skiff').setOrigin(0.5, 1);
      this.tweens.add({ targets: this.skiff, angle: { from: -3, to: 3 }, duration: 1300, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
      world.add(this.skiff);

      this.makeCard();
      this.makeRuler();
      this.page.add(txt(this, W / 2, 229, 'Arrows to travel   Enter to play   Type a number to jump', { ox: 0.5, oy: 0.5, size: 12, color: '#6d6796' }));
      const explore = button(this, 60, 252, 176, 15, 'EXPLORE RIFT ISLAND', () => this.showClasses(null), { stroke: 0xffd75e, color: '#ffd75e', fill: 0x2a1a4a, hover: 0x4a2d7a });
      this.tweens.add({ targets: explore.rect, alpha: 0.75, duration: 900, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
      this.page.add(explore);
      this.page.add(button(this, 244, 252, 176, 15, 'JOIN A ROOM WITH A CODE', () => this.scene.start('Lobby', { role: 'join' }), { stroke: 0x7df0ff, color: '#7df0ff' }));
      this.page.add(button(this, 6, 6, 84, 16, FRONT === 'arena' ? '< Main page' : 'Quiz games', () => this.scene.start('Front')));
      this.focus(true);
    });
  }

  makeIsland(c, i) {
    const n = this.add.container(W / 2 + i * SP, ISLE_Y);
    const halo = this.add.image(0, -22, 'menu_halo').setScale(1.3).setTint(c.color).setBlendMode(Phaser.BlendModes.ADD).setAlpha(0);
    const isle = this.add.image(0, 0, 'menu_isle' + (i % 4)).setOrigin(0.5, 12 / 44);
    const glow = this.add.image(0, 2, 'menu_glow').setOrigin(0.5, 1).setTint(c.color);
    const arch = this.add.image(0, 2, 'menu_arch').setOrigin(0.5, 1);
    const plate = this.add.rectangle(0, 13, 18, 11, 0x14102a).setStrokeStyle(1, c.color);
    const num = txt(this, 0, 13, c.num != null ? String(c.num) : '*', { title: true, size: 8, ox: 0.5, oy: 0.5, color: '#ffffff' });
    n.add([halo, isle, glow, arch, plate, num]);
    if (loadSave(c.meta.id)) {   // a saved story: a little flag next to the portal
      n.add(this.add.rectangle(19, -3, 1, 12, 0xd8c8a8).setOrigin(0.5, 1));
      n.add(this.add.rectangle(20, -15, 7, 5, 0x7ae582).setOrigin(0));
    }
    Object.assign(n, { halo, glow, chapter: c, idx: i });
    this.tweens.add({ targets: n, y: ISLE_Y - 3, duration: 1600 + (i % 3) * 300, yoyo: true, repeat: -1, ease: 'Sine.easeInOut', delay: (i * 370) % 1200 });
    this.tweens.add({ targets: glow, alpha: { from: 1, to: 0.7 }, duration: 700 + (i % 4) * 90, yoyo: true, repeat: -1 });
    return n;
  }

  makeCard() {
    const x = 64, y = 166, w = 352, h = 56;
    this.cardBox = this.add.rectangle(x, y, w, h, 0x120e24, 0.92).setOrigin(0).setStrokeStyle(1, 0xffffff);
    this.cardLabel = txt(this, x + 10, y + 9, '', { title: true, size: 8, oy: 0.5, color: '#ffd75e' });
    this.cardYears = txt(this, x + 250, y + 9, '', { ox: 1, oy: 0.5, size: 12, color: '#9c96c8' });
    this.cardTitle = txt(this, x + 10, y + 25, '', { oy: 0.5, color: '#ffffff' });
    this.cardSub = txt(this, x + 10, y + 42, '', { oy: 0.5, color: '#9c96c8' });
    this.cardSave = txt(this, x + w - 44, y + h - 7, '', { ox: 0.5, oy: 0.5, size: 12, color: '#7ae582' });
    this.playBtn = button(this, x + w - 82, y + 9, 76, 30, 'PLAY', () => this.play(), { title: true, size: 8, fill: 0x2a1a4a, hover: 0x4a2d7a });
    this.tweens.add({ targets: this.playBtn.rect, alpha: 0.8, duration: 700, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
    this.prevBtn = button(this, 30, y + 13, 26, 30, '<', () => this.go(this.sel - 1), { title: true, size: 8 });
    this.nextBtn = button(this, W - 56, y + 13, 26, 30, '>', () => this.go(this.sel + 1), { title: true, size: 8 });
    this.page.add([this.cardBox, this.cardLabel, this.cardYears, this.cardTitle, this.cardSub, this.cardSave, this.playBtn, this.prevBtn, this.nextBtn]);
  }

  // A bar of ticks, one per chapter: click anywhere on it to jump there.
  makeRuler() {
    const n = this.chapters.length, x0 = 40, x1 = W - 40, y = 240;
    const gap = n > 1 ? Math.min(40, (x1 - x0) / (n - 1)) : 0;
    const left = (x0 + x1) / 2 - gap * (n - 1) / 2;
    this.tickX = i => left + i * gap;
    const g = this.add.graphics();
    g.fillStyle(0x3a2d6a, 1).fillRect(Math.round(left) - 4, y, Math.round(gap * (n - 1)) + 8, 1);
    this.chapters.forEach((c, i) => {
      g.fillStyle(c.color, 1).fillRect(Math.round(this.tickX(i)), y - 2, 1, 5);
      const labelled = i === 0 || i === n - 1 || n <= 12 || (c.num != null && c.num % 5 === 0);
      if (labelled) this.page.add(txt(this, Math.round(this.tickX(i)), y + 7, c.num != null ? String(c.num) : '*', { ox: 0.5, oy: 0.5, size: 10, color: '#6d6796' }));
    });
    this.page.add(g);
    this.marker = this.add.rectangle(0, y, 5, 5, 0xffffff).setAngle(45);
    this.page.add(this.marker);
    const zone = this.add.rectangle(x0 - 8, y - 6, x1 - x0 + 16, 13, 0x000000, 0.001).setOrigin(0);
    zone.setInteractive({ useHandCursor: true }).on('pointerdown', p => {
      const i = gap ? Math.round((p.worldX - left) / gap) : 0;
      this.go(i);
    });
    this.page.add(zone);
  }

  // Show the chosen chapter: its card, its island lit up, the marker on the bar.
  focus(instant) {
    const c = this.chapters[this.sel];
    this.nodes.forEach((n, i) => {
      const on = i === this.sel;
      if (instant) { n.setScale(on ? 1 : 0.85); n.setAlpha(on ? 1 : 0.75); }
      else this.tweens.add({ targets: n, scale: on ? 1 : 0.85, alpha: on ? 1 : 0.75, duration: 220 });
      n.halo.setAlpha(on ? 1 : 0);
    });
    this.cardLabel.setText(c.num != null ? 'CHAPTER ' + c.num : 'BONUS RIFT');
    this.cardYears.setText(c.meta.years || c.meta.era || '');
    // A long title goes on two lines: the main title, then the rest of it where the
    // subtitle usually sits, so the card never runs under the Play button.
    if (fit(this.cardTitle, c.name, CARD_TEXT_W, 16, 13)) fit(this.cardSub, c.meta.subtitle || '', CARD_TEXT_W, 16);
    else {
      const p = titleParts(c.meta.title);
      const [a, b] = p.rest && p.name === c.name ? [p.main, p.rest] : halves(c.name);
      fit(this.cardTitle, a, CARD_TEXT_W, 16, 11);
      fit(this.cardSub, b, CARD_TEXT_W, 16, 10);
    }
    this.cardSave.setText(loadSave(c.meta.id) ? 'saved story' : '');
    this.cardBox.setStrokeStyle(1, c.color);
    this.playBtn.rect.setStrokeStyle(2, c.color);
    this.prevBtn.setAlpha(this.sel > 0 ? 1 : 0.3);
    this.nextBtn.setAlpha(this.sel < this.chapters.length - 1 ? 1 : 0.3);
    this.marker.setPosition(Math.round(this.tickX(this.sel)), 240).setFillStyle(c.color);
  }

  go(i) {
    if (this.mode !== 'chapters' || !this.world) return;
    i = Math.max(0, Math.min(this.chapters.length - 1, i));
    const from = -this.world.x / SP;
    if (i === this.sel && Math.abs(from - i) < 0.01) return;
    const dist = Math.abs(i - from);
    this.skiff.setFlipX(i < from);
    this.sel = i;
    try { localStorage.setItem(LAST, this.chapters[i].meta.id); } catch (e) { /* no storage */ }
    sfx.play('oar');
    const ms = 260 + Math.min(8, dist) * 70;
    this.tweens.add({ targets: this.world, x: -i * SP, duration: ms, ease: 'Cubic.easeOut' });
    this.tweens.add({ targets: this.skiff, x: W / 2 + i * SP, duration: ms, ease: 'Cubic.easeOut' });
    this.focus(false);
  }

  play() {
    if (this.mode !== 'chapters' || !this.world) return;
    const c = this.chapters[this.sel];
    sfx.play('begin');
    const rgb = [c.color >> 16, (c.color >> 8) & 255, c.color & 255];
    this.cameras.main.flash(250, rgb[0], rgb[1], rgb[2]);
    this.showClasses(c.meta);
  }

  onKey(ev) {
    const k = ev.key;
    if (this.mode === 'classes' && k === 'Escape') { this.showChapters(); return; }
    if (this.mode !== 'chapters' || !this.world) return;
    if (k === 'ArrowLeft' || k === 'a' || k === 'A') this.go(this.sel - 1);
    else if (k === 'ArrowRight' || k === 'd' || k === 'D') this.go(this.sel + 1);
    else if (k === 'Home') this.go(0);
    else if (k === 'End') this.go(this.chapters.length - 1);
    else if (k === 'Enter' || k === ' ') this.play();
    else if (/^[0-9]$/.test(k)) {
      // type "12" to jump to chapter 12
      const now = this.time.now;
      this.typed = (now - (this.typedAt || 0) < 900 ? this.typed || '' : '') + k;
      this.typedAt = now;
      const i = this.chapters.findIndex(c => c.num === +this.typed);
      if (i >= 0) this.go(i);
    }
  }

  onWheel(dx, dy) {
    if (this.mode !== 'chapters' || !this.world) return;
    const d = Math.abs(dx) > Math.abs(dy) ? dx : dy;
    if (!d || this.time.now - (this.wheelAt || 0) < 160) return;
    this.wheelAt = this.time.now;
    this.go(this.sel + Math.sign(d));
  }

  // Drag the river to slide through time; a tap on an island picks it.
  onDown(p) {
    if (this.mode !== 'chapters' || !this.world || p.worldY < 44 || p.worldY > 164) return;
    this.drag = { x: p.worldX, wx: this.world.x, moved: 0 };
  }
  onMove(p) {
    if (!this.drag || !p.isDown || !this.world) return;
    const dx = p.worldX - this.drag.x;
    this.drag.moved = Math.max(this.drag.moved, Math.abs(dx));
    if (this.drag.moved < 4) return;
    this.tweens.killTweensOf(this.world);
    this.tweens.killTweensOf(this.skiff);
    const min = -(this.chapters.length - 1) * SP;
    this.world.x = Math.max(min - 40, Math.min(40, this.drag.wx + dx));
    this.skiff.x = W / 2 - this.world.x;
  }
  onUp(p) {
    const d = this.drag;
    this.drag = null;
    if (!d || !this.world) return;
    if (d.moved >= 4) { this.go(Math.round(-this.world.x / SP)); this.snapBack(); return; }
    const lx = p.worldX - this.world.x;
    const i = Math.round((lx - W / 2) / SP);
    if (i < 0 || i >= this.chapters.length || Math.abs(lx - (W / 2 + i * SP)) > 32 || p.worldY < ISLE_Y - 52 || p.worldY > ISLE_Y + 34) return;
    if (i === this.sel) this.play(); else this.go(i);
  }
  // after a drag that ends on the same chapter, slide back into place
  snapBack() {
    this.tweens.add({ targets: this.world, x: -this.sel * SP, duration: 220, ease: 'Cubic.easeOut' });
    this.tweens.add({ targets: this.skiff, x: W / 2 + this.sel * SP, duration: 220, ease: 'Cubic.easeOut' });
  }

  update(time, delta) {
    if (this.mode !== 'chapters' || !this.world) return;
    const dt = delta / 1000;
    this.skyline.x = Math.round(this.world.x * PARALLAX) - 20;
    for (const d of this.dots) {
      d.x += d.speed * dt;
      if (d.x > this.worldW) d.x -= this.worldW;
    }
  }

  // meta = null: picking a hero for Rift Island.
  showClasses(meta) {
    this.mode = 'classes';
    this.setPage(() => {
      // one line, right above the class cards: the short chapter heading, shrunk if need be
      const head = txt(this, W / 2, 78, '', { ox: 0.5, oy: 0.5, color: '#9c96c8' });
      fit(head, (meta ? chapterHeading(meta.title) : 'RIFT ISLAND') + '  -  CHOOSE YOUR CLASS', W - 16, 16, 10);
      this.page.add(head);
      const cw = 108, gap = 8, x0 = (W - (cw * 4 + gap * 3)) / 2;
      const sprites = [];
      CLASS_ORDER.forEach((id, i) => {
        const c = CLASSES[id];
        const x = x0 + i * (cw + gap), y = 90;
        const card = this.add.rectangle(x, y, cw, 150, 0x14102a).setOrigin(0).setStrokeStyle(1, c.color);
        const sprite = this.add.image(x + cw / 2, y + 30, faceKey(this, id, myTone())).setScale(3);
        sprites.push([sprite, id]);
        const name = txt(this, x + cw / 2, y + 62, c.name.toUpperCase(), { ox: 0.5, oy: 0.5, color: c.css });
        const skill = txt(this, x + cw / 2, y + 75, c.skill, { ox: 0.5, oy: 0.5, color: '#ffffff' });
        const desc = txt(this, x + cw / 2, y + 84, c.desc, { ox: 0.5, wrap: cw - 10, align: 'center', color: '#9c96c8', spacing: -3 });
        card.setInteractive({ useHandCursor: true })
          .on('pointerover', () => { sfx.playAt('hover', 1); card.setFillStyle(0x2a2356); sprite.y = y + 28; })
          .on('pointerout', () => { card.setFillStyle(0x14102a); sprite.y = y + 30; })
          .on('pointerdown', () => {
            if (meta) this.begin(meta, id);   // startChapter makes the sound
            else { sfx.play('portal'); this.scene.start('Hub', { cls: id }); }
          });
        this.page.add([card, sprite, name, skill, desc]);
      });
      this.page.add(txt(this, 100, H - 13, 'SKIN', { ox: 1, oy: 0.5, color: '#9c96c8' }));
      this.page.add(toneSquares(this, 106, H - 13, 12, t => sprites.forEach(([s, id]) => s.setTexture(faceKey(this, id, t)))));
      this.page.add(button(this, 8, H - 22, 60, 18, '< Back', () => this.showChapters()));
      if (!meta) return;
      // Story mode plays the chapter's cutscene and overworld first (if it has them).
      const arena = HAS_ARENA.includes(meta.id);
      if (!arena) this.review = false;
      const label = () => 'Mode: ' + (this.story ? 'STORY + BOSS' : this.review ? 'REVIEW' : 'BOSS ONLY');
      const mode = button(this, W - 148, H - 22, 140, 18, label(), () => {
        if (this.story) this.story = false;
        else if (arena && !this.review) this.review = true;
        else { this.story = true; this.review = false; }
        mode.label.setText(label());
      });
      this.page.add(mode);
      this.page.add(button(this, 180, H - 22, 144, 18, 'Host a multiplayer room', () => this.scene.start('Lobby', { role: 'host', meta }), { stroke: 0x7df0ff, color: '#7df0ff' }));
    });
  }

  async begin(meta, cls) {
    if (this.busy) return;
    this.busy = true;
    this.status.setColor('#c9b8ff').setText('Opening the rift...');
    try {
      await startChapter(this, meta, cls, { story: this.story, review: !this.story && this.review });
    } catch (err) {
      this.busy = false;
      this.status.setColor('#ff8a8a').setText('Chapter error: ' + err.message);
    }
  }
}

// Set a text and shrink it until it fits the width, but not below min.
// Says whether it fits.
function fit(t, str, maxW, size, min = 9) {
  t.setText(str).setFontSize(size);
  while (t.width > maxW && size > min) t.setFontSize(--size);
  return t.width <= maxW;
}

// Split a long line into two halves at the space nearest the middle.
function halves(str) {
  const words = str.split(' ');
  let best = [str, ''], diff = Infinity;
  for (let i = 1; i < words.length; i++) {
    const a = words.slice(0, i).join(' '), b = words.slice(i).join(' ');
    if (Math.abs(a.length - b.length) < diff) { diff = Math.abs(a.length - b.length); best = [a, b]; }
  }
  return best;
}

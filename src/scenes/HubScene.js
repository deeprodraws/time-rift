// Rift Island and the unit islands.
//
// Rift Island is the hub: nine portals ring a teleport circle, one for each AP
// World unit. A unit with an island of its own takes you there, where each
// chapter has a portal along a winding path. The other units list their
// chapters. When a chapter ends you come back to the portal you left through.
//
// Each island is its own scene. Its pictures are painted when you arrive and
// thrown away when you leave, so only one island is in memory at a time.
//
// Started with { cls, from }: your class, and the portal you came back from.
// What is on each island is in core/islands.js, the painter in core/islandart.js.

import { W, H } from '../config.js';
import { fitCamera, snap } from '../core/pixel.js';
import { txt, button, fitHint, chapterHeading } from '../core/ui.js';
import { DialogBox } from '../core/dialog.js';
import { tilesFor, TILE } from '../core/tiles.js';
import { music } from '../core/music.js';
import { dirOf, heroFrame, sheetFor, DIR_SOUTH } from '../core/heroanim.js';
import { sfx } from '../core/sfx.js';
import { clamp, rand, pick } from '../core/util.js';
import { loadChapter } from '../data/chapters.js';
import { startChapter, HAS_ARENA } from '../core/launch.js';
import { SKY_PAD, portalBox, onIsland, paintIsland, freeIsland, makeHubCritters } from '../core/islandart.js';
import { ISLANDS, UNITS, UNIT_ISLANDS, chapNo, unitOf } from '../core/islands.js';
import { heroKey, myTone } from '../core/skin.js';
import { plaqueSprite } from '../core/plaques.js';
import { addFire } from '../arena/fire.js';
import { attachHub, openCodex, openAchievements } from '../progress/index.js';

const SPEED = 78;
const Z = 1.25;   // unless the island sets its own zoom

// vx, vy: drift in pixels a second. sway: side to side.
const WEATHER = {
  snow: { n: 60, w: 1, h: 1, vx: 3, vy: 14, sway: 6, alpha: 0.9, colors: [0xffffff, 0xd8e4ff] },
  petals: { n: 28, w: 2, h: 1, vx: -10, vy: 12, sway: 8, alpha: 0.95, colors: [0xffb7d0, 0xffd9e6] },
  leaves: { n: 24, w: 2, h: 2, vx: 12, vy: 15, sway: 8, alpha: 0.95, colors: [0xd9722e, 0xd8a020, 0x8a9a3a] },
  embers: { n: 34, w: 1, h: 1, vx: 2, vy: -14, sway: 4, alpha: 0.9, colors: [0xffb14a, 0xe8552e, 0xffe08a] },
  rain: { n: 70, w: 1, h: 4, vx: -28, vy: 150, sway: 0, alpha: 0.45, colors: [0x9fc4ff] },
  ash: { n: 46, w: 1, h: 1, vx: 6, vy: 9, sway: 5, alpha: 0.7, colors: [0xb0aeb8, 0x76727e] }
};
const shortTitle = m => (m.title || '').replace(/^(Unit \d+):.*$/, '$1 Boss').replace(/^Chapter \d+:\s*/, '').replace(/:.*$/, '');

class IslandScene extends Phaser.Scene {
  constructor(key) { super(key); }

  init(data) {
    this.data0 = data || {};
    this.cls = this.data0.cls || 'knight';
  }

  create() {
    fitCamera(this);
    this.overlay = null;
    this.leaving = false;
    this.closedAt = 0;
    this.frameNo = 0;

    const index = this.cache.json.get('chapterIndex');
    this.chapters = ((index && index.chapters) || []).slice().sort((a, b) => chapNo(a) - chapNo(b));
    const locked = UNITS.filter(u => !this.chapters.some(m => unitOf(m) === u.n)).map(u => u.n);
    this.def = ISLANDS[this.scene.key](locked);
    const T = this.def.tex;
    this.Z = this.def.zoom || Z;
    this.VW = W / this.Z; this.VH = H / this.Z;
    this.isHub = !this.def.unit;

    this.tiles = tilesFor(false);
    this.heroKey = heroKey(this, this.cls, myTone());
    makeHubCritters(this);
    const art = paintIsland(this, this.def);
    this.events.once('shutdown', () => freeIsland(this, this.def));
    this.mapW = art.width; this.mapH = art.height;
    this.blocks = art.blocks;
    // On the unit islands each arch is solid above its mouth. Round the hub's
    // circle you can walk into a gate from either side.
    if (!this.isHub) this.blocks = this.blocks.concat(Object.values(this.def.portals).filter(p => !p.circle).map(p => { const b = portalBox(p); return [p.x - 1, p.y, b.w + 2, b.h - 20]; }));

    this.cameras.main.setBackgroundColor('#0d0a1e');

    // The sky, in two layers that scroll slower than the island (the far one
    // slowest), and fog drifting under the cliff. This is what makes the
    // island feel like it floats.
    this.skyFar = this.add.image(0, 0, T + '_sky_far').setOrigin(0).setScale(this.Z);
    this.skyMid = this.add.image(0, 0, T + '_sky_mid').setOrigin(0).setScale(this.Z);
    this.fogs = this.add.container(0, 0).setScale(this.Z);
    for (let i = 0; i < 6; i++) {
      const f = this.add.image(rand(-60, this.mapW), rand(this.mapH - 90, this.mapH - 10), T + '_fog').setScale(rand(1, 2.2), 1).setAlpha(rand(0.6, 1));
      f.vx = rand(3, 8) * (i % 2 ? 1 : -1);
      this.fogs.add(f);
    }

    // The map: ground, shadows, then everything that stands up, sorted by feet.
    this.layer = this.add.container(0, 0).setScale(this.Z);
    this.ground = this.add.image(0, 0, T).setOrigin(0);
    this.shadows = this.add.container(0, 0);
    this.layer.add([this.ground, this.shadows]);
    this.portals = [];
    art.sprites.forEach(s => {
      const img = this.add.image(s.x, s.y, s.key).setOrigin(0.5, 1);
      this.layer.add(img);
      if (s.portal) {
        const p = this.def.portals[s.portal], b = portalBox(p);
        const meta = p.chapter ? this.chapters.find(m => m.id === p.chapter) : null;
        this.portals.push({ id: s.portal, img, cx: b.cx, base: b.base, mid: b.base - b.h / 2, p, armed: true, meta });
      }
    });
    for (const [id, p] of Object.entries(this.def.portals)) if (p.circle) {
      const b = portalBox(p);
      this.portals.push({ id, img: null, cx: b.cx, base: b.base, mid: b.base - 6, p, armed: true, meta: null });
    }
    this.top = this.add.container(0, 0).setDepth(50).setScale(this.Z);
    this.top.add(this.add.image(0, 0, T + '_top').setOrigin(0));

    // Night: darken everything, then add the light of lamps and portals back.
    this.night = this.add.container(0, 0).setDepth(55).setScale(this.Z);
    this.night.add(this.add.image(0, 0, T + '_light').setOrigin(0).setBlendMode(Phaser.BlendModes.MULTIPLY));
    this.glows = [];
    const glow = (x, y, tint, sc, a) => {
      const g = this.add.image(x, y, 'glow').setBlendMode(Phaser.BlendModes.ADD).setTint(tint).setScale(sc).setAlpha(a);
      this.night.add(g);
      this.glows.push({ g, a, sc, ph: rand(0, 6.28) });
    };
    this.portals.forEach(pt => { if (pt.p.glow) glow(pt.cx, pt.mid, pt.p.tint, 1.2, 0.5); });
    (this.def.glows || []).forEach(g => glow(...g));
    this.night.add(this.add.image(0, 0, T + '_bloom').setOrigin(0).setBlendMode(Phaser.BlendModes.ADD));

    // Sparkles drifting over the island, and motes rising out of each portal.
    this.fx = this.add.container(0, 0).setDepth(60).setScale(this.Z);
    this.sparks = [];
    for (let i = 0; i < 26; i++) {
      const s = { img: this.add.rectangle(0, 0, 1, 1, pick([0xc98aff, 0x9fc4ff, 0xffffff, 0xffd75e])), ph: rand(0, 6.28) };
      this.respark(s, true);
      this.fx.add(s.img);
      this.sparks.push(s);
    }
    this.motes = [];
    this.portals.filter(pt => pt.p.glow).forEach(pt => {
      for (let i = 0; i < (pt.p.circle ? 9 : 3); i++) {
        const m = { pt, img: this.add.rectangle(0, 0, 1, 1, pt.p.tint), t: rand(0, 1) };
        this.fx.add(m.img);
        this.motes.push(m);
      }
    });

    this.makeLabels();
    for (const pt of this.portals) if (pt.p.unit) {
      this.fx.add(txt(this, pt.cx, pt.p.y - 4, String(pt.p.unit), { ox: 0.5, oy: 0.5, color: pt.p.locked ? '#9a98a4' : '#ffd75e' }).setStroke('#1b1226', 3));
    }
    this.makeAir();

    // People.
    this.npcs = this.def.people.map(def => {
      const img = this.add.image(def.x, def.y, def.sprite).setOrigin(0.5, 1).setFlipX(!!def.flip);
      this.layer.add(img);
      const sh = this.shadow(def.x, def.y, def.small ? 'shadow_s' : 'shadow');
      return { def, img, sh, x: def.x, y: def.y, home: { x: def.x, y: def.y }, said: 0, wait: rand(500, 2500), goal: null, t: 0 };
    });
    this.signs = this.def.signs;   // things you can read
    this.downTip = null;
    for (const s of this.signs) if (s.door) {
      this.fx.add(txt(this, s.x, s.y - 6, s.name, { ox: 0.5, oy: 0.5, color: '#ffd75e' }).setStroke('#1b1226', 3));
    } else if (s.stairs) {
      this.blocks = this.blocks.concat([[s.x - 19, s.y - 21, 38, 39]]);   // a hole, not a floor
      for (const dx of [-21, 21]) addFire(this, s.x + dx, s.y - 33, { size: 0.55, reach: 30, into: this.fx });
      this.arenaName = txt(this, s.x, s.y + 36, s.name, { ox: 0.5, oy: 0.5, color: '#ffd75e' }).setStroke('#1b1226', 3);
      this.fx.add(this.arenaName);
      this.downTip = txt(this, s.x, s.y + 30, 'SPACE: go down', { ox: 0.5, oy: 0.5, color: '#ffffff' }).setStroke('#1b1226', 4).setVisible(false);
      this.downTip.setInteractive({ useHandCursor: true }).on('pointerdown', () => { if (!this.busy()) this.descend(s); });
      this.fx.add(this.downTip);
    }
    this.signs.filter(s => s.plaque).forEach(s => plaqueSprite(this, s.x, s.y, () => {
      if (this.overlay || this.dialog.active) return;
      sfx.play('talk');
      this.dialog.say(s.lines.map(text => ({ name: s.name, text })));
    }));

    // You: in front of the portal you came back from, or at the start.
    const back = this.portals.find(pt => pt.id === this.data0.from);
    const home = this.portals.find(pt => pt.p.home);
    const start = back || home;
    // `at` is where you come up again, from the stairs for instance.
    const down = this.data0.from === 'tavern' && this.signs.find(s => s.stairs);
    const at = this.data0.at || (down ? { x: down.x, y: down.y - 16 } : null);
    this.px = at ? at.x : start ? start.cx : this.def.spawn.x;
    this.py = at ? at.y : start ? start.base + 22 : this.def.spawn.y;
    this.portals.forEach(pt => { pt.armed = pt !== start; });
    this.walkT = 0;
    this.faceUp = false;
    this.player = this.add.image(this.px, this.py, this.heroKey).setOrigin(0.5, 1);
    this.sheet8 = sheetFor(this, this.heroKey);
    this.dir8 = DIR_SOUTH;
    if (this.sheet8) this.player.setTexture(this.sheet8, heroFrame(this.dir8, 0));
    this.playerSh = this.shadow(this.px, this.py);
    this.layer.add(this.player);
    this.through = this.add.image(this.px, this.py, this.heroKey).setOrigin(0.5, 1).setAlpha(0);   // shows the hero through roofs
    this.top.add(this.through);
    attachHub(this);   // C opens the Codex (src/progress)

    // HUD.
    this.add.rectangle(0, 0, W, 16, 0x000000, 0.72).setOrigin(0).setDepth(100);
    const where = txt(this, 4, 0, this.isHub ? 'Rift Island' : `Unit ${this.def.unit}: ${this.def.name}`, { color: '#c9b8ff' }).setDepth(101);
    const tip = txt(this, W - 4, 0, 'Walk into a glowing portal', { ox: 1, color: '#7df0ff' }).setDepth(101);
    if (where.width + 12 > W - tip.width) tip.setText('Enter a portal');   // long unit names
    this.add.rectangle(0, H - 15, W, 15, 0x000000, 0.72).setOrigin(0).setDepth(100);
    this.hint = txt(this, 6, H - 16, '', { color: '#ffffff' }).setDepth(101);
    const mb = txt(this, W - 4, H - 16, '[ESC] Menu', { ox: 1, color: '#ffd75e' }).setDepth(101);
    mb.setInteractive({ useHandCursor: true }).on('pointerdown', () => this.toggleMenu());
    fitHint(this, this.hint, mb);
    this.add.image(0, 0, 'vignette').setOrigin(0).setDisplaySize(W, H).setDepth(71);

    this.dialog = new DialogBox(this, { y: H - 100, h: 82 });
    this.keys = this.input.keyboard.addKeys('W,A,S,D,UP,DOWN,LEFT,RIGHT');
    this.input.keyboard.on('keydown-SPACE', () => this.interact());
    this.input.keyboard.on('keydown-ENTER', () => this.interact());
    this.input.keyboard.on('keydown-ESC', () => (this.overlay && !this.overlay.isMenu ? this.closeOverlay() : this.toggleMenu()));
    this.time.addEvent({ delay: 650, loop: true, callback: () => { this.wf = !this.wf; this.ground.setTexture(this.wf ? T + '_b' : T); } });
    this.time.addEvent({ delay: 140, loop: true, callback: () => this.spin() });

    music.play('hub');
    this.cameras.main.fadeIn(500, 0, 0, 0);
    this.moveCamera();
    let seen = true;
    try { seen = !!localStorage.getItem('timeRift.hubSeen'); localStorage.setItem('timeRift.hubSeen', '1'); } catch (e) { /* private mode */ }
    if (this.isHub && !this.data0.from && !seen) {
      this.dialog.say([{ name: 'Rift Island', text: 'You fall out of the rift onto a floating island. Lanterns glow. Somewhere a clock ticks backwards. Walk with WASD or the arrow keys, and press SPACE to talk.' }]);
    }
  }

  shadow(x, y, key = 'shadow') {
    const s = this.add.image(x, y - 1, key);
    this.shadows.add(s);
    return s;
  }

  // ---------- portal names ----------

  // A small plaque over a gate, shown only for the gate you are closest to. It
  // is drawn at screen size, so the letters stay sharp, and above the night.
  // On Rift Island each gate also has its unit number on the keystone.
  makeLabels() {
    this.labels = this.portals.map(pt => {
      let text, color = '#ffd75e';
      if (pt.p.unit) { text = `${pt.p.unit}. ${UNITS[pt.p.unit - 1].name}`; if (pt.p.locked) color = '#9a98a4'; }
      else if (pt.p.home) text = 'Rift Island';
      else text = pt.meta ? (chapNo(pt.meta) < 99 ? `${chapNo(pt.meta)}. ` : '') + shortTitle(pt.meta) : 'Sealed';
      const root = this.add.container(0, 0).setDepth(65);
      const t = txt(this, 0, 0, text, { ox: 0.5, oy: 1, color, align: 'center', wrap: 150, spacing: -3 });
      const lock = pt.p.locked ? 12 : 0;
      const bw = Math.ceil(t.width) + 8 + lock, bh = Math.ceil(t.height) + 2;
      t.setPosition(Math.round(lock / 2), 0);
      root.add([this.add.rectangle(0, -bh / 2, bw, bh, 0x120e1c, 0.85).setStrokeStyle(1, pt.p.tint), t]);
      if (lock) {   // a little padlock beside the name
        const x = Math.round(-bw / 2) + 4, y = Math.round(-bh / 2) - 4;
        const r = (dx, dy, w, h, c) => root.add(this.add.rectangle(x + dx, y + dy, w, h, c).setOrigin(0));
        r(1, 0, 6, 2, 0xb8b6c2); r(1, 0, 2, 5, 0xb8b6c2); r(5, 0, 2, 5, 0xb8b6c2); r(0, 4, 8, 6, 0xc79a2e); r(3, 6, 2, 2, 0x1b1226);
      }
      root.setAlpha(0);
      return { pt, root };
    });
  }

  // ---------- the island ----------

  spin() {
    this.frameNo = (this.frameNo + 1) % 4;
    this.portals.forEach(pt => { if (pt.p.glow && pt.img) pt.img.setTexture(`${this.def.tex}_portal_${pt.id}_${this.frameNo}`); });
  }

  respark(s, anywhere) {
    for (let i = 0; i < 20; i++) {
      const x = rand(20, this.mapW - 20), y = rand(20, this.mapH - 40);
      if (onIsland(this.def, x, y, 10)) { s.x = x; s.y = anywhere ? y : y + 10; s.life = rand(3000, 7000); s.vy = rand(-5, -2); return; }
    }
    s.x = this.mapW / 2; s.y = this.mapH / 2; s.life = 1000; s.vy = 0;
  }

  blockedAt(x, y) {
    if (!onIsland(this.def, x, y, 6)) return true;
    const row = this.def.map[Math.floor(y / TILE)];
    const ch = row && row[Math.floor(x / TILE)];
    if (ch === undefined || this.tiles.blocked(ch)) return true;
    return this.blocks.some(([bx, by, bw, bh]) => x >= bx && x < bx + bw && y >= by && y < by + bh);
  }

  free(x, y) {
    return !this.blockedAt(x - 4, y - 6) && !this.blockedAt(x + 4, y - 6) && !this.blockedAt(x - 4, y - 1) && !this.blockedAt(x + 4, y - 1);
  }

  canStep(x, y) {
    if (!this.free(x, y)) return false;
    return !this.npcs.some(n => {
      const d = Math.hypot(n.x - x, n.y - y);
      return d < 9 && d < Math.hypot(n.x - this.px, n.y - this.py);
    });
  }

  near(o, dist) { return Math.hypot(o.x - this.px, o.y - this.py) < dist; }

  frame(key, step, up) {
    const k = key + (up ? (step ? '_uw' : '_u') : (step ? '_w' : ''));
    return this.textures.exists(k) ? k : (step && this.textures.exists(key + '_w') ? key + '_w' : key);
  }

  moveCamera() {
    const top = 16 / this.Z, bot = 15 / this.Z;
    this.camX = clamp(snap(this.px, this.Z) - this.VW / 2, 0, this.mapW - this.VW);
    this.camY = clamp(snap(this.py, this.Z) - 8 - this.VH / 2, -top, this.mapH - this.VH + bot);
    // on the hub's court the view settles so the whole ring is on screen
    const f = this.def.frame;
    if (f) {
      const d = Math.hypot((this.px - f.x) / f.rx, (this.py - f.cy) / f.ry), k = clamp((1.05 - d) / 0.45, 0, 1);
      this.camX += (f.x - this.VW / 2 - this.camX) * k;
      this.camY += (f.top - this.camY) * k;
    }
    const x = -snap(this.camX * this.Z, 1), y = -snap(this.camY * this.Z, 1);
    [this.layer, this.top, this.night, this.fx].forEach(c => c.setPosition(x, y));
    const far = (o, f, pad) => o.setPosition(-Math.round((this.camX * f + pad) * this.Z), -Math.round((this.camY * f + pad) * this.Z));
    far(this.skyFar, 0.2, SKY_PAD); far(this.skyMid, 0.5, SKY_PAD); far(this.fogs, 0.8, 0);
    this.labels.forEach(({ pt, root }) => root.setPosition(Math.round(pt.cx * this.Z) + x, Math.round((pt.p.circle ? pt.base - 30 : pt.p.y - 3) * this.Z) + y));
  }

  busy() { return this.dialog.active || this.dialog.justClosed || !!this.overlay || this.leaving; }

  // ---------- air ----------

  // Each island can have weather that drifts across the view, and smoke
  // rising from chimneys and fires.
  makeAir() {
    const kind = WEATHER[this.def.weather];
    this.air = [];
    if (kind) for (let i = 0; i < kind.n; i++) {
      const img = this.add.rectangle(0, 0, kind.w, kind.h, pick(kind.colors), kind.alpha);
      this.fx.add(img);
      this.air.push({ img, kind, x: rand(0, this.mapW), y: rand(0, this.mapH), ph: rand(0, 6.28), speed: rand(0.7, 1.3) });
    }
    this.puffs = [];
    for (const [x, y] of this.def.smoke || []) for (let i = 0; i < 6; i++) {
      const img = this.add.circle(x, y, 3, 0x9a94a8);
      this.fx.add(img);
      this.puffs.push({ img, x, y, t: i / 6 });
    }
  }

  moveAir(time, dt) {
    const wrap = (v, from, size) => from + (((v - from) % size) + size) % size;
    for (const a of this.air) {
      a.x += a.kind.vx * a.speed * dt / 1000;
      a.y += a.kind.vy * a.speed * dt / 1000;
      a.x = wrap(a.x, this.camX - 8, this.VW + 16);
      a.y = wrap(a.y, this.camY - 8, this.VH + 16);
      a.img.setPosition(Math.round(a.x + Math.sin(time / 600 + a.ph) * a.kind.sway), Math.round(a.y));
    }
    for (const p of this.puffs) {
      p.t = (p.t + dt / 4200) % 1;
      p.img.setPosition(Math.round(p.x + p.t * 18 + Math.sin(time / 500 + p.t * 6) * 2), Math.round(p.y - p.t * 44));
      p.img.setRadius(2 + p.t * 6).setAlpha(0.55 * (1 - p.t));
    }
  }

  // ---------- talking ----------

  boardText() {
    const names = UNITS.map(u => `${u.n}. ${u.name.replace('\n', ' ')}`);
    return ['RIFT ISLAND NOTICES',
      'Nine gates ring the circle. Gates 1 to 8 each lead to an island of their own.',
      names.slice(0, 3).join(', ') + '.',
      names.slice(3, 6).join(', ') + '.',
      names.slice(6).join(', ') + '.',
      'FOUND: one padlock. The Keeper says it is taken.'];
  }

  interact() {
    if (this.busy()) return;
    const npc = this.npcs.find(n => this.near(n, 24));
    if (npc) {
      sfx.play('talk');
      const lines = npc.def.talks[npc.said % npc.def.talks.length];
      npc.said++;
      this.dialog.say(lines.map(text => ({ name: npc.def.name, text })));
      return;
    }
    const sign = this.signs.find(s => this.near(s, s.stairs ? 30 : 20));
    if (sign && sign.stairs) return this.descend(sign);
    if (sign && sign.door) return this.enter(sign);
    if (sign) { sfx.play('talk'); this.dialog.say((sign.board ? this.boardText() : sign.lines).map(text => ({ name: sign.name, text }))); }
  }

  // Down the stairs: you hop to the top step, then go down into the dark.
  descend(stairs) {
    if (this.leaving) return;
    this.leaving = true;
    sfx.play('door');
    this.labels.forEach(l => l.root.setVisible(false));
    if (this.downTip) this.downTip.setVisible(false);
    this.through.setAlpha(0);
    const me = this.player, sx = stairs.x, first = stairs.y - 12, h = me.frame.height;
    const from = { x: me.x, y: me.y };
    const face = t => {
      if (this.sheet8) me.setTexture(this.sheet8, heroFrame(DIR_SOUTH, t));
      else me.setTexture(this.frame(this.heroKey, Math.floor(t / 150) % 2 === 1, false));
    };
    const hop = { t: 0 }, down = { t: 0 };
    this.tweens.add({
      targets: hop, t: 1, duration: 320,
      onUpdate: () => {
        face(0);
        me.setPosition(Math.round(from.x + (sx - from.x) * hop.t), Math.round(from.y + (first - from.y) * hop.t - Math.sin(hop.t * Math.PI) * 14));
      },
      onComplete: () => {
        this.playerSh.setVisible(false);
        let stair = -1;
        this.tweens.add({
          targets: down, t: 1, duration: 1700,
          onUpdate: () => {
            // the feet stand on one step after another, the floor swallows the rest
            const n = Math.min(4, Math.floor(down.t * 5)), part = down.t * 5 - n;
            const feet = first + n * 6 + Math.round(part * 6);
            const gone = Math.round(h * down.t);
            face(down.t * 1500);
            me.setCrop(0, 0, me.frame.width, h - gone);
            me.setPosition(sx, feet + gone - Math.round(Math.sin(part * Math.PI) * 2));
            const dim = Math.round(255 - 235 * down.t);
            me.setTint(Phaser.Display.Color.GetColor(dim, dim, Math.min(255, dim + 24)));
            if (n !== stair) { stair = n; sfx.play('talk'); }
          },
          onComplete: () => {
            me.setVisible(false);
            this.cameras.main.fadeOut(550, 4, 2, 10);
            this.cameras.main.once('camerafadeoutcomplete', () => this.scene.start(stairs.to, { cls: this.cls }));
          }
        });
      }
    });
  }

  // Through a building's door. The Memory Tree opens the Codex where you stand.
  enter(sign) {
    if (sign.door === 'codex') return openCodex(this);
    if (this.leaving) return;
    this.leaving = true;
    sfx.play('door');
    this.cameras.main.fadeOut(450, 4, 2, 10);
    this.cameras.main.once('camerafadeoutcomplete', () => this.scene.start(sign.door, { cls: this.cls }));
  }

  // ---------- portals ----------

  panel(title, color = 0xe8b84a) {
    const root = this.add.container(0, 0).setDepth(400);
    root.add(this.add.rectangle(0, 0, W, H, 0x000000, 0.6).setOrigin(0).setInteractive());
    root.add(this.add.rectangle(60, 40, W - 120, H - 80, 0x120e1c).setOrigin(0).setStrokeStyle(2, color));
    root.add(txt(this, W / 2, 58, title, { title: true, size: 8, ox: 0.5, oy: 0.5, color: '#ffd75e', wrap: W - 140, align: 'center', spacing: 3 }));
    this.overlay = root;
    return root;
  }

  closeOverlay() {
    if (this.overlay) this.overlay.destroy(true);
    this.overlay = null;
    this.closedAt = this.time.now;
  }

  usePortal(pt) {
    if (pt.p.home) return this.travel(pt, 'Hub', 'unit' + this.def.unit);
    if (pt.p.locked) {
      sfx.play('bad');
      this.dialog.say([{ name: 'Sealed gate', text: `The gate is cold and locked tight. Unit ${pt.p.unit}, ${UNITS[pt.p.unit - 1].name.replace('\n', ' ')}, is still on its way.` }]);
      return;
    }
    if (pt.p.unit) {
      if (UNIT_ISLANDS[pt.p.unit]) return this.travel(pt, UNIT_ISLANDS[pt.p.unit], 'home');
      return this.openUnit(pt);
    }
    return this.enterPortal(pt);
  }

  // Through a gate to another island.
  travel(pt, to, from) {
    this.go(pt, () => this.scene.start(to, { cls: this.cls, from }), pt.p.home ? 'portalBack' : 'portal');
  }

  // A flash in the gate's colour, fade out, then `then`.
  go(pt, then, sound) {
    if (this.leaving) return;
    this.leaving = true;
    sfx.play(sound);
    this.labels.forEach(l => l.root.setVisible(false));
    const cam = this.cameras.main;
    const c = Phaser.Display.Color.IntegerToRGB(pt.p.tint);
    cam.flash(300, c.r, c.g, c.b);
    cam.fadeOut(700, 10, 5, 25);
    cam.once('camerafadeoutcomplete', then);
  }

  // A unit with no island yet: a list of its chapters.
  openUnit(pt) {
    sfx.play('portalOpen');
    const u = UNITS[pt.p.unit - 1];
    const list = this.chapters.filter(m => unitOf(m) === u.n);
    const root = this.panel(`UNIT ${u.n}: ${u.name.replace('\n', ' ').toUpperCase()}`, pt.p.tint);
    root.add(txt(this, W / 2, 76, 'Pick a chapter', { ox: 0.5, oy: 0.5, color: '#c9b8ff' }));
    const step = list.length > 4 ? 20 : 25, hh = list.length > 4 ? 18 : 21;
    list.forEach((m, i) => {
      const n = chapNo(m), name = shortTitle(m);
      const full = n < 99 ? `${n}. ${name}` : (m.title || name);
      root.add(button(this, W / 2 - 172, 88 + i * step, 344, hh, full, () => { this.closeOverlay(); this.enterPortal(pt, m, true); }));
    });
    root.add(button(this, W / 2 - 60, Math.max(194, 88 + list.length * step + 3), 120, 18, 'Back', () => this.closeOverlay()));
  }

  async enterPortal(pt, meta = pt.meta, fromList = false) {
    pt = { ...pt, meta };
    if (!pt.meta) {
      sfx.play('bad');
      this.dialog.say([{ name: 'Sealed rift', text: 'The gate is cold and locked tight. Some other era is still on its way.' }]);
    const step = list.length > 4 ? 20 : 25, hh = list.length > 4 ? 18 : 21;
      return;
    }
    if (!fromList) sfx.play('portalOpen');   // from a unit's list, the button already clicked
    // the short heading, on two lines at most so it stays clear of the status line
    const head = chapterHeading(pt.meta.title).toUpperCase(), k = head.indexOf(': ');
    const long = head.length > 34 && k > 0 && head.length - k - 2 <= 40;
    const root = this.panel(long ? head.replace(': ', ':\n') : head, pt.p.tint);
    const status = txt(this, W / 2, 80, 'The rift hums...', { ox: 0.5, oy: 0.5, color: '#c9b8ff', wrap: W - 150, align: 'center' });
    root.add(status);
    let chapter;
    try { chapter = await loadChapter(pt.meta); } catch (err) { status.setColor('#ff8a8a').setText('Chapter error: ' + err.message); }
    if (this.overlay !== root) return;   // closed while loading
    const bw = 200, bx = W / 2 - bw / 2;
    // Straight to the boss sounds like a fight. Anything else sounds like the portal.
    const go = (story, review) => this.leave(pt, story, review, story && (chapter.world || chapter.cutscenes?.intro) ? 'portal' : 'boss');
    const arena = HAS_ARENA.includes(pt.meta.id);
    if (chapter) {
      status.setText(pt.meta.subtitle || '');
      if (chapter.world) {
        root.add(button(this, bx, 96, bw, 24, 'PLAY STORY', () => go(true), { fill: 0x1f6b3a, hover: 0x2f8f52, sound: null }));
        if (arena) {
          root.add(button(this, bx, 126, 96, 20, 'Boss only', () => go(false), { sound: null }));
          root.add(button(this, bx + 104, 126, 96, 20, 'Review', () => go(false, true), { sound: null }));
        } else root.add(button(this, bx, 126, bw, 20, 'Boss fight only', () => go(false), { sound: null }));
      } else {
        root.add(button(this, bx, 100, bw, 26, 'FIGHT THE BOSS', () => go(false), { fill: 0x7a1f2a, hover: 0xa02a38, sound: null }));
      }
      root.add(button(this, bx, 152, bw, 20, 'Host a multiplayer room', () => { this.leaving = true; this.scene.start('Lobby', { role: 'host', meta: pt.meta }); }, { stroke: 0x7df0ff, color: '#7df0ff' }));
    }
    root.add(button(this, bx, 182, bw, 18, 'Back', () => this.closeOverlay()));
  }

  leave(pt, story, review, sound) {
    if (this.leaving) return;
    this.closeOverlay();
    this.go(pt, () => {
      const hub = { cls: this.cls, from: pt.id, island: this.scene.key };
      startChapter(this, pt.meta, this.cls, { story, review, hub }).catch(err => {
        this.leaving = false;
        this.labels.forEach(l => l.root.setVisible(true));
        this.cameras.main.fadeIn(300, 0, 0, 0);
        this.dialog.say([{ name: 'The rift', text: 'It flickers and fails: ' + err.message }]);
      });
    }, sound);
  }

  toggleMenu() {
    if (this.overlay) { if (this.overlay.isMenu) this.closeOverlay(); return; }
    if (this.busy()) return;
    const root = this.panel(this.def.name.toUpperCase());
    root.isMenu = true;
    const bw = 200, bx = W / 2 - bw / 2;
    root.add(button(this, bx, 88, bw, 22, 'Back to the island', () => this.closeOverlay(), { fill: 0x1f6b3a, hover: 0x2f8f52 }));
    root.add(button(this, bx, 118, bw, 20, 'Change hero', () => this.scene.start('Menu', { pickHero: true })));
    root.add(button(this, bx, 146, bw, 20, 'Join a room with a code', () => this.scene.start('Lobby', { role: 'join' }), { stroke: 0x7df0ff, color: '#7df0ff' }));
    root.add(button(this, bx, 174, bw, 20, 'Main menu', () => this.scene.start('Menu')));
    // Long-term progress (src/progress).
    [['Codex', openCodex], ['Achievements', openAchievements]].forEach(([label, fn], i) =>
      root.add(button(this, bx + i * (bw / 2 + 2), 200, bw / 2 - 2, 18, label, () => fn(this), { size: 14, stroke: 0xc98aff, color: '#e0b8ff' })));
  }

  // ---------- frame ----------

  update(time, delta) {
    const dt = Math.min(delta, 100);
    this.dialog.update(dt);

    for (const f of this.fogs.list) {
      f.x += f.vx * dt / 1000;
      if (f.x > this.mapW + 120) f.x = -120; else if (f.x < -120) f.x = this.mapW + 120;
    }
    this.glows.forEach(o => {
      const k = Math.sin(time / 700 + o.ph);
      o.g.setAlpha(o.a * (0.8 + 0.2 * k)).setScale(o.sc * (0.95 + 0.05 * k));
    });
    for (const s of this.sparks) {
      s.life -= dt;
      s.y += s.vy * dt / 1000;
      s.img.setPosition(Math.round(s.x + Math.sin(time / 900 + s.ph) * 2), Math.round(s.y));
      s.img.setAlpha(Math.max(0, Math.sin(time / 400 + s.ph)) * Math.min(1, s.life / 600));
      if (s.life <= 0) this.respark(s);
    }
    for (const m of this.motes) {
      m.t += dt / 2600;
      if (m.t > 1) { m.t = 0; m.ox = m.pt.p.circle ? rand(-30, 30) : rand(-12, 12); }
      const pt = m.pt;
      m.img.setPosition(Math.round(pt.cx + (m.ox || 0) * (1 - m.t)), Math.round(pt.base - 4 - m.t * 46));
      m.img.setAlpha(Math.sin(m.t * Math.PI));
    }

    // People who wander, and people who turn to look at you.
    for (const n of this.npcs) {
      const close = this.near(n, 30);
      let away = false, walking = false;
      if (close) { n.img.setFlipX(this.px < n.x); away = this.py < n.y - 8 && Math.abs(this.px - n.x) < n.y - this.py; }
      else if (n.def.wander) {
        if (n.wait > 0) n.wait -= dt;
        else if (!n.goal) {
          const r = n.def.wander * TILE, gx = n.home.x + rand(-r, r), gy = n.home.y + rand(-r, r);
          if (this.free(gx, gy)) n.goal = { x: gx, y: gy }; else n.wait = 300;
        } else {
          const gx = n.goal.x - n.x, gy = n.goal.y - n.y, d = Math.hypot(gx, gy), sp = 20 * dt / 1000;
          const nx = n.x + gx / (d || 1) * sp, ny = n.y + gy / (d || 1) * sp;
          if (d < 2 || !this.free(nx, ny) || Math.hypot(nx - this.px, ny - this.py) < 14) { n.goal = null; n.wait = rand(900, 3200); }
          else { n.x = nx; n.y = ny; n.img.setFlipX(gx < 0); walking = true; away = gy < 0 && Math.abs(gy) > Math.abs(gx); }
        }
      }
      n.t = walking ? n.t + dt : 0;
      const fr = walking && Math.floor(n.t / 180) % 2 === 1;
      n.img.setTexture(this.frame(n.def.sprite, fr, away)).setPosition(Math.round(n.x), Math.round(n.y));
      n.sh.setPosition(Math.round(n.x), Math.round(n.y) - 1);
    }

    if (!this.busy() && time - this.closedAt > 200) this.walk(dt);

    // Draw order by feet (the ground and shadows stay first).
    const list = this.layer.list;
    for (let i = 3; i < list.length; i++) {
      const o = list[i];
      let j = i - 1;
      while (j >= 2 && list[j].y > o.y) { list[j + 1] = list[j]; j--; }
      list[j + 1] = o;
    }

    const npc = this.npcs.find(n => this.near(n, 24));
    const sign = !npc && this.signs.find(s => this.near(s, s.stairs ? 30 : 20));
    const gate = this.portals.find(pt => Math.abs(this.px - pt.cx) < 26 && this.py > pt.base - 16 && this.py < pt.base + 34);
    this.hint.setText(npc ? `SPACE: talk to ${npc.def.name}` : sign ? (sign.stairs ? 'SPACE: go down to the tavern' : sign.door === 'codex' ? 'SPACE: open the Codex' : sign.door ? `SPACE: enter the ${sign.name}` : sign.plaque ? `SPACE: read about ${sign.name}` : `SPACE: read the ${sign.name.toLowerCase()}`)
      : gate ? this.gateHint(gate) : this.isHub ? 'Explore the island, or step into a portal' : 'Follow the path. Each gate is a chapter');

    const far = l => Math.hypot(this.px - l.pt.cx, this.py - l.pt.mid);
    // At the stairs no gate's name may cover them, and the way down is spelled out.
    const stairs = this.signs.find(s => s.stairs && this.near(s, 30));
    if (this.downTip) this.downTip.setVisible(!!stairs && !this.busy());
    if (this.arenaName) this.arenaName.setVisible(!stairs);
    // Walk into a doorway to go through it.
    for (const d of this.signs) if (d.door && d.door !== 'codex') {
      const far = Math.hypot(d.x - this.px, d.y - this.py);
      if (far < 10 && !this.busy()) this.enter(d);
    }
    const closest = stairs ? null : this.labels.reduce((best, l) => (far(l) < 76 && (!best || far(l) < far(best)) ? l : best), null);
    if (stairs) this.labels.forEach(l => l.root.setAlpha(0));
    for (const l of this.labels) {
      const show = l === closest && !this.overlay;
      l.root.setAlpha(clamp(l.root.alpha + (show ? 1 : -1) * dt / 160, 0, 1));
    }
    if (this.overlay || this.dialog.active) this.labels.forEach(l => l.root.setVisible(false));
    else if (!this.leaving) this.labels.forEach(l => l.root.setVisible(true));
    this.moveCamera();
    this.moveAir(time, dt);
  }

  gateHint(gate) {
    if (gate.p.home) return 'Back to Rift Island';
    if (gate.p.unit) return `Unit ${gate.p.unit}: ${UNITS[gate.p.unit - 1].name.replace('\n', ' ')}${gate.p.locked ? ' (locked)' : ''}`;
    if (!gate.meta) return 'The sealed gate';
    return chapNo(gate.meta) < 99 ? `Chapter ${chapNo(gate.meta)}: ${shortTitle(gate.meta)}` : shortTitle(gate.meta) || gate.meta.title;
  }

  walk(dt) {
    const step = SPEED * dt / 1000, k = this.keys;
    let dx = (k.RIGHT.isDown || k.D.isDown ? 1 : 0) - (k.LEFT.isDown || k.A.isDown ? 1 : 0);
    let dy = (k.DOWN.isDown || k.S.isDown ? 1 : 0) - (k.UP.isDown || k.W.isDown ? 1 : 0);
    if (!dx && !dy) {
      const p = this.input.activePointer;
      if (p.primaryDown && p.worldY > 16 && p.worldY < H - 15) {
        const tx = p.worldX / this.Z + this.camX - this.px, ty = p.worldY / this.Z + this.camY - (this.py - 6);
        const d = Math.hypot(tx, ty);
        if (d > 4) { dx = tx / d; dy = ty / d; }
      }
    } else if (dx && dy) { dx *= 0.7071; dy *= 0.7071; }
    const ox = this.px, oy = this.py;
    if (dx && this.canStep(this.px + dx * step, this.py)) this.px += dx * step;
    if (dy && this.canStep(this.px, this.py + dy * step)) this.py += dy * step;
    if (dx || dy) { this.faceUp = dy < 0 && Math.abs(dy) >= Math.abs(dx); this.dir8 = dirOf(dx, dy); }
    const moving = ox !== this.px || oy !== this.py;
    this.walkT = moving ? this.walkT + dt : 0;
    if (this.sheet8) {   // 8 directions, with the bob drawn into the frames
      this.player.setTexture(this.sheet8, heroFrame(this.dir8, this.walkT)).setPosition(snap(this.px, this.Z), snap(this.py, this.Z));
    } else {
      if (dx) this.player.setFlipX(dx < 0);
      const fr = moving && Math.floor(this.walkT / 150) % 2 === 1;
      this.player.setTexture(this.frame(this.heroKey, fr, this.faceUp));
      this.player.setPosition(snap(this.px, this.Z), snap(this.py, this.Z) - (fr ? 1 : 0));
    }
    this.playerSh.setPosition(snap(this.px, this.Z), snap(this.py, this.Z) - 1);
    const me = this.player;
    this.through.setTexture(me.texture.key, me.frame.name).setPosition(me.x, me.y).setFlipX(me.flipX).setAlpha(0.4);

    // Step into a portal's mouth. You have to walk out and back in to use it again.
    for (const pt of this.portals) {
      const inside = pt.p.circle ? Math.abs(this.px - pt.cx) < 16 && Math.abs(this.py - pt.base + 4) < 9
        : Math.abs(this.px - pt.cx) < 11 && this.py > pt.base - 12 && this.py < pt.base + 3;
      if (inside && pt.armed && !this.busy()) { pt.armed = false; this.usePortal(pt); }
      if (!inside && Math.hypot(this.px - pt.cx, this.py - pt.base) > (pt.p.circle ? 20 : 18)) pt.armed = true;
    }
  }
}

export default class HubScene extends IslandScene { constructor() { super('Hub'); } }
export class Unit1Scene extends IslandScene { constructor() { super('Unit1'); } }
export class Unit2Scene extends IslandScene { constructor() { super('Unit2'); } }
export class Unit3Scene extends IslandScene { constructor() { super('Unit3'); } }
export class Unit4Scene extends IslandScene { constructor() { super('Unit4'); } }
export class Unit5Scene extends IslandScene { constructor() { super('Unit5'); } }
export class Unit6Scene extends IslandScene { constructor() { super('Unit6'); } }
export class Unit7Scene extends IslandScene { constructor() { super('Unit7'); } }
export class Unit8Scene extends IslandScene { constructor() { super('Unit8'); } }

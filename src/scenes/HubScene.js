// Rift Island: the hub between chapters.
//
// A small floating island at night. Each glowing portal leads to a chapter
// (set by "portal" in data/chapters/index.json). People here talk, the lamps
// and portals light up the dark, and when a chapter ends you come back here,
// in front of the portal you left through.
//
// Started with { cls, from }: your class, and the portal you came back from.
// The art is painted by core/hubart.js once and reused on every visit.

import { W, H } from '../config.js';
import { fitCamera, snap } from '../core/pixel.js';
import { txt, button } from '../core/ui.js';
import { DialogBox } from '../core/dialog.js';
import { tilesFor, TILE } from '../core/tiles.js';
import { music } from '../core/music.js';
import { dirOf, heroFrame, sheetFor, DIR_SOUTH } from '../core/heroanim.js';
import { sfx } from '../core/sfx.js';
import { clamp, rand, pick } from '../core/util.js';
import { loadChapter } from '../data/chapters.js';
import { startChapter, HAS_ARENA } from '../core/launch.js';
import { HUB_ROWS, PORTALS, SPAWN, SKY_PAD, portalBox, onIsland, paintHub, bakeLight, makeHubCritters } from '../core/hubart.js';

const SPEED = 78;
const Z = 1.25;
const GATE_COLOR = { japan: 'Red', islam: 'Blue', empire: 'Gold', sealed: 'Violet' };
const chapNo = m => { const k = /Chapter (\d+)/.exec(m.title || ''); return k ? +k[1] : (m.number || 99); };
// A chapter's gate: one of the four big ones, or its numbered one on the walk.
const gateOf = m => (PORTALS[m.portal] ? m.portal : PORTALS['c' + chapNo(m)] ? 'c' + chapNo(m) : null);

// The people on the island. `talks` are said in turn, one set per chat.
const PEOPLE = [
  { name: 'The Keeper', sprite: 'vizier', x: 250, y: 182, talks: [
    ['Oh! A traveler. The rifts spat you out too? Happens to the best of us.',
      'This is Rift Island. Every era that cracked open left a door here. Walk into a glowing one and you land in its time.',
      'Red goes to Feudal Japan. Blue goes to the Muslim empires. Gold goes to the land empires of 1450 to 1750.',
      'The violet one up north is the Timestream gate. Every other chapter waits behind it. Step in and pick one.'],
    ['The clock in my tower runs backwards on Thursdays. I stopped asking why.'],
    ['Beat a boss and the rift drops you right back here. Rude, but reliable.'],
    ['Press ESC if you want to leave the island. I will not take it personally. Much.']
  ] },
  { name: 'Ronin Kenji', sprite: 'samurai', x: 132, y: 246, talks: [
    ['That red gate leads to Feudal Japan. Daimyo, shoguns, and a lot of very tense tea.',
      'If you go, remember bushido. Loyalty first, then courage.'],
    ['Samurai were paid in rice, measured in koku. Try paying for anything here with rice. Nobody takes it.'],
    ['I challenged the clock tower to a duel once. The tower won.']
  ] },
  { name: 'Hasan', sprite: 'janissary', x: 446, y: 246, flip: true, talks: [
    ['The blue gate goes to the gunpowder empires. Ottomans, Safavids, Mughals. Loud ones.',
      'I was taken as a boy in the devshirme and trained for the sultan. Now I guard a door on a floating rock. Career growth.'],
    ['Suleyman, Shah Abbas, Akbar. Learn the names. The wraith behind this gate will ask.'],
    ['Do not touch the fountain. I am told Sinan built it. I am not checking.']
  ] },
  { name: 'The Chronicler', sprite: 'chronicler', x: 234, y: 134, talks: [
    ['The gold gate is Unit 3. Land-based empires, 1450 to 1750. Big maps, bigger egos.',
      'No story path through that one yet. Just the boss, the Anachronist. It hates it when things happen in the right order.'],
    ['I write down everything that happens on this island. Today a traveler arrived and the cat ignored them. Riveting.']
  ] },
  { name: 'Monk Ryokan', sprite: 'monk', x: 152, y: 168, wander: 2, talks: [
    ['The koi have swum in the same circle for three hundred years. They seem fine with it.'],
    ['The sakura here bloom all year. Time is broken, so the trees just decided.']
  ] },
  { name: 'Lady Hana', sprite: 'lady', x: 92, y: 174, talks: [
    ['The pagoda behind me came from Kyoto. Nobody asked Kyoto.'],
    ['A poem for you.  Floating rock at night. A traveler falls from the sky. Please mind the edge.']
  ] },
  { name: 'Baki the Poet', sprite: 'ot_poet', x: 420, y: 206, talks: [
    ['I am Baki, the sultan of poets. The real sultan was busy, so they gave me the title.'],
    ['The moon over the rift is brighter than the moon over Istanbul. Do not tell Istanbul.']
  ] },
  { name: 'Ayla', sprite: 'townswoman', x: 498, y: 156, wander: 2, talks: [
    ['I came through the blue gate to sell figs. There is nobody here to buy figs.'],
    ['Every night the palms and the cherry trees argue about whose island this is. The cat wins.']
  ] },
  { name: 'Clock the cat', sprite: 'hub_cat', x: 318, y: 262, small: true, talks: [
    ['Mrrp.', 'The tag on its collar says CLOCK. It has never once been on time.'],
    ['The cat is staring at the violet gate. It knows something.']
  ] }
];

let art = null;   // painted once per page load

export default class HubScene extends Phaser.Scene {
  constructor() { super('Hub'); }

  init(data) {
    this.data0 = data || {};
    this.cls = this.data0.cls || 'knight';
  }

  create() {
    fitCamera(this);
    this.VW = W / Z; this.VH = H / Z;
    this.overlay = null;
    this.leaving = false;
    this.tiles = tilesFor(false);
    this.heroKey = this.textures.exists('hero_' + this.cls) ? 'hero_' + this.cls : this.cls;
    makeHubCritters(this);
    if (!art || !this.textures.exists('hub_light')) {
      art = paintHub(this);
      bakeLight(this, art.width, art.height, art.lights);
    }
    this.mapW = art.width; this.mapH = art.height;
    // Solid: the props, plus each portal's stone arch above its mouth.
    this.blocks = art.blocks.concat(Object.values(PORTALS).map(p => { const b = portalBox(p); return [p.x - 1, p.y, b.w + 2, b.h - 20]; }));

    // Which chapter sits behind each portal.
    const index = this.cache.json.get('chapterIndex');
    this.gates = {};
    ((index && index.chapters) || []).forEach(meta => { const g = gateOf(meta); if (g) this.gates[g] = meta; });
    // Every chapter without a gate of its own waits behind the violet Timestream gate.
    this.stream = ((index && index.chapters) || []).filter(m => !gateOf(m)).sort((a, b) => chapNo(a) - chapNo(b));

    this.cameras.main.setBackgroundColor('#0d0a1e');

    // The sky, in two layers that scroll slower than the island (the far one
    // slowest), and fog drifting under the cliff. This is what makes the
    // island feel like it floats.
    this.skyFar = this.add.image(0, 0, 'hub_sky_far').setOrigin(0).setScale(Z);
    this.skyMid = this.add.image(0, 0, 'hub_sky_mid').setOrigin(0).setScale(Z);
    this.fogs = this.add.container(0, 0).setScale(Z);
    for (let i = 0; i < 6; i++) {
      const f = this.add.image(rand(-60, this.mapW), rand(this.mapH - 90, this.mapH - 10), 'hub_fog').setScale(rand(1, 2.2), 1).setAlpha(rand(0.6, 1));
      f.vx = rand(3, 8) * (i % 2 ? 1 : -1);
      this.fogs.add(f);
    }

    // The map: ground, shadows, then everything that stands up, sorted by feet.
    this.layer = this.add.container(0, 0).setScale(Z);
    this.ground = this.add.image(0, 0, 'hub').setOrigin(0);
    this.shadows = this.add.container(0, 0);
    this.layer.add([this.ground, this.shadows]);
    this.portals = [];
    art.sprites.forEach(s => {
      const img = this.add.image(s.x, s.y, s.key).setOrigin(0.5, 1);
      this.layer.add(img);
      if (s.portal) {
        const p = PORTALS[s.portal], b = portalBox(p);
        this.portals.push({ id: s.portal, img, cx: b.cx, base: b.base, mid: b.base - b.h / 2, p, armed: true, meta: this.gates[s.portal] });
      }
    });
    this.top = this.add.container(0, 0).setDepth(50).setScale(Z);
    this.top.add(this.add.image(0, 0, 'hub_top').setOrigin(0));

    // Night: darken everything, then add the light of lamps and portals back.
    this.night = this.add.container(0, 0).setDepth(55).setScale(Z);
    this.night.add(this.add.image(0, 0, 'hub_light').setOrigin(0).setBlendMode(Phaser.BlendModes.MULTIPLY));
    this.glows = [];
    const glow = (x, y, tint, sc, a) => {
      const g = this.add.image(x, y, 'glow').setBlendMode(Phaser.BlendModes.ADD).setTint(tint).setScale(sc).setAlpha(a);
      this.night.add(g);
      this.glows.push({ g, a, sc, ph: rand(0, 6.28) });
    };
    this.portals.forEach(pt => { if (pt.p.glow) glow(pt.cx, pt.mid, pt.p.tint, 1.5, 0.55); });
    glow(284, 118, 0xc98aff, 0.8, 0.45);  // the crack in the clock tower
    this.night.add(this.add.image(0, 0, 'hub_bloom').setOrigin(0).setBlendMode(Phaser.BlendModes.ADD));

    // Sparkles drifting over the island, and motes rising out of each portal.
    this.fx = this.add.container(0, 0).setDepth(60).setScale(Z);
    this.sparks = [];
    for (let i = 0; i < 26; i++) {
      const s = { img: this.add.rectangle(0, 0, 1, 1, pick([0xc98aff, 0x9fc4ff, 0xffffff, 0xffd75e])), ph: rand(0, 6.28) };
      this.respark(s, true);
      this.fx.add(s.img);
      this.sparks.push(s);
    }
    this.motes = [];
    this.portals.filter(pt => pt.p.glow).forEach(pt => {
      for (let i = 0; i < (pt.p.walk ? 2 : 5); i++) {
        const m = { pt, img: this.add.rectangle(0, 0, 1, 1, pt.p.tint), t: rand(0, 1) };
        this.fx.add(m.img);
        this.motes.push(m);
      }
    });

    // The number over each gate on the walk, above the night so it stays bright.
    this.portals.filter(pt => pt.p.walk).forEach(pt => {
      this.fx.add(txt(this, pt.cx, pt.p.y - 15, String(pt.p.walk), { ox: 0.5, color: '#ffd75e' }));
    });

    // People.
    this.npcs = PEOPLE.map(def => {
      const img = this.add.image(def.x, def.y, def.sprite).setOrigin(0.5, 1).setFlipX(!!def.flip);
      this.layer.add(img);
      const sh = this.shadow(def.x, def.y, def.small ? 'shadow_s' : 'shadow');
      return { def, img, sh, x: def.x, y: def.y, home: { x: def.x, y: def.y }, said: 0, wait: rand(500, 2500), goal: null, t: 0 };
    });
    // Things you can read.
    this.signs = [
      { x: 222, y: 266, name: 'Notice board', lines: () => this.boardText() },
      { x: 320, y: 320, name: 'Signpost', lines: () => ['THE PORTAL WALK', 'One gate for each chapter, numbered in book order. Chapter 15 keeps its blue gate up north.'] },
      { x: 330, y: 140, name: 'Sealed rift', lines: () => ['SEALED. A new era is coming soon.', 'Someone scratched under it: "hurry up"'] }
    ];

    // You: in front of the portal you came back from, or by the mosaic.
    const back = this.portals.find(pt => pt.id === this.data0.from);
    this.px = back ? back.cx : SPAWN.x;
    this.py = back ? back.base + 22 : SPAWN.y;
    this.portals.forEach(pt => { pt.armed = pt !== back; });
    this.walkT = 0;
    this.faceUp = false;
    this.player = this.add.image(this.px, this.py, this.heroKey).setOrigin(0.5, 1);
    this.sheet8 = sheetFor(this, this.heroKey);
    this.dir8 = this.faceUp ? 6 : DIR_SOUTH;
    if (this.sheet8) this.player.setTexture(this.sheet8, heroFrame(this.dir8, 0));
    this.playerSh = this.shadow(this.px, this.py);
    this.layer.add(this.player);
    this.through = this.add.image(this.px, this.py, this.heroKey).setOrigin(0.5, 1).setAlpha(0);   // shows the hero through roofs
    this.top.add(this.through);

    // HUD.
    this.add.rectangle(0, 0, W, 16, 0x000000, 0.72).setOrigin(0).setDepth(100);
    txt(this, 4, 0, 'Rift Island', { color: '#c9b8ff' }).setDepth(101);
    txt(this, W - 4, 0, 'Walk into a glowing portal', { ox: 1, color: '#7df0ff' }).setDepth(101);
    this.add.rectangle(0, H - 15, W, 15, 0x000000, 0.72).setOrigin(0).setDepth(100);
    this.hint = txt(this, 6, H - 16, '', { color: '#ffffff' }).setDepth(101);
    const mb = txt(this, W - 4, H - 16, '[ESC] Menu', { ox: 1, color: '#ffd75e' }).setDepth(101);
    mb.setInteractive({ useHandCursor: true }).on('pointerdown', () => this.toggleMenu());
    this.add.image(0, 0, 'vignette').setOrigin(0).setDisplaySize(W, H).setDepth(71);

    this.dialog = new DialogBox(this, { y: H - 100, h: 82 });
    this.keys = this.input.keyboard.addKeys('W,A,S,D,UP,DOWN,LEFT,RIGHT');
    this.input.keyboard.on('keydown-SPACE', () => this.interact());
    this.input.keyboard.on('keydown-ENTER', () => this.interact());
    this.input.keyboard.on('keydown-ESC', () => this.toggleMenu());
    this.time.addEvent({ delay: 650, loop: true, callback: () => { this.wf = !this.wf; this.ground.setTexture(this.wf ? 'hub_b' : 'hub'); } });
    this.time.addEvent({ delay: 140, loop: true, callback: () => this.spin() });

    music.play('hub');
    this.cameras.main.fadeIn(500, 0, 0, 0);
    this.moveCamera();
    let seen = true;
    try { seen = !!localStorage.getItem('timeRift.hubSeen'); localStorage.setItem('timeRift.hubSeen', '1'); } catch (e) { /* private mode */ }
    if (!this.data0.from && !seen) {
      this.dialog.say([{ name: 'Rift Island', text: 'You fall out of the rift onto a floating island. Lanterns glow. Somewhere a clock ticks backwards. Walk with WASD or the arrow keys, and press SPACE to talk.' }]);
    }
  }

  shadow(x, y, key = 'shadow') {
    const s = this.add.image(x, y - 1, key);
    this.shadows.add(s);
    return s;
  }

  // ---------- the island ----------

  spin() {
    this.frameNo = ((this.frameNo || 0) + 1) % 4;
    this.portals.forEach(pt => { if (pt.p.glow) pt.img.setTexture(`hub_portal_${pt.id}_${this.frameNo}`); });
  }

  respark(s, anywhere) {
    for (let i = 0; i < 20; i++) {
      const x = rand(20, this.mapW - 20), y = rand(20, this.mapH - 40);
      if (onIsland(x, y, 10)) { s.x = x; s.y = anywhere ? y : y + 10; s.life = rand(3000, 7000); s.vy = rand(-5, -2); return; }
    }
  }

  blockedAt(x, y) {
    if (!onIsland(x, y, 6)) return true;
    const row = HUB_ROWS[Math.floor(y / TILE)];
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
    const top = 16 / Z, bot = 15 / Z;
    this.camX = clamp(snap(this.px, Z) - this.VW / 2, 0, this.mapW - this.VW);
    this.camY = clamp(snap(this.py, Z) - 8 - this.VH / 2, -top, this.mapH - this.VH + bot);
    const x = -snap(this.camX * Z, 1), y = -snap(this.camY * Z, 1);
    [this.layer, this.top, this.night, this.fx].forEach(c => c.setPosition(x, y));
    const far = (o, f, pad) => o.setPosition(-Math.round((this.camX * f + pad) * Z), -Math.round((this.camY * f + pad) * Z));
    far(this.skyFar, 0.2, SKY_PAD); far(this.skyMid, 0.5, SKY_PAD); far(this.fogs, 0.8, 0);
  }

  busy() { return this.dialog.active || this.dialog.justClosed || !!this.overlay || this.leaving; }

  // ---------- talking ----------

  boardText() {
    const lines = ['RIFT ISLAND NOTICES'];
    Object.keys(GATE_COLOR).forEach(id => {
      const m = this.gates[id];
      if (m) lines.push(`${GATE_COLOR[id]} gate: ${m.title}.`);
    });
    if (this.stream.length) lines.push(`Violet gate: the Timestream. ${this.stream.length} more chapters.`);
    lines.push('South of the square: the portal walk, one numbered gate for each chapter.');
    lines.push('Walk into a glowing gate to pick a mode. Story mode saves as you go.');
    lines.push('FOUND: one key to the violet gate. The Keeper says thanks.');
    return lines;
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
    const sign = this.signs.find(s => this.near(s, 20));
    if (sign) { sfx.play('talk'); this.dialog.say(sign.lines().map(text => ({ name: sign.name, text }))); }
  }

  // ---------- portals ----------

  panel(title, color = 0xe8b84a) {
    const root = this.add.container(0, 0).setDepth(400);
    root.add(this.add.rectangle(0, 0, W, H, 0x000000, 0.6).setOrigin(0).setInteractive());
    root.add(this.add.rectangle(60, 40, W - 120, H - 80, 0x120e1c).setOrigin(0).setStrokeStyle(2, color));
    root.add(txt(this, W / 2, 58, title, { title: true, size: 8, ox: 0.5, oy: 0.5, color: '#ffd75e', wrap: W - 140, align: 'center' }));
    this.overlay = root;
    return root;
  }

  closeOverlay() {
    if (this.overlay) this.overlay.destroy(true);
    this.overlay = null;
    this.closedAt = this.time.now;
  }

  // The violet gate: a list of every chapter that has no gate of its own.
  openStream(pt) {
    sfx.play('phase');
    const root = this.panel('THE TIMESTREAM', pt.p.tint);
    root.add(txt(this, W / 2, 70, 'Pick a chapter', { ox: 0.5, oy: 0.5, color: '#c9b8ff' }));
    const bw = 168, rows = Math.ceil(this.stream.length / 2);
    this.stream.forEach((m, i) => {
      const col = i < rows ? 0 : 1, row = i < rows ? i : i - rows;
      const name = (m.title || '').replace(/^Chapter \d+:\s*/, '');
      const label = `${chapNo(m)}. ${name.length > 22 ? name.slice(0, 20).replace(/\s+\S*$/, '') + '...' : name}`;
      root.add(button(this, 68 + col * (bw + 8), 80 + row * 22, bw, 19, label, () => { this.closeOverlay(); this.enterPortal(pt, m); }));
    });
    root.add(button(this, W / 2 - 60, 80 + rows * 22 + 4, 120, 18, 'Not yet', () => this.closeOverlay()));
  }

  async enterPortal(pt, meta = pt.meta) {
    if (!meta && pt.id === 'sealed' && this.stream.length) { this.openStream(pt); return; }
    pt = { ...pt, meta };
    if (!pt.meta) {
      sfx.play('bad');
      this.dialog.say([{ name: 'Sealed rift', text: 'The gate is cold and locked tight. Some other era is still on its way.' }]);
      return;
    }
    sfx.play('phase');
    const long = pt.meta.title.length > 34;
    const root = this.panel(pt.meta.title.toUpperCase().replace(': ', long ? ':\n' : ': '), pt.p.tint);
    const status = txt(this, W / 2, 80, 'The rift hums...', { ox: 0.5, oy: 0.5, color: '#c9b8ff', wrap: W - 150, align: 'center' });
    root.add(status);
    let chapter;
    try { chapter = await loadChapter(pt.meta); } catch (err) { status.setColor('#ff8a8a').setText('Chapter error: ' + err.message); }
    if (this.overlay !== root) return;   // closed while loading
    const bw = 200, bx = W / 2 - bw / 2;
    const go = (story, review) => this.leave(pt, story, review);
    const arena = HAS_ARENA.includes(pt.meta.id);
    if (chapter) {
      status.setText(pt.meta.subtitle || '');
      if (chapter.world) {
        root.add(button(this, bx, 96, bw, 24, 'PLAY STORY', () => go(true), { fill: 0x1f6b3a, hover: 0x2f8f52 }));
        if (arena) {
          root.add(button(this, bx, 126, 96, 20, 'Boss only', () => go(false)));
          root.add(button(this, bx + 104, 126, 96, 20, 'Review', () => go(false, true)));
        } else root.add(button(this, bx, 126, bw, 20, 'Boss fight only', () => go(false)));
      } else {
        root.add(button(this, bx, 100, bw, 26, 'FIGHT THE BOSS', () => go(false), { fill: 0x7a1f2a, hover: 0xa02a38 }));
      }
      root.add(button(this, bx, 152, bw, 20, 'Host a multiplayer room', () => { this.leaving = true; this.scene.start('Lobby', { role: 'host', meta: pt.meta }); }, { stroke: 0x7df0ff, color: '#7df0ff' }));
    }
    root.add(button(this, bx, 182, bw, 18, 'Not yet', () => this.closeOverlay()));
  }

  leave(pt, story, review) {
    if (this.leaving) return;
    this.closeOverlay();
    this.leaving = true;
    sfx.play('phase');
    const cam = this.cameras.main;
    const c = Phaser.Display.Color.IntegerToRGB(pt.p.tint);
    cam.flash(300, c.r, c.g, c.b);
    cam.fadeOut(700, 10, 5, 25);
    cam.once('camerafadeoutcomplete', () => {
      startChapter(this, pt.meta, this.cls, { story, review, hub: { cls: this.cls, from: pt.id } }).catch(err => {
        this.leaving = false;
        cam.fadeIn(300, 0, 0, 0);
        this.dialog.say([{ name: 'The rift', text: 'It flickers and fails: ' + err.message }]);
      });
    });
  }

  toggleMenu() {
    if (this.overlay) { if (this.overlay.isMenu) this.closeOverlay(); return; }
    if (this.busy()) return;
    const root = this.panel('RIFT ISLAND');
    root.isMenu = true;
    const bw = 200, bx = W / 2 - bw / 2;
    root.add(button(this, bx, 88, bw, 22, 'Back to the island', () => this.closeOverlay(), { fill: 0x1f6b3a, hover: 0x2f8f52 }));
    root.add(button(this, bx, 118, bw, 20, 'Change hero', () => this.scene.start('Menu', { pickHero: true })));
    root.add(button(this, bx, 146, bw, 20, 'Join a room with a code', () => this.scene.start('Lobby', { role: 'join' }), { stroke: 0x7df0ff, color: '#7df0ff' }));
    root.add(button(this, bx, 174, bw, 20, 'Main menu', () => this.scene.start('Menu')));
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
      if (m.t > 1) { m.t = 0; m.ox = rand(-12, 12); }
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

    if (!this.busy() && time - (this.closedAt || 0) > 200) this.walk(dt);

    // Draw order by feet (the ground and shadows stay first).
    const list = this.layer.list;
    for (let i = 3; i < list.length; i++) {
      const o = list[i];
      let j = i - 1;
      while (j >= 2 && list[j].y > o.y) { list[j + 1] = list[j]; j--; }
      list[j + 1] = o;
    }

    const npc = this.npcs.find(n => this.near(n, 24));
    const sign = !npc && this.signs.find(s => this.near(s, 20));
    const gate = this.portals.find(pt => Math.abs(this.px - pt.cx) < 30 && this.py > pt.base - 10 && this.py < pt.base + 40);
    this.hint.setText(npc ? `SPACE: talk to ${npc.def.name}` : sign ? `SPACE: read the ${sign.name.toLowerCase()}`
      : gate ? (gate.meta ? (GATE_COLOR[gate.id] ? `${GATE_COLOR[gate.id]} gate: ` : '') + gate.meta.title : this.stream.length ? 'Violet gate: the Timestream, every other chapter' : 'The sealed gate') : 'Explore the island, or step into a portal');
    this.moveCamera();
  }

  walk(dt) {
    const step = SPEED * dt / 1000, k = this.keys;
    let dx = (k.RIGHT.isDown || k.D.isDown ? 1 : 0) - (k.LEFT.isDown || k.A.isDown ? 1 : 0);
    let dy = (k.DOWN.isDown || k.S.isDown ? 1 : 0) - (k.UP.isDown || k.W.isDown ? 1 : 0);
    if (!dx && !dy) {
      const p = this.input.activePointer;
      if (p.primaryDown && p.worldY > 16 && p.worldY < H - 15) {
        const tx = p.worldX / Z + this.camX - this.px, ty = p.worldY / Z + this.camY - (this.py - 6);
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
      this.player.setTexture(this.sheet8, heroFrame(this.dir8, this.walkT)).setPosition(snap(this.px, Z), snap(this.py, Z));
    } else {
      if (dx) this.player.setFlipX(dx < 0);
      const fr = moving && Math.floor(this.walkT / 150) % 2 === 1;
      this.player.setTexture(this.frame(this.heroKey, fr, this.faceUp));
      this.player.setPosition(snap(this.px, Z), snap(this.py, Z) - (fr ? 1 : 0));
    }
    this.playerSh.setPosition(snap(this.px, Z), snap(this.py, Z) - 1);
    const me = this.player;
    this.through.setTexture(me.texture.key, me.frame.name).setPosition(me.x, me.y).setFlipX(me.flipX).setAlpha(0.4);

    // Step into a portal's mouth. You have to walk out and back in to use it again.
    for (const pt of this.portals) {
      const inside = Math.abs(this.px - pt.cx) < 11 && this.py > pt.base - 12 && this.py < pt.base + 3;
      if (inside && pt.armed && !this.busy()) { pt.armed = false; this.enterPortal(pt); }
      if (!inside && Math.hypot(this.px - pt.cx, this.py - pt.base) > 18) pt.armed = true;
    }
  }
}

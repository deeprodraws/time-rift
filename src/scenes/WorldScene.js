// The overworld: several connected areas to explore before the boss fight.
//
//  - Talk to people. What they say depends on what you have done so far, and
//    some of them give quests or test you with a question.
//  - Collect time shards (each one is a short scroll of notes). Enough shards
//    open the rift gate, which leads to the boss.
//  - Rift wisps wander the map. Touch one and you get a question; beat it and
//    the team starts the boss fight with combo already charged.
//  - J opens the journal (quests and the scrolls you have read).
//  - Progress is saved in this browser as you play.
//
// Everything comes from the "world" block of the chapter JSON; README.md
// documents the format. Tile characters are listed in core/tiles.js, and
// these place things on a map:
//   @ start   * time shard   w rift wisp   G rift gate   c crane   k koi
//   plus any character named in the area's npcs / items / props / exits.
//
// Started with the same config BattleScene takes, and hands it on with startCombo added.

import { addIndoorStep } from '../core/indoor.js';
import { testOn } from '../core/testmode.js';
import { W, H } from '../config.js';
import { fitCamera, snap } from '../core/pixel.js';
import { txt, button, burst, floatText, fitHint, drawOnce, drawBoard } from '../core/ui.js';
import { DialogBox } from '../core/dialog.js';
import { paintMap, tilesFor, TILE } from '../core/tiles.js';
import { music } from '../core/music.js';
import { makePerson } from '../core/people.js';
import { isEcho, hover } from '../core/ghost.js';
import { heroKey } from '../core/skin.js';
import { updateDoors } from '../core/doors.js';
import { updatePlaques, readPlaque, nearPlaque } from '../core/plaques.js';
import { Guide } from '../core/guide.js';
import { Travel } from '../core/travel/index.js';
import { keptMap } from '../core/mapkeep.js';

// Chapters 16 to 21 lay their own ground in every area that has these settings, so the shared one is not painted there.
const OWN_GROUND = ['c16', 'c17', 'c18', 'c19', 'c20', 'c21'];
import { dirOf, heroFrame, sheetFor, DIR_SOUTH } from '../core/heroanim.js';
import { goHome } from '../core/launch.js';
import { sfx } from '../core/sfx.js';
import { loadSave, storeSave, clearSave, saveId } from '../core/save.js';
import { QuestionDeck } from '../data/QuestionDeck.js';
import { makeChoices } from '../data/choices.js';
import { WorldPeers } from '../net/WorldPeers.js';
import { clamp, shuffle, rand, pick } from '../core/util.js';
import { attachEchoes } from '../core/echoes.js';
import { attachWorld, progressHook, openCodex } from '../progress/index.js';

const SPEED = 78;
const WISP_SPEED = 24;
const COMBO_PER_WISP = 12;
const COMBO_CAP = 60;
const QUIZ_KINDS = ['vocab', 'cause', 'region', 'timeline'];
const RIPPLES = ['era', 'ming', 'plague', 'shift'];   // act.mod names that move a place to a later time
const TIME_JUMP = /\b(rift|tear)\b|in time|years|centur/i;   // travel cards that cross time

export default class WorldScene extends Phaser.Scene {
  constructor() { super('World'); }

  init(cfg) {
    this.cfg = cfg;
    // This scene object is reused for every chapter. A chapter may have swapped in its own
    // refresh or save on the last visit, so put the real ones back before starting again.
    for (const k of Object.keys(this)) {
      if (typeof this[k] === 'function' && typeof Object.getPrototypeOf(this)[k] === 'function') delete this[k];
    }
  }

  // A chapter can bring its own pictures (painted areas, sprite sheets): world.assets
  // is { key: path } and world.sheets is { key: { file, w, h } }. Loaded once.
  preload() {
    const world = this.cfg.chapter.world || {};
    Object.entries(world.assets || {}).forEach(([k, f]) => { if (!this.textures.exists(k)) this.load.image(k, f); });
    Object.entries(world.sheets || {}).forEach(([k, sh]) => { if (!this.textures.exists(k)) this.load.spritesheet(k, sh.file, { frameWidth: sh.w, frameHeight: sh.h }); });
  }

  create() {
    // A chapter with its own overworld scene (world.scene) plays there instead.
    const own = this.cfg.chapter.world && this.cfg.chapter.world.scene;
    if (own && own !== this.scene.key) { this.scene.start(own, this.cfg); return; }
    fitCamera(this);
    this.guide = new Guide(this);    // gold arrow to the next quest step (steps with "go")
    const chapter = this.cfg.chapter;
    const world = chapter.world;
    this.chapter = chapter;
    this.world = world;
    addIndoorStep(world, +(/^ch(\d+)/.exec(chapter.id || '') || [])[1]);    // quest steps inside buildings (core/indoor.js)
    this.need = world.shardsNeeded || 5;
    this.Z = world.zoom || 1.5;                 // how far the map is zoomed in
    this.VW = W / this.Z; this.VH = H / this.Z;
    this.quiz = null;
    this.overlay = null;      // journal or the continue / start over prompt
    this.invuln = 0;
    this.leaving = false;
    this.fresh = false;
    this.layer = this.topLayer = this.ground = this.banner = null;   // the scene object is reused between visits
    this.deck = new QuestionDeck(chapter.vocab);
    this.myCls = this.cfg.players.find(p => p.id === this.cfg.localPlayerId).cls;
    this.heroKey = heroKey(this, this.myCls, this.cfg.players.find(p => p.id === this.cfg.localPlayerId).tone);
    this.mod = chapter.mod ? new chapter.mod(this) : null;   // a chapter's own look and gameplay, if it has one

    // A chapter's own cast: world.cast is { key: person description } (see core/people.js).
    Object.entries(world.cast || {}).forEach(([k, o]) => makePerson(this, k, o));

    // A chapter scene that played part of the story (the ch4 river march) hands
    // the state back in cfg.resume, so it survives even where storage is blocked.
    this.saveKey = saveId(chapter.id, this.cfg.room);
    const saved = this.cfg.resume || (this.cfg.fresh ? null : loadSave(this.saveKey));
    if (this.cfg.resume) this.cfg = { ...this.cfg, resume: null };
    this.state = saved || { area: world.start, x: null, y: null, flags: {}, taken: {}, shards: 0, charge: 0, notes: [] };
    // A chapter with a sea (world.sea) keeps the player on its sailing scene between towns.
    const arrive = this.cfg.arrive;
    if (arrive) { this.state.area = arrive.area; this.state.atSea = 0; this.cfg = { ...this.cfg, arrive: null }; }
    else if (world.sea && this.state.atSea) { this.scene.start(world.sea.scene, this.cfg); return; }
    if (!world.areas[this.state.area]) this.state.area = world.start;

    // HUD: fixed on screen, above everything in the map.
    this.add.rectangle(0, 0, W, 16, 0x000000, 0.72).setOrigin(0).setDepth(100);
    this.areaText = txt(this, 4, 0, '', { color: '#c9b8ff' }).setDepth(101);
    this.shardText = txt(this, W / 2, 0, '', { ox: 0.5, color: '#7df0ff' }).setDepth(101);
    this.chargeText = txt(this, W - 4, 0, '', { ox: 1, color: '#ffd75e' }).setDepth(101);
    this.add.rectangle(0, H - 15, W, 15, 0x000000, 0.72).setOrigin(0).setDepth(100);
    this.hint = drawOnce(this, txt(this, 6, H - 16, '', { color: '#ffffff' }).setDepth(101));
    const jb = txt(this, W - 4, H - 16, '[J] Journal', { ox: 1, color: '#ffd75e' }).setDepth(101);
    jb.setInteractive({ useHandCursor: true }).on('pointerdown', () => this.toggleJournal());
    fitHint(this, this.hint, jb);
    this.cameras.main.setBackgroundColor('#0d0a12');
    this.tintRect = this.add.rectangle(0, 16, W, H - 31, 0x000000, 0).setOrigin(0).setDepth(70);
    this.add.image(0, 0, 'vignette').setOrigin(0).setDisplaySize(W, H).setDepth(71);   // darker corners pull the eye in
    this.ambient = this.add.container(0, 0).setDepth(60);
    this.motes = [];

    this.dialog = new DialogBox(this, { y: H - 100, h: 82 });
    this.keys = this.input.keyboard.addKeys('W,A,S,D,UP,DOWN,LEFT,RIGHT');
    this.input.keyboard.on('keydown-SPACE', () => this.interact());
    this.input.keyboard.on('keydown-ENTER', () => this.interact());
    this.input.keyboard.on('keydown-J', () => this.toggleJournal());
    this.input.keyboard.on('keydown-ESC', () => this.toggleJournal());
    this.input.keyboard.on('keydown', ev => { if (ev.key >= '1' && ev.key <= '4') this.answer(Number(ev.key) - 1); });
    this.travelling = new Travel(this, { rides: !this.ownRides });   // dash, roads, rides and Rift Anchors
    this.time.addEvent({ delay: 650, loop: true, callback: () => this.shimmer() });
    this.time.addEvent({ delay: 4000, loop: true, callback: () => this.save() });
    this.events.once('shutdown', () => { if (!this.leaving) this.save(); });

    // A chapter's own gameplay code as plain functions (world.module, for example src/chapters/ch4/mod.js).
    this.code = chapter.code || null;
    if (this.code && this.code.create) this.code.create(this);
    attachEchoes(this);  // people who forgot part of their story (data/echoes)
    attachWorld(this);   // Codex and hidden discoveries (src/progress)

    // Playing in a multiplayer room: show the others and share the rift gate.
    this.peers = null;
    try { if (this.cfg.room) this.peers = new WorldPeers(this); } catch (err) { console.error('Open-world multiplayer:', err); }

    music.play(world.music || 'world');
    this.cameras.main.fadeIn(400, 0, 0, 0);
    if (arrive) { this.enterArea(this.state.area, null, arrive.at); return; }
    this.enterArea(this.state.area, saved && saved.x != null ? { x: saved.x, y: saved.y } : null);
    if (saved && !(this.cfg.room && this.cfg.room.guest)) this.askContinue();   // the host decides for a room
    else if (world.intro) this.dialog.say([{ name: world.name, text: world.intro }]);
  }

  // ---------- state ----------

  save() {
    if (this.fresh || this.cfg.trial) return;   // trial: a test visit, never saved
    this.state.x = Math.round(this.px);
    this.state.y = Math.round(this.py);
    storeSave(this.saveKey, this.state);
  }

  // conds: ["flag", "!flag", "count>=3", "shards>=6"]. All must hold.
  ok(conds) {
    if (!conds) return true;
    return (Array.isArray(conds) ? conds : [conds]).every(c => {
      const m = /^(\w+)(>=|<)(\d+)$/.exec(c);   // "count>=3" or "count<3"
      if (m) return m[2] === '<' ? this.value(m[1]) < Number(m[3]) : this.value(m[1]) >= Number(m[3]);
      return c[0] === '!' ? !this.value(c.slice(1)) : !!this.value(c);
    });
  }

  value(name) { return name === 'shards' ? this.state.shards : (this.state.flags[name] || 0); }

  // act: { set: [flags], add: { counter: n }, shards: n, charge: n, note: "text" }
  apply(act) {
    if (!act) return;
    const s = this.state;
    (act.set || []).forEach(f => { s.flags[f] = 1; });
    (act.clear || []).forEach(f => { delete s.flags[f]; });
    Object.keys(act.add || {}).forEach(k => { s.flags[k] = (s.flags[k] || 0) + act.add[k]; });
    if (act.note && !s.notes.includes(act.note)) s.notes.push(act.note);
    const won = act.shards ? this.countShards(act) : 0;
    if (won) {
      sfx.play(s.shards >= this.need && s.shards - won < this.need ? 'riftStirs' : 'shard');
      burst(this, this.sx(this.px), this.sy(this.py - 10), 0x7df0ff, 12, 30);
      floatText(this, this.sx(this.px), this.sy(this.py - 22), `Time shard +${won}`, '#7df0ff');
    }
    if (act.fx) { this.cameras.main.shake(900, 0.008); this.cameras.main.flash(300, 255, 236, 190); sfx.play(RIPPLES.includes(act.mod) ? 'eraWhoosh' : 'phase'); }
    if (act.charge) s.charge = Math.min(COMBO_CAP, s.charge + act.charge);
    if (act.mod && this.mod) this.mod.action(act.mod, act);
    if (act.mod && this.code && this.code.act) this.code.act(this, act.mod);
    this.refresh();
    this.save();
  }

  // Add an act's shards. `got` remembers where each one came from, so that in a
  // multiplayer room nothing is counted twice (see net/WorldPeers.js).
  countShards(act) {
    const s = this.state, from = act.src || 'act:' + ((act.set || []).join('+') || act.note || 'shards');
    s.got = s.got || {};
    const owed = (s.team && s.team[from]) || 0;   // already handed to us by a teammate
    const won = Math.max(0, act.shards - owed);
    if (owed) s.team[from] = Math.max(0, owed - act.shards);
    s.shards += won;
    if (won) s.got[from] = (s.got[from] || 0) + won;
    return won;
  }

  // ---------- areas ----------

  enterArea(id, pos, fromExit) {
    const area = this.world.areas[id];
    if (this.layer && this.area && this.travelling) this.travelling.leave();   // a small picture for the anchor map
    this.area = area;
    this.state.area = id;
    this.rows = area.map;
    this.indoor = !!area.indoor;
    this.tiles = (this.mod && this.mod.tilesFor) ? this.mod.tilesFor(this.indoor) : this.tileSet(this.indoor);
    if (this.layer) this.layer.destroy(true);
    if (this.topLayer) this.topLayer.destroy(true);

    // A door is an exit that is painted as some tile ("as"): you walk into it.
    const exits = area.exits || {};
    const painted = this.rows.map(row => row.replace(/./g, ch => (exits[ch] && exits[ch].as) || ch));

    // Map: pre-painted pictures inside layers we slide around as the "camera".
    // A painted area (area.image) brings its own pictures: key, key + '_b' (water
    // one step along, optional) and key + '_top' (drawn over the characters, optional).
    this.groundKey = area.image || this.blankGround(id) || 'worldmap';
    if (this.groundKey !== 'worldmap') {
      const cols = Math.max(...this.rows.map(r => r.length)), rows = this.rows.length;
      this.map = { width: cols * TILE, height: rows * TILE, cols, rows };
    } else {
      const own = !this.indoor && this.code && this.code.enterArea && OWN_GROUND.some(k => area[k]);
      this.map = own ? paintMap(this, 'worldmap', painted, { topOnly: true })
        : keptMap(this, 'worldmap', this.mapSig(painted), () => (this.mod && this.mod.paintMap
          ? this.mod.paintMap(this, 'worldmap', painted, { indoor: this.indoor, style: area.style }) : this.paintArea(painted, area)));
    }
    this.layer = this.add.container(0, 0).setScale(this.Z);
    this.ground = this.add.image(0, 0, this.groundKey).setOrigin(0);
    this.layer.add(this.ground);
    this.shadows = this.add.container(0, 0);     // everything that walks or floats throws one
    this.layer.add(this.shadows);
    this.topLayer = this.add.container(0, 0).setDepth(50).setScale(this.Z);
    if (this.textures.exists(this.groundKey + '_top')) this.topLayer.add(this.add.image(0, 0, this.groundKey + '_top').setOrigin(0));
    this.waterFrame = 0;

    this.npcs = [];
    this.walkers = [];
    this.shards = [];
    this.wisps = [];
    this.items = [];
    this.props = [];
    this.exits = {};
    this.gate = null;
    this.solid = new Set();   // extra blocked tiles (solid props)
    let start = null;
    const scrolls = area.scrolls || [];
    let shardNo = 0;
    this.rows.forEach((row, ty) => {
      for (let tx = 0; tx < row.length; tx++) {
        const ch = row[tx];
        if (this.tiles.chars.has(ch)) continue;
        const x = tx * TILE + 8, y = ty * TILE + 14;
        const eid = `${id}:${tx},${ty}`;
        if (ch === '@') start = { x, y };
        else if (ch === '*') {
          const text = scrolls[shardNo++];
          if (this.state.taken[eid]) continue;
          const img = this.add.image(x, y - 3, 'shard').setOrigin(0.5, 1);
          this.tweens.add({ targets: img, y: y - 7, duration: 700, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
          const sh = this.shadow(x, y, 'shadow_s'), glow = this.add.image(x, y - 6, 'glow').setScale(0.6);
          this.shadows.add(glow);
          this.tweens.add({ targets: glow, alpha: 0.4, duration: 700, yoyo: true, repeat: -1 });
          this.shards.push({ img, x, y, text, eid, sh, glow });
          this.layer.add(img);
        } else if (ch === 'w') {
          if (this.state.taken[eid]) continue;
          const img = this.add.image(x, y, 'wisp').setOrigin(0.5, 1);
          this.wisps.push({ img, x, y, vx: 0, vy: 0, think: 0, eid, sh: this.shadow(x, y, 'shadow_s') });
          this.layer.add(img);
        } else if (ch === 'G') {
          this.gate = { x, y, img: this.add.image(x, y + 2, 'gate').setOrigin(0.5, 1).setAlpha(0.45) };
          this.tweens.add({ targets: this.gate.img, scaleX: 0.86, duration: 900, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
          this.layer.add(this.gate.img);
        } else if (area.exits && area.exits[ch]) {
          (this.exits[ch] = this.exits[ch] || []).push({ tx, ty, x, y });
        } else if (area.npcs && area.npcs[ch]) {
          const def = area.npcs[ch];
          const img = this.add.image(x, y, this.textures.exists(def.sprite) ? def.sprite : 'healer').setOrigin(0.5, 1);
          const mark = txt(this, x, y - 34, '!', { ox: 0.5, color: '#ffd75e', title: true });
          const npc = { key: ch, def, img, mark, x, y, home: { x, y }, wait: rand(500, 2500), goal: null, t: 0, sh: def.sprite === 'sign' ? null : this.shadow(x, y) };
          img.setInteractive({ useHandCursor: true }).on('pointerdown', () => { if (this.near(npc, 34)) this.talk(npc); });
          this.npcs.push(npc);
          this.layer.add(img);
          this.topLayer.add(mark);
        } else if (area.items && area.items[ch]) {
          if (this.state.taken[eid]) continue;
          const def = area.items[ch];
          const img = this.add.image(x, y - 2, def.sprite).setOrigin(0.5, 1);
          this.tweens.add({ targets: img, y: y - 5, duration: 600, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
          this.items.push({ def, img, x, y, eid, sh: this.shadow(x, y, 'shadow_s') });
          this.layer.add(img);
        } else if (area.props && area.props[ch]) {
          const img = this.add.image(x, ty * TILE + 16, area.props[ch].sprite).setOrigin(0.5, 1);
          this.props.push({ def: area.props[ch], img });
          if (area.props[ch].solid) this.solid.add(tx + ',' + ty);
          this.layer.add(img);
        } else if (ch === 'c') {
          const img = this.add.image(x, y, 'crane').setOrigin(0.5, 1).setFlipX(tx % 2 === 0);
          this.tweens.add({ targets: img, y: y - 1, duration: 1400, yoyo: true, repeat: -1, ease: 'Sine.easeInOut', delay: tx * 90 });
          this.layer.add(img);
        } else if (ch === 'k') {
          const img = this.add.image(x - 9, y - 6, 'koi').setAlpha(0.9);
          this.tweens.add({ targets: img, x: x + 9, duration: 2600 + (tx % 3) * 500, yoyo: true, repeat: -1, ease: 'Sine.easeInOut', onYoyo: () => img.setFlipX(true), onRepeat: () => img.setFlipX(false) });
          this.layer.add(img);
        }
      }
    });

    // Where the player appears: a saved spot, the far side of an exit, or the start mark.
    let at = pos || start || { x: 40, y: 40 };
    if (fromExit && this.exits[fromExit]) {
      const e = this.exits[fromExit][Math.floor(this.exits[fromExit].length / 2)];
      const door = exits[fromExit];
      // Step clear of the way you came in: off a map edge, out of a doorway.
      let dx = e.tx === 0 ? 1 : e.tx >= this.map.cols - 1 ? -1 : 0;
      let dy = e.ty === 0 ? 1 : e.ty >= this.map.rows - 1 ? -1 : 0;
      if (door.step) [dx, dy] = door.step; else if (door.as) { dx = 0; dy = this.indoor ? -1 : 1; }
      at = { x: e.x + dx * TILE, y: e.y + dy * TILE };
    }
    this.px = at.x;
    this.py = at.y;
    this.exitArmed = false;
    this.gateArmed = false;
    this.walkT = 0;
    this.faceUp = !!(fromExit && this.indoor);
    this.player = this.add.image(this.px, this.py, this.heroKey).setOrigin(0.5, 1);
    this.sheet8 = sheetFor(this, this.heroKey);
    this.dir8 = this.faceUp ? 6 : DIR_SOUTH;
    if (this.sheet8) this.player.setTexture(this.sheet8, heroFrame(this.dir8, 0));
    this.playerSh = this.shadow(this.px, this.py);
    this.layer.add(this.player);
    // A faint second copy above the roofs, so a building never swallows the hero.
    this.through = this.add.image(this.px, this.py, this.heroKey).setOrigin(0.5, 1).setAlpha(0);
    this.topLayer.add(this.through);

    // People and animals who just go about their day along a path.
    (area.walkers || []).forEach((def, i) => {
      const pts = def.path.map(([tx, ty]) => ({ x: tx * TILE + 8, y: ty * TILE + 14 }));
      const img = this.add.image(pts[0].x, pts[0].y, def.sprite).setOrigin(0.5, 1);
      this.layer.add(img);
      const big = img.width > 22, small = img.width < 15;
      this.walkers.push({ def, img, pts, x: pts[0].x, y: pts[0].y, to: 1, dir: 1, wait: i * 400, t: i * 90, up: false, sh: this.shadow(pts[0].x, pts[0].y, big ? 'shadow_l' : small ? 'shadow_s' : 'shadow') });
    });

    // Cloud shadows sliding over the land.
    this.clouds = [];
    if (!this.indoor && area.clouds !== false) {
      for (let i = 0; i < 3; i++) {
        const c = { img: this.add.image(0, 0, 'cloud').setScale(1.5 + i * 0.5, 1.3 + i * 0.35), x: rand(0, this.map.width), y: rand(0, this.map.height) };
        this.topLayer.add(c.img);
        this.clouds.push(c);
      }
    }

    this.areaText.setText(area.name);
    const tint = area.tint || [0, 0];
    this.tintRect.setFillStyle(tint[0], tint[1]);
    this.buildAmbient(this.indoor ? null : area.ambient);
    this.buildBirds(area.birds);
    if (this.code && this.code.enterArea) this.code.enterArea(this, id);
    this.refresh();
    this.moveCamera();
    this.showBanner(area);
    if (area.enter) this.apply(area.enter);
    if (this.mod) this.mod.enterArea(id, area, fromExit);
    if (this.groundKey === 'worldmap' && this.ground.width === 1) {      // it brought no ground after all
      this.paintArea(painted, area);
      this.ground.setTexture('worldmap');
    }
    this.save();
  }

  // A chapter's own overworld scene can swap in its own tiles by overriding these two.
  tileSet(indoor) { return tilesFor(indoor); }
  // An area whose whole ground is laid later (core/worldkit.js) names an empty picture here, so no map is painted under it.
  blankGround(id) { return null; }
  // Everything the painted map depends on.
  mapSig(rows) { const a = this.area; return JSON.stringify([this.chapter.id, this.state.area, this.indoor, a.style, a.look, a.era, rows]); }

  paintArea(rows, area) { return paintMap(this, 'worldmap', rows, { indoor: this.indoor, style: area.style }); }

  showBanner(area) {
    if (this.banner) this.banner.destroy(true);
    const c = this.add.container(0, 0).setDepth(90).setAlpha(0);
    // A slim plate tucked under the top bars, so it does not cover the people or the first lines of talk.
    const plate = this.add.rectangle(W / 2, 47, 240, 28, 0x000000, 0.7).setStrokeStyle(1, 0xe8b84a);
    const name = txt(this, W / 2, 41, area.name, { title: true, size: 8, ox: 0.5, oy: 0.5, color: '#ffd75e' });
    const sub = txt(this, W / 2, 53, area.sub || '', { ox: 0.5, oy: 0.5, color: '#f3ecdc' });
    plate.setSize(Math.max(240, name.width + 16, sub.width + 16), 28).setOrigin(0.5);
    c.add([plate, name, sub]);
    this.banner = c;
    this.tweens.add({ targets: c, alpha: 1, duration: 400, hold: 2200, yoyo: true, onComplete: () => { c.destroy(true); if (this.banner === c) this.banner = null; } });
  }

  shadow(x, y, key = 'shadow') {
    const s = this.add.image(x, y - 1, key);
    this.shadows.add(s);
    return s;
  }

  buildAmbient(kind) {
    this.ambient.removeAll(true);
    this.motes = [];
    this.ambientKind = kind;
    const n = { petals: 12, leaves: 9, rain: 46, fireflies: 9, dust: 14, smoke: 12 }[kind] || 0;
    for (let i = 0; i < n; i++) {
      const m = { x: rand(0, W), y: rand(16, H - 16), ph: rand(0, 6.28) };
      if (kind === 'rain') { m.img = this.add.rectangle(0, 0, 1, 4 + (i % 3) * 2, 0xd6e8f6, 0.6); m.vx = -70; m.vy = rand(240, 300); }
      else if (kind === 'fireflies') { m.img = this.add.rectangle(0, 0, 1, 1, 0xfff3a0); m.vx = rand(-6, 6); m.vy = rand(-5, 5); }
      else if (kind === 'dust') { m.img = this.add.rectangle(0, 0, i % 4 ? 1 : 2, 1, [0xe9d7a8, 0xd3ba82, 0xf6ead0][i % 3], 0.8); m.vx = rand(-46, -20); m.vy = rand(-3, 5); }
      else if (kind === 'smoke') { m.img = this.add.rectangle(0, 0, 3 + (i % 3) * 2, 3 + (i % 2) * 2, [0xd8d8d8, 0xb0b0b0, 0xf0e8d0][i % 3], 0.22); m.vx = rand(-16, -5); m.vy = rand(-16, -6); }
      else {
        const cols = kind === 'petals' ? [0xffd9e6, 0xf4a9c6, 0xffffff] : [0xf39a48, 0xd9532b, 0xe8b84a];
        m.img = this.add.rectangle(0, 0, 2, i % 3 ? 1 : 2, cols[i % 3], 0.95); m.vx = rand(-22, -8); m.vy = rand(9, 22);
      }
      this.ambient.add(m.img);
      this.motes.push(m);
    }
  }

  // A bird or two crossing the map now and then. They belong to the place, not
  // the screen: they fly over the land (with a shadow) and stay put as you walk.
  buildBirds(def) {
    this.birds = [];
    if (!def || this.indoor) return;
    for (let i = 0; i < Math.min(2, def.n || 2); i++) {
      const img = this.add.image(0, 0, def.sprite).setVisible(false);
      const sh = this.shadow(0, 0, 'shadow_s').setVisible(false);
      this.topLayer.add(img);
      this.birds.push({ img, sh, key: def.sprite, x: 0, y: 0, vx: 0, ph: rand(0, 6.28), wait: 1500 + i * 6000 });
    }
  }

  // The picture of a character: standing or mid-step, facing you or walking away.
  frame(key, step, up) {
    if (this.textures.exists(key + '_a')) return key + (step ? '_b' : '_a');   // an animal with its own walking pictures
    const k = key + (up ? (step ? '_uw' : '_u') : (step ? '_w' : ''));
    return this.textures.exists(k) ? k : (step && this.textures.exists(key + '_w') ? key + '_w' : key);
  }

  sx(x) { return (x - this.camX) * this.Z; }
  sy(y) { return (y - this.camY) * this.Z; }

  shimmer() {
    if (!this.ground) return;
    if (!this.textures.exists(this.groundKey + '_b')) return;
    this.waterFrame = 1 - this.waterFrame;
    this.ground.setTexture(this.waterFrame ? this.groundKey + '_b' : this.groundKey);
  }

  travel(ch) {
    const def = this.area.exits[ch];
    if (!this.ok(def.if)) {
      this.dialog.say([{ name: def.name || 'The road', text: def.locked || 'You cannot go this way yet.' }]);
      return;
    }
    this.leaving = true;
    sfx.play(def.rift || TIME_JUMP.test(def.travel || '') ? 'eraWhoosh' : def.as ? 'door' : 'exit');
    const cam = this.cameras.main;
    cam.fadeOut(350, 0, 0, 0);
    if (def.scene) {   // out of the overworld, to another scene of this chapter (a sea to sail)
      this.state.from = this.state.area;
      this.save();
      cam.once('camerafadeoutcomplete', () => this.scene.start(def.scene, { ...this.cfg, from: this.state.area }));
      return;
    }
    cam.once('camerafadeoutcomplete', () => {
      const arrive = () => {
        if (this.peers && this.peers.going) return;   // a friend started the boss fight meanwhile
        this.enterArea(def.to, null, def.at);
        this.leaving = false;
        cam.fadeIn(350, 0, 0, 0);
      };
      if (!def.travel) { arrive(); return; }
      // A short "journey" card between distant places.
      cam.fadeIn(1, 0, 0, 0);
      const card = this.add.container(0, 0).setDepth(500);
      card.add(this.add.rectangle(0, 0, W, H, 0x000000).setOrigin(0));
      card.add(txt(this, W / 2, H / 2, def.travel, { ox: 0.5, oy: 0.5, wrap: 340, align: 'center', color: '#f3ecdc' }));
      this.time.delayedCall(2600, () => { card.destroy(true); arrive(); });
    });
  }

  // ---------- helpers ----------

  blockedAt(x, y) {
    const row = this.rows[Math.floor(y / TILE)];
    if (!row) return true;
    const tx = Math.floor(x / TILE);
    const ch = row[tx];
    return ch === undefined || this.tiles.blocked(ch) || this.solid.has(tx + ',' + Math.floor(y / TILE));
  }

  // Can something with its feet at (x, y) stand there?
  free(x, y) {
    return !this.blockedAt(x - 4, y - 6) && !this.blockedAt(x + 4, y - 6) && !this.blockedAt(x - 4, y - 1) && !this.blockedAt(x + 4, y - 1);
  }

  // People are solid, but you can always step away from one.
  canStep(x, y) {
    if (!this.free(x, y)) return false;
    return !this.npcs.some(n => {
      const d = Math.hypot(n.x - x, n.y - y);
      return d < 9 && d < Math.hypot(n.x - this.px, n.y - this.py);
    });
  }

  near(o, dist) { return Math.hypot(o.x - this.px, o.y - this.py) < dist; }

  tileAt(x, y) { const row = this.rows[Math.floor((y - 3) / TILE)]; return row ? row[Math.floor(x / TILE)] : undefined; }

  // First matching entry of a person's "talk" list, else their plain lines.
  pickTalk(npc) {
    return (npc.def.talk || []).find(t => this.ok(t.if)) || { lines: npc.def.lines || ['...'] };
  }

  goal() {
    for (const q of this.world.quests || []) {
      if (q.start && !this.ok(q.start)) continue;
      const step = q.steps.find(s => !this.ok(s.done));
      // A step can say what to do once its task is finished early ("then"), so the
      // goal never asks for something that is already done.
      if (step) return step.then && (step.where || []).some(w => w.until && this.ok(w.until)) ? step.then : step.text;
    }
    return this.state.shards >= this.need ? `Enter the rift at ${this.world.gateAt || 'the gate'}` : 'Explore, and find more time shards';
  }

  // Redraw everything that depends on progress.
  refresh() {
    const s = this.state;
    const open = s.shards >= this.need;
    this.shardText.setText(open ? 'The rift is OPEN' : `Time shards ${s.shards}/${this.need}`);
    this.chargeText.setText(s.charge ? `Combo +${s.charge}%` : '');
    if (this.gate) this.gate.img.setAlpha(open ? 1 : 0.45);
    this.npcs.forEach(n => n.mark.setVisible(!!this.pickTalk(n).mark));
    this.items.forEach(it => { it.img.setVisible(this.ok(it.def.if)); it.sh.setVisible(it.img.visible); });
    this.props.forEach(p => {
      const alt = p.def.alt && this.ok(p.def.alt.if);
      p.img.setTexture(alt ? p.def.alt.sprite : p.def.sprite);
    });
    this.walkers.forEach(w => { w.img.setVisible(this.ok(w.def.if)); w.sh.setVisible(w.img.visible); });
    this.goalText = this.goal();
    this.guide.refresh();
  }

  moveCamera() {
    // The HUD bars cover a strip at the top and bottom, so let the map scroll out from under them.
    const Z = this.Z, top = 16 / Z, bot = 15 / Z;
    // A room smaller than the screen sits in the middle of it.
    const mw = this.map.width, mh = this.map.height;
    const cx = mw <= this.VW ? (mw - this.VW) / 2 : clamp(this.snap(this.px) - this.VW / 2, 0, mw - this.VW);
    const cy = mh <= this.VH - top - bot ? (mh - this.VH) / 2 : clamp(this.snap(this.py) - 8 - this.VH / 2, -top, mh - this.VH + bot);
    this.camX = cx;
    this.camY = cy;
    const x = -snap(cx * Z, 1), y = -snap(cy * Z, 1);
    this.layer.setPosition(x, y);
    this.topLayer.setPosition(x, y);
  }

  // a map position on the same grid the camera moves on
  snap(v) { return snap(v, this.Z); }

  busy() { return this.dialog.active || this.dialog.justClosed || !!this.quiz || !!this.overlay || this.leaving || !!(this.mod && this.mod.busy()); }

  // ---------- people ----------

  interact() {
    if (this.busy()) return;
    const npc = this.npcs.find(n => this.near(n, 24));
    if (npc) { this.talk(npc); return; }
    const plaque = nearPlaque(this);
    if (plaque) { readPlaque(this, plaque); return; }
    this.travelling.interact();
  }

  talk(npc) {
    if (this.busy()) return;
    sfx.play('talk');
    const t = this.pickTalk(npc);
    const name = npc.def.name;
    const say = (lines, then) => {
      if (lines && lines.length) this.dialog.say(lines.map(text => ({ name, text })), then);
      else if (then) then();
    };
    say(t.lines, () => {
      if (!t.quiz) {
        this.apply(t.do);
        // "more": they go straight on to the next thing they have to say
        if (t.more) this.time.delayedCall(260, () => { if (!this.busy() && this.pickTalk(npc) !== t) this.talk(npc); });
        return;
      }
      // A test: every question must be right.
      let left = t.quiz.count || 1, wrong = 0;
      const next = () => this.ask(this.makeQuestion(t.quiz.kind, name), ok => {
        if (!ok) wrong++;
        if (--left > 0) { next(); return; }
        const res = wrong ? t.quiz.lose : t.quiz.win;
        say(res && res.lines, () => this.apply(res && res.do));
      });
      next();
    });
  }

  // ---------- pickups and the gate ----------

  collect(shard) {
    this.shards.splice(this.shards.indexOf(shard), 1);
    shard.img.destroy(); shard.sh.destroy(); shard.glow.destroy();
    this.state.taken[shard.eid] = 1;
    this.apply({ shards: 1, note: shard.text, src: shard.eid });
    const s = this.state;
    const pages = [];
    if (shard.text) pages.push({ name: `Time shard ${s.shards}/${this.need}`, text: shard.text });
    if (s.shards === this.need) pages.push({ name: 'The rift stirs', text: `You have enough shards. The rift at ${this.world.gateAt || 'the gate'} will open for you. Step in when you are ready for the boss.` });
    if (pages.length) this.dialog.say(pages);
  }

  takeItem(it) {
    this.items.splice(this.items.indexOf(it), 1);
    it.img.destroy(); it.sh.destroy();
    this.state.taken[it.eid] = 1;
    if (!RIPPLES.includes(it.def.do && it.def.do.mod)) sfx.play('pickup');   // a ripple has its own sound
    burst(this, this.sx(it.x), this.sy(it.y - 6), 0xffd75e, 8, 22);
    this.apply(it.def.do);
    if (it.def.text) this.dialog.say([{ name: it.def.name || 'Found', text: it.def.text }]);
  }

  enterGate() {
    if (this.state.shards < this.need) {
      const left = this.need - this.state.shards;
      sfx.play('locked');
      this.dialog.say([{ name: 'The rift', text: `It is sealed. Find ${left} more time shard${left === 1 ? '' : 's'}.` }]);
      return;
    }
    if (this.peers) { this.peers.toBoss(); return; }   // the whole room goes in together
    this.save();
    this.leaving = true;
    sfx.play('boss');
    this.cameras.main.flash(300, 200, 170, 255);
    this.cameras.main.fadeOut(700, 20, 10, 40);
    this.cameras.main.once('camerafadeoutcomplete', () => {
      this.scene.start('Battle', { ...this.cfg, startCombo: this.state.charge });
    });
  }

  // ---------- questions ----------

  // Returns { title, prompt, options, answer, reveal?, done(ok)? }.
  makeQuestion(kind, who) {
    const ch = this.chapter;
    if (!kind || kind === 'mixed') kind = pick(QUIZ_KINDS);
    const title = who ? `${who} tests you` : 'A rift wisp blocks your way!';
    if (kind === 'cause') {
      const it = pick(ch.causeEffect);
      const { options, answer } = makeChoices(it, ch.causeEffect, o => o.effect);
      return { title, prompt: 'What did this lead to?  ' + it.cause, options, answer };
    }
    if (kind === 'region') {
      const it = pick(ch.regions);
      const others = shuffle([...new Set(ch.regions.map(o => o.region))].filter(r => r !== it.region)).slice(0, 2);
      const options = shuffle([it.region, ...others]);
      return { title, prompt: 'Where does this belong?  ' + it.term, options, answer: options.indexOf(it.region) };
    }
    if (kind === 'timeline') {
      const three = [];
      for (const it of shuffle(ch.timeline.slice())) {
        if (!three.some(o => o.year === it.year)) three.push(it);
        if (three.length === 3) break;
      }
      const first = three.reduce((a, b) => (b.year < a.year ? b : a));
      return { title, prompt: 'Which of these happened FIRST?', options: three.map(o => o.event), answer: three.indexOf(first), reveal: three.map(o => `${o.event} (${o.year})`) };
    }
    const e = this.deck.next();
    const { options, answer } = this.deck.choices(e.id, it => it.definition);
    return { title, prompt: 'What is: ' + e.it.term + '?', options, answer, term: e.it.term, done: ok => this.deck.mark(e.id, ok) };
  }

  ask(q, onDone) {
    sfx.play('question');
    const root = this.add.container(0, 0).setDepth(200);
    const x = 56, y = 28, w = W - 112;
    root.add(this.add.rectangle(0, 0, W, H, 0x000000, 0.55).setOrigin(0));
    root.add(this.add.rectangle(x, y, w, 204, 0x000000).setOrigin(0).setStrokeStyle(2, 0xb06bff));
    root.add(txt(this, x + 10, y + 4, q.title, { color: '#b06bff' }));
    root.add(txt(this, x + 10, y + 19, q.prompt, { color: '#ffd75e', wrap: w - 20, spacing: -2 }));
    const labels = [];
    const step = Math.floor(138 / q.options.length), rh = step - 4;   // three or four answers fill the same space
    const rows = q.options.map((str, i) => {
      const ry = y + 62 + i * step;
      const bg = this.add.rectangle(x + 8, ry, w - 16, rh, 0x14102a).setOrigin(0).setStrokeStyle(1, 0x8a84b8);
      const num = txt(this, x + 14, ry + rh / 2, String(i + 1), { oy: 0.5, color: '#ffd75e' });
      const label = txt(this, x + 28, ry + rh / 2, str, { oy: 0.5, wrap: w - 44, spacing: -2 });
      for (let fs = 14; label.height > rh - 2 && fs >= 10; fs -= 2) label.setFontSize(fs);   // long answers shrink to fit
      bg.setInteractive({ useHandCursor: true }).on('pointerdown', () => this.answer(i));
      root.add([bg, num, label]);
      labels.push(label);
      return bg;
    });
    if (testOn()) rows[q.answer].setStrokeStyle(2, 0xffd75e);
    this.quiz = { q, root, rows, labels, onDone, done: false, openedAt: this.time.now };
  }

  answer(i) {
    const z = this.quiz;
    if (!z || z.done || i < 0 || i >= z.rows.length || this.time.now - z.openedAt < 250) return;
    z.done = true;
    const ok = testOn() || i === z.q.answer;   // test mode: any pick counts
    if (z.q.done) z.q.done(ok);
    progressHook('answer', this, { ok, term: z.q.term, chapter: this.chapter.id });
    z.rows[z.q.answer].setFillStyle(0x1f6b3a);
    if (!ok) z.rows[i].setFillStyle(0x7a1f2a);
    if (z.q.reveal) z.q.reveal.forEach((str, k) => { const l = z.labels[k].setText(str); for (let fs = 14; l.height > z.rows[k].height - 2 && fs >= 10; fs -= 2) l.setFontSize(fs); });
    sfx.play(ok ? 'ok' : z.q.soft ? 'echoKind' : 'bad');   // soft: an echo, which explains the answer itself
    this.time.delayedCall(ok ? (z.q.reveal ? 1500 : 800) : z.q.soft ? 1300 : 2400, () => {
      z.root.destroy(true);
      this.quiz = null;
      z.onDone(ok);
    });
  }

  meetWisp(w) {
    sfx.play('wisp');
    this.ask(this.makeQuestion('mixed'), ok => {
      if (!ok) { this.invuln = 2500; return; }   // the wisp stays; walk away or try again
      this.wisps.splice(this.wisps.indexOf(w), 1);
      sfx.play('wispGone');
      burst(this, this.sx(w.x), this.sy(w.y - 6), 0xb06bff, 12, 30);
      w.img.destroy(); w.sh.destroy();
      this.state.taken[w.eid] = 1;
      floatText(this, this.sx(this.px), this.sy(this.py - 22), `Combo +${COMBO_PER_WISP}%`, '#ffd75e');
      this.apply({ charge: COMBO_PER_WISP, add: { ['wisps_' + this.state.area]: 1 } });
    });
  }

  // ---------- journal and the continue prompt ----------

  panel(title) {
    const root = this.add.container(0, 0).setDepth(400);
    root.add(this.add.rectangle(0, 0, W, H, 0x000000, 0.6).setOrigin(0).setInteractive());
    drawBoard(this, root, 40, 24, W - 80, H - 48, title);
    root.add(txt(this, W / 2, 38, title, { title: true, size: 8, ox: 0.5, oy: 0.5, color: '#ffd75e' }));
    root.isGame = true;   // a chapter's minigame, unless the journal or the welcome card says otherwise
    this.overlay = root;
    return root;
  }

  closeOverlay() {
    if (this.overlay) this.overlay.destroy(true);
    this.overlay = null;
    this.closedOverlayAt = this.time.now;
  }

  toggleJournal() {
    if (this.overlay) { if (this.overlay.isJournal) { sfx.play('bookClose'); this.closeOverlay(); } return; }
    if (this.busy()) return;
    this.journalPage = 0;
    sfx.play('book');
    this.drawJournal();
  }

  drawJournal() {
    if (this.overlay) this.overlay.destroy(true);
    const s = this.state;
    // Unfinished quests first, then the finished ones, seven to a page.
    const pending = q => q.steps.find(st => !this.ok(st.done));
    const started = (this.world.quests || []).filter(q => !q.start || this.ok(q.start));
    const quests = [...started.filter(q => pending(q)), ...started.filter(q => !pending(q))];
    const questPages = Math.max(1, Math.ceil(quests.length / 7));
    const notePages = Math.ceil(s.notes.length / 2);
    const last = questPages + notePages - 1;
    const page = clamp(this.journalPage, 0, last);
    const root = this.panel(page >= questPages ? `JOURNAL: SCROLLS ${page - questPages + 1}/${notePages}`
      : questPages > 1 ? `JOURNAL: QUESTS ${page + 1}/${questPages}` : 'JOURNAL: QUESTS');
    root.isJournal = true;
    root.isGame = false;
    const add = o => { root.add(o); return o; };
    if (page < questPages) {
      if (!quests.length) add(txt(this, 56, 60, 'No quests yet. Talk to people!', { color: '#9c96c8' }));
      const shown = quests.slice(page * 7, page * 7 + 7);
      const gap = shown.length > 6 ? 22 : 25;
      shown.forEach((q, i) => {
        const step = pending(q);
        const y = 48 + i * gap;
        add(txt(this, 56, y, (step ? '> ' : '* ') + q.title, { color: step ? '#ffffff' : '#6fcf6f' }));
        const line = add(txt(this, 70, y + 11, step ? step.text : 'Complete', { color: step ? '#c9b8ff' : '#4f8a57' }));
        for (let fs = 15; line.width > W - 118 && fs >= 10; fs--) line.setFontSize(fs);
      });
      add(txt(this, W / 2, 213, `Shards ${s.shards}/${this.need}    Scrolls ${s.notes.length}    Combo +${s.charge}%`, { ox: 0.5, oy: 0.5, color: '#7df0ff' }));
    } else {
      let ny = 54;
      const first = (page - questPages) * 2;
      s.notes.slice(first, first + 2).forEach(note => {
        const t = add(txt(this, 56, ny, note, { wrap: W - 112, spacing: -2, color: '#f3ecdc' }));
        for (let fs = 14; t.height > 78 && fs >= 10; fs -= 2) t.setFontSize(fs);
        ny += t.height + 8;
      });
    }
    if (page > 0) add(button(this, 48, H - 48, 70, 18, '< Back', () => { this.journalPage = page - 1; this.drawJournal(); }));
    if (page < last) add(button(this, 124, H - 48, 96, 18, page + 1 < questPages ? 'More quests >' : 'Scrolls >', () => { this.journalPage = page + 1; this.drawJournal(); }));
    add(button(this, W - 222, H - 48, 96, 18, this.cfg.hub ? 'Back to island' : 'Quit to menu', () => { this.save(); goHome(this, this.cfg); }, { sound: this.cfg.hub ? null : 'select' }));
    add(button(this, W - 120, H - 48, 72, 18, 'Close', () => this.closeOverlay()));
    add(button(this, W - 104, 30, 56, 15, 'Codex [C]', () => openCodex(this, { chapter: this.chapter.id }), { size: 14, stroke: 0x7df0ff, color: '#7df0ff' }));
  }

  askContinue() {
    const root = this.panel('WELCOME BACK');
    root.isGame = false;
    root.add(txt(this, W / 2, 84, `Your journey is saved at ${this.area.name}.`, { ox: 0.5, oy: 0.5, color: '#f3ecdc', wrap: W - 100, align: 'center' }));
    root.add(txt(this, W / 2, 102, `Time shards ${Math.min(this.state.shards, this.need)}/${this.need}`, { ox: 0.5, oy: 0.5, color: '#7df0ff' }));
    root.add(button(this, W / 2 - 90, 126, 180, 26, 'CONTINUE', () => this.closeOverlay(), { fill: 0x1f6b3a, hover: 0x2f8f52 }));
    root.add(button(this, W / 2 - 90, 164, 180, 22, 'Start over', () => {
      clearSave(this.saveKey);
      if (this.cfg.room) this.cfg.room.restarted = true;   // start the whole group over
      sfx.play('rift');   // time winds back
      this.fresh = true;   // do not write the old progress back on the way out
      const cfg = { ...this.cfg, fresh: true };
      const intro = this.chapter.cutscenes && this.chapter.cutscenes.intro;
      if (intro) this.scene.start('Cutscene', { shots: intro, music: this.chapter.storyMusic, next: { key: 'World', data: cfg } });
      else this.scene.restart(cfg);
    }, { sound: null }));
  }

  // ---------- frame ----------

  update(time, delta) {
    const dt = Math.min(delta, 100);
    this.dialog.update(dt);
    this.shardText.x = Math.round(Math.max(W / 2, this.areaText.width + 8 + this.shardText.width / 2));   // clear of a long place name
    if (this.mod) this.mod.update(time, dt);

    // Petals, leaves, rain: drift across the screen and wrap around.
    for (const m of this.motes) {
      m.x += m.vx * dt / 1000;
      m.y += m.vy * dt / 1000;
      if (this.ambientKind === 'fireflies') {
        m.img.setAlpha(0.35 + 0.65 * Math.abs(Math.sin(time / 600 + m.ph)));
        if (Math.random() < 0.01) { m.vx = rand(-7, 7); m.vy = rand(-6, 6); }
      }
      const sway = this.ambientKind === 'rain' ? 0 : Math.sin(time / 500 + m.ph) * 3;
      // They drift through the place, so walking past them moves them on screen.
      const spanX = W + 8, spanY = H - 32;
      const mx = (((m.x - this.camX * this.Z) % spanX) + spanX) % spanX - 4;
      const my = 16 + (((m.y - this.camY * this.Z) % spanY) + spanY) % spanY;
      m.img.setPosition(Math.round(mx + sway), Math.round(my));
    }
    for (const c of this.clouds) {
      c.x += 7 * dt / 1000; c.y += 2.5 * dt / 1000;
      if (c.x > this.map.width + 120) { c.x = -120; c.y = rand(0, this.map.height); }
      c.img.setPosition(Math.round(c.x), Math.round(c.y));
    }

    for (const b of this.birds || []) {
      if (b.wait > 0) {
        b.wait -= dt;
        if (b.wait <= 0) {   // set off across the map
          const right = Math.random() < 0.5;
          b.x = right ? -20 : this.map.width + 20; b.vx = rand(34, 50) * (right ? 1 : -1); b.y = rand(40, this.map.height - 20);
          b.img.setVisible(true); b.sh.setVisible(true);
        }
        continue;
      }
      b.x += b.vx * dt / 1000;
      if (b.x < -24 || b.x > this.map.width + 24) { b.wait = rand(7000, 16000); b.img.setVisible(false); b.sh.setVisible(false); continue; }
      b.img.setTexture(Math.floor(time / 180 + b.ph) % 2 ? b.key + '_w' : b.key).setFlipX(b.vx < 0);
      b.img.setPosition(Math.round(b.x), Math.round(b.y - 30 + Math.sin(time / 700 + b.ph) * 5));
      b.sh.setPosition(Math.round(b.x + 5), Math.round(b.y));
    }

    // Passers-by keep walking even while you read.
    for (const w of this.walkers) {
      if (w.wait > 0) { w.wait -= dt; if (this.textures.exists(w.def.sprite + '_s')) w.img.setTexture(w.def.sprite + '_s'); continue; }
      const to = w.pts[w.to], dxw = to.x - w.x, dyw = to.y - w.y, dist = Math.hypot(dxw, dyw), sp = (w.def.speed || 22) * dt / 1000;
      if (dist <= sp) {
        w.x = to.x; w.y = to.y;
        if (w.to + w.dir < 0 || w.to + w.dir >= w.pts.length) { w.dir = -w.dir; w.wait = w.def.pause ?? 900; }
        w.to += w.dir;
      } else { w.x += dxw / dist * sp; w.y += dyw / dist * sp; if (Math.abs(dxw) > 0.5) w.img.setFlipX(dxw < 0); w.up = dyw < 0 && Math.abs(dyw) > Math.abs(dxw); }
      w.t += dt;
      const fr = Math.floor(w.t / (w.def.beat || 170)) % 2 === 1;
      w.img.setTexture(this.frame(w.def.sprite, fr, w.up)).setPosition(Math.round(w.x), Math.round(w.y) - (fr ? 1 : 0));
      w.sh.setPosition(Math.round(w.x), Math.round(w.y) - 1);
    }
    for (const n of this.npcs) n.mark.setPosition(n.x, n.y - 34 + Math.sin(time / 220) * 1.5);

    if (this.code && this.code.update) this.code.update(this, time, dt);
    updatePlaques(this, true);   // in place at once, even while someone is talking
    this.travelling.always();
    if (this.busy() || time - (this.closedOverlayAt || 0) < 200) return;

    // Player: keyboard first, otherwise walk toward a held pointer.
    const k = this.keys;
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
    const go = this.travelling.steer(dx, dy, this.speedMul || 1, dt);
    dx = go.dx; dy = go.dy;
    const ox = this.px, oy = this.py, far = SPEED * go.k * dt / 1000;
    // Fast moves go in small steps, so a slow frame never jumps a wall or a doorway.
    const hops = Math.max(1, Math.ceil(far / 5)), step = far / hops;
    for (let i = 0; i < hops && (dx || dy); i++) {
      if (dx && this.canStep(this.px + dx * step, this.py)) this.px += dx * step;
      if (dy && this.canStep(this.px, this.py + dy * step)) this.py += dy * step;
      if (this.exitArmed && this.area.exits && this.area.exits[this.tileAt(this.px, this.py)]) break;
    }
    if (dx || dy) { this.faceUp = dy < 0 && Math.abs(dy) >= Math.abs(dx); this.dir8 = dirOf(dx, dy); }
    const moving = ox !== this.px || oy !== this.py;
    this.walkT = moving ? this.walkT + dt : 0;
    if (this.sheet8) {   // 8 directions, with the bob drawn into the frames
      this.player.setTexture(this.sheet8, heroFrame(this.dir8, this.walkT)).setPosition(this.snap(this.px), this.snap(this.py));
    } else {
      if (dx) this.player.setFlipX(dx < 0);
      const stepFrame = moving && Math.floor(this.walkT / 150) % 2 === 1;
      this.player.setTexture(this.frame(this.heroKey, stepFrame, this.faceUp));
      this.player.setPosition(this.snap(this.px), this.snap(this.py) - (stepFrame ? 1 : 0));
    }
    this.playerSh.setPosition(this.snap(this.px), this.snap(this.py) - 1);
    this.travelling.draw(moving, dt);

    // Blink while safe from wisps.
    if (this.invuln > 0) this.invuln -= dt;
    this.player.setAlpha(this.invuln > 0 && Math.floor(this.invuln / 100) % 2 ? 0.4 : 1);
    // In a doorway the hero is drawn fully in front, everywhere else only as a hint.
    const inDoor = !!this.area.exits?.[this.tileAt(this.px, this.py)], me = this.player;
    this.through.setTexture(me.texture.key, me.frame.name).setPosition(me.x, me.y).setFlipX(me.flipX).setAlpha(me.alpha * (inDoor ? 1 : 0.4));

    // Wisps drift around at random.
    for (const w of this.wisps) {
      w.think -= dt;
      if (w.think <= 0) {
        w.think = rand(700, 1900);
        const a = Math.random() * Math.PI * 2;
        const idle = Math.random() < 0.25;
        w.vx = idle ? 0 : Math.cos(a) * WISP_SPEED;
        w.vy = idle ? 0 : Math.sin(a) * WISP_SPEED;
      }
      const nx = w.x + w.vx * dt / 1000, ny = w.y + w.vy * dt / 1000;
      if (this.free(nx, ny) && !this.area.exits?.[this.tileAt(nx, ny)]) { w.x = nx; w.y = ny; } else { w.think = 0; }
      w.img.setPosition(Math.round(w.x), Math.round(w.y - 3 + Math.sin(time / 260 + w.x) * 2));
      w.sh.setPosition(Math.round(w.x), Math.round(w.y) - 1);
      if (this.invuln <= 0 && !this.travelling.dashing && this.near(w, 11)) { this.meetWisp(w); break; }
    }

    // Shards, items, exits and the gate.
    const shard = this.shards.find(s => this.near(s, 10));
    if (shard && !this.busy()) this.collect(shard);
    const item = this.items.find(it => it.img.visible && this.near(it, 10));
    if (item && !this.busy()) this.takeItem(item);
    const here = this.tileAt(this.px, this.py);
    const onExit = !!(this.area.exits && this.area.exits[here]);
    if (onExit && this.exitArmed && !this.busy()) { this.exitArmed = false; this.travel(here); }
    if (!onExit) this.exitArmed = true;
    if (this.gate) {
      const close = this.near(this.gate, 14);
      if (close && this.gateArmed && !this.busy()) { this.gateArmed = false; this.enterGate(); }
      if (!close) this.gateArmed = true;
    }

    // People turn to face you when you are close.
    for (const n of this.npcs) {
      const close = this.near(n, 30);
      let away = false;   // showing their back
      if (close) { n.img.setFlipX(this.px < n.x); away = this.py < n.y - 8 && Math.abs(this.px - n.x) < n.y - this.py; }
      if (isEcho(n.def)) { hover(this, n, this.frame(n.def.sprite, false, away)); continue; }   // ghosts float in place
      if (!n.def.wander) { if (n.sh) n.img.setTexture(this.frame(n.def.sprite, false, away)); continue; }
      let walking = false;
      if (!close) {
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
      if (n.sh) n.sh.setPosition(Math.round(n.x), Math.round(n.y) - 1);
    }

    // Draw order by feet position (the map and the shadows are first in the list and stay there).
    // A chapter gives zy to what does not stand on its own y: flags, overhead strings, flat things.
    const list = this.layer.list;
    for (let i = 3; i < list.length; i++) {
      const o = list[i];
      let j = i - 1;
      while (j >= 2 && (list[j].zy ?? list[j].y) > (o.zy ?? o.y)) { list[j + 1] = list[j]; j--; }
      list[j + 1] = o;
    }

    const talkTo = this.npcs.find(n => this.near(n, 24));
    this.hint.setText(talkTo ? `SPACE: talk to ${talkTo.def.name}` : 'Goal: ' + this.goalText);
    updateDoors(this);
    updatePlaques(this, talkTo);
    this.moveCamera();
    this.travelling.update(time, talkTo);
    this.guide.update(time);
  }
}

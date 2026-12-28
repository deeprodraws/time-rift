// Chapter 3, The Mongol Empire: the overworld, with its own rules.
//
// It is the normal overworld (scenes/WorldScene.js) with the steppe added:
//
//  - Your horse. R gets on or off. SHIFT gallops, which tires the horse (the bar
//    at the top left). Touch a relay post (the tall red flag) for a fresh horse,
//    the way Mongol messengers switched horses on the road.
//  - F (or X) shoots an arrow while you ride, in the way you face.
//  - Ground matters. Spring mud slows a horse right down. Ice is safe on
//    horseback (frozen ground gave good footing), but on foot you slide.
//  - Runners ("g" on a map): animals in the hunt, or a horse thief, who run
//    from you. Some are caught with an arrow, some by riding them down.
//  - Enemies ("w" on a map) are raiders, city defenders or plague rats instead
//    of rift wisps. An arrow scares one off for a moment, touching one asks a
//    question, and the right answer clears it.
//  - People can ride behind you (area "followers"), and leave you again.
//  - The map itself changes as the story moves on (area "changes"): a wall
//    falls to the catapult, a river floods, the ice melts in spring.
//  - A catapult aiming game, and a timed ride against the clock.
//
// Data lives in data/chapters/ch3-mongol-empire.json, built by
// tools/build_ch3_world.py, which documents the extra fields.

import { repainted } from '../../core/mapkeep.js';
import { skipButton } from '../../core/testmode.js';
import WorldScene from '../../scenes/WorldScene.js';
import { W, H } from '../../config.js';
import { TILE } from '../../core/tiles.js';
import { txt, burst, floatText, button } from '../../core/ui.js';
import { sfx } from '../../core/sfx.js';
import { clearSave } from '../../core/save.js';
import { clamp, rand, pick, shuffle } from '../../core/util.js';
import { playLearn } from '../../minigames/learn.js';
import { LEARN } from '../../minigames/learn/ch3.js';
import { dirOf, heroFrame, sheetFor, DIR_SOUTH } from '../../core/heroanim.js';
import { PEOPLE } from '../../core/people.js';
import { updateDoors } from '../../core/doors.js';
import { doorTarget } from '../../core/indoor.js';
import { updatePlaques, readPlaque, nearPlaque } from '../../core/plaques.js';
import { CH3_TILES, CH3_PEOPLE, paintCh3Map, makeCh3Sprites } from './art.js';
import { WORLDS } from './worlds.js';
import { buildWorld, tickWorld, paintWorlds } from '../../core/worldkit.js';
import { horseKey, horseFace, HORSE_FRAMES, HORSE_LIFT, RIDER_LEGS } from './horse.js';

// Added before the game boots, so the boot scene paints these people with everyone else.
Object.assign(PEOPLE, CH3_PEOPLE);

const FOOT = 66, TROT = 92, GALLOP = 150;
const COMBO_PER_FOE = 12, COMBO_CAP = 60;
const COATS = ['bay', 'grey', 'dun', 'black'];
// unit vectors for the 8 facing directions (east, south-east, south ... north-east)
const DIRS = [...Array(8)].map((_, i) => [Math.cos(i * Math.PI / 4), Math.sin(i * Math.PI / 4)]);

export default class Ch3World extends WorldScene {
  constructor() {
    super();
    this.sys.settings.key = 'Ch3World';
  }

  // This chapter's own ground and buildings (art.js). WorldScene sets this.tiles
  // on every area change; the setter ignores that.
  get tiles() { return CH3_TILES; }
  set tiles(v) {}

  create() {
    makeCh3Sprites(this, this.cfg.players.find(p => p.id === this.cfg.localPlayerId).cls);
    paintWorlds(this, WORLDS);
    this.mounted = null;
    this.goalArrow = null; this.goalPick = null;
    this.stamina = 100;
    this.coat = 0;
    this.vx = this.vy = 0;
    this.faceLeft = false;
    this.horseFace = 'side';
    this.arrows = [];
    this.timer = null;
    this.relayCool = {};
    this.lastShot = 0;
    this.dir8 = DIR_SOUTH;
    this.ownRides = true;      // your own horse, so no rides from core/travel
    super.create();
    this.keys3 = this.input.keyboard.addKeys('SHIFT,F,R,X');
    this.input.keyboard.on('keydown-F', () => this.shoot());
    this.input.keyboard.on('keydown-X', () => this.shoot());
    this.input.keyboard.on('keydown-R', () => this.toggleRide());
    this.input.keyboard.on('keydown-SPACE', () => this.fireCatapult());
    this.input.keyboard.on('keydown-ENTER', () => this.fireCatapult());

    // The horse's strength, top left under the area name.
    this.stamBg = this.add.rectangle(4, 19, 52, 6, 0x000000, 0.7).setOrigin(0).setDepth(100).setStrokeStyle(1, 0xe8b84a);
    this.stamBar = this.add.rectangle(5, 20, 50, 4, 0x6fcf6f).setOrigin(0).setDepth(101);
    this.stamText = txt(this, 60, 15, '', { color: '#f3ecdc' }).setDepth(101);
    this.timerText = txt(this, W / 2, 17, '', { ox: 0.5, color: '#ffd75e' }).setDepth(101);
    this.controls = txt(this, W - 4, 17, '', { ox: 1, color: '#c9b8ff' }).setDepth(101).setStroke('#120a18', 3);
    this.refresh();
  }

  // ---------- areas ----------

  // The map as it is now: the area's base map with every change whose condition holds.
  changedMap(area) {
    const rows = area._base.map(r => r.split(''));
    for (const c of area.changes || []) {
      if (!this.ok(c.if)) continue;
      (c.tiles || []).forEach(([tx, ty, ch]) => { if (rows[ty] && rows[ty][tx] !== undefined) rows[ty][tx] = ch; });
      (c.rects || []).forEach(([x, y, w, h, ch]) => {
        for (let ty = y; ty < y + h; ty++) for (let tx = x; tx < x + w; tx++) if (rows[ty] && rows[ty][tx] !== undefined) rows[ty][tx] = ch;
      });
      if (c.swap) rows.forEach(r => r.forEach((ch, i) => { if (c.swap[ch]) r[i] = c.swap[ch]; }));
    }
    return rows.map(r => r.join(''));
  }

  blankGround(id) {   // painted by worlds.js instead, so only the size of the map is needed
    if (!WORLDS[id]) return null;
    for (const k of ['c3_blank', 'c3_blank_b']) if (!this.textures.exists(k)) this.textures.createCanvas(k, 2, 2);
    return 'c3_blank';
  }

  paintedRows() {
    const exits = this.area.exits || {};
    return this.rows.map(row => row.replace(/./g, ch => (exits[ch] && exits[ch].as) || ch));
  }

  paintArea() {
    const painted = this.paintedRows();
    return paintCh3Map(this, 'worldmap', painted, { area: this.area.look || 'steppe' });   // the core uses this as this.map
  }

  // Redraw the map if the story has changed it.
  repaint() {
    const m = this.changedMap(this.area);
    if (m.join('\n') === this.rows.join('\n')) return;
    this.area.map = m;
    this.rows = m;
    if (this.groundKey === 'worldmap') repainted(this, 'worldmap', this.mapSig(this.paintedRows()), this.paintArea());
    this.placeNewProps();
    if (this.c3turn) this.c3turn();
  }

  // A change can put a prop on the map (a broken gate, a heap of rubble) while
  // you are standing there, so place any the map now has and we have not.
  placeNewProps() {
    const props = this.area.props || {};
    this.propTiles = this.propTiles || new Set();
    this.rows.forEach((row, ty) => {
      for (let tx = 0; tx < row.length; tx++) {
        const def = props[row[tx]], k = tx + ',' + ty;
        if (!def || this.propTiles.has(k)) continue;
        this.propTiles.add(k);
        if (!this.propsReady) continue;
        const img = this.add.image(tx * TILE + 8, ty * TILE + 16, def.sprite).setOrigin(0.5, 1);
        this.layer.add(img);
        this.props.push({ def, img });
        if (def.solid) this.solid.add(k);
      }
    });
  }

  enterArea(id, pos, fromExit) {
    const area = this.world.areas[id];
    area._base = area._base || area.map;
    if (!this.state.flags) this.state.flags = {};
    area.map = this.changedMap(area);
    // A timed ride does not survive leaving the place it started in.
    if (this.timer) { const t = this.timer; this.timer = null; this.applyAct(t.def.fail); }
    this.spotsReady = false;
    this.followers = []; this.runners = []; this.horse = null;
    this.propTiles = new Set();
    this.propsReady = false;
    const world = WORLDS[id];
    if (world && world.sprites && !area._drawn) {   // the same animals and engines, better drawn
      const to = o => (o && world.sprites[o.sprite] ? { ...o, sprite: world.sprites[o.sprite] } : o), all = o => o && Object.fromEntries(Object.entries(o).map(([k, v]) => [k, to(v)]));
      area.walkers = (area.walkers || []).map(to); area.npcs = all(area.npcs); area.props = all(area.props); area.runner = to(area.runner); area._drawn = true;
    }
    this.c3turn = null; this.placed = null;
    super.enterArea(id, pos, fromExit);
    this.placed = world ? buildWorld(this, world) : null;
    this.placeNewProps();   // the ones the core just placed
    this.propsReady = true;
    if (this.mounted === null) this.mounted = !!this.state.flags.horse;

    // Enemies: rebuild the wisps as this area's foe.
    this.wisps.forEach(w => { w.img.destroy(); w.sh.destroy(); });
    this.wisps = [];
    this.spots = { w: [], g: [], R: [] };
    [].concat(area.enemy || []).forEach(d => { if (d.at) this.spots[d.at] = []; });
    this.rows.forEach((row, ty) => { for (let tx = 0; tx < row.length; tx++) if (this.spots[row[tx]]) this.spots[row[tx]].push({ tx, ty, x: tx * TILE + 8, y: ty * TILE + 14, eid: `${id}:${tx},${ty}` }); });
    this.spotsReady = true;
    this.foesBuilt = false;
    this.foeNow = null;
    this.buildFoes();
    this.buildRunners();

    // Your horse, and the people riding with you.
    this.player.setTexture(this.heroSheet(), heroFrame(this.dir8, 0));
    // The horse and rider arrive looking the same way.
    const look = this.dir8 * Math.PI / 4;
    this.horseFace = horseFace(Math.cos(look), Math.sin(look));
    if (Math.abs(Math.cos(look)) > 0.2) this.faceLeft = Math.cos(look) < 0;
    this.horse = this.add.image(this.px, this.py + 1, this.ponyKey()).setOrigin(0.5, 1);
    this.horseTop = this.add.image(this.px, this.py + 1, this.ponyKey(0, true)).setOrigin(0.5, 1);   // in front of the rider
    this.layer.add(this.horse);
    this.layer.add(this.horseTop);
    this.carried = this.add.image(this.px, this.py - 30, 'platter').setOrigin(0.5, 1).setVisible(false);
    this.layer.add(this.carried);
    this.trail = [];
    this.followers = (area.followers || []).map(def => {
      const img = this.add.image(this.px, this.py, def.sprite).setOrigin(0.5, 1);
      const coat = def.coat || 'grey', face = this.horseFace;
      const pony = def.rides ? this.add.image(this.px, this.py + 1, horseKey(coat, face)).setOrigin(0.5, 1) : null;
      const ponyTop = def.rides ? this.add.image(this.px, this.py + 1, horseKey(coat, face, 0, true)).setOrigin(0.5, 1) : null;
      this.layer.add(img);
      if (pony) { this.layer.add(pony); this.layer.add(ponyTop); }
      return { def, img, pony, ponyTop, face, x: this.px, y: this.py, sh: this.shadow(this.px, this.py, pony ? 'shadow_l' : 'shadow'), t: 0 };
    });
    this.arrows.forEach(a => a.img.destroy());
    this.arrows = [];
    this.vx = this.vy = 0;
    this.refresh();
  }

  heroSheet() { return sheetFor(this, this.heroKey) || this.heroKey; }
  ponyKey(f = 0, top = false) { return horseKey(COATS[this.coat], this.horseFace, f, top, this.myCls); }

  // An area can list more than one kind of foe: the first whose "if" holds is the one about.
  foeDef() { return [].concat(this.area.enemy || []).find(d => this.ok(d.if)) || null; }

  buildFoes() {
    if (!this.spotsReady) return;
    const def = this.foeDef();
    if (this.foesBuilt && def === this.foeNow) return;
    this.wisps.forEach(w => { w.img.destroy(); w.sh.destroy(); });
    this.wisps = [];
    this.foeNow = def;
    this.foesBuilt = true;
    if (!def) return;
    for (const s of this.spots[def.at || 'w']) {
      if (this.state.taken[s.eid]) continue;
      const img = this.add.image(s.x, s.y, def.sprite).setOrigin(0.5, 1);
      this.wisps.push({ img, x: s.x, y: s.y, vx: 0, vy: 0, think: 0, eid: s.eid, sh: this.shadow(s.x, s.y, def.small ? 'shadow_s' : 'shadow'), stun: 0, t: 0, home: { x: s.x, y: s.y } });
      this.layer.add(img);
    }
  }

  buildRunners() {
    this.runners = [];
    const def = this.area.runner;
    if (!def) return;
    for (const s of this.spots.g) {
      if (this.state.taken[s.eid]) continue;
      const img = this.add.image(s.x, s.y, def.sprite).setOrigin(0.5, 1);
      this.layer.add(img);
      this.runners.push({ def, img, x: s.x, y: s.y, eid: s.eid, sh: this.shadow(s.x, s.y, 'shadow_s'), vx: 0, vy: 0, think: 0, t: 0, home: { x: s.x, y: s.y } });
    }
  }

  // ---------- state ----------

  // Extra actions this chapter's data can use, on top of WorldScene's.
  applyAct(act) { if (act) this.apply(act); }

  apply(act) {
    if (!act) return;
    const f = this.state.flags;
    (act.unset || []).forEach(k => { delete f[k]; });
    if (act.leave) {   // a follower gives up on you and goes home
      const gone = [...act.leave].reverse().find(k => f[k]);
      if (gone) { delete f[gone]; floatText(this, this.sx(this.px), this.sy(this.py - 34), 'A chief rides off!', '#ff8a7a'); sfx.play('bad'); }
    }
    if (act.horse) { f.horse = 1; this.mounted = true; }
    super.apply(act);
    if (act.rout) this.rout();
    if (act.catapult) this.aimCatapult(act.catapult);
    if (act.timer) this.timer = { left: act.timer.secs * 1000, def: act.timer };
    if (act.stopTimer) this.timer = null;
    if (this.area && this.rows) this.repaint();
    if (this.area && this.spotsReady) this.buildFoes();
  }

  refresh() {
    super.refresh();
    if (!this.stamBg) return;
    for (const n of this.npcs) {
      const on = this.ok(n.def.if);
      n.img.setVisible(on); if (n.sh) n.sh.setVisible(on);
      if (!on) n.mark.setVisible(false);
    }
    (this.followers || []).forEach(fl => {
      const on = this.ok(fl.def.if);
      fl.img.setVisible(on); fl.sh.setVisible(on); if (fl.pony) { fl.pony.setVisible(on); fl.ponyTop.setVisible(on); }
    });
    (this.runners || []).forEach(r => { const on = this.ok(r.def.if); r.img.setVisible(on); r.sh.setVisible(on); });
    const has = !!this.state.flags.horse;
    this.stamBg.setVisible(has); this.stamBar.setVisible(has); this.stamText.setVisible(has);
    this.controls.setText(has ? (this.state.flags.bow ? 'R ride   SHIFT gallop   F shoot' : 'R ride   SHIFT gallop') : '');
    if (this.horse) { this.horse.setVisible(has && this.mounted); this.horseTop.setVisible(has && this.mounted); }
  }

  // Snow for the Russian winter. The other kinds come from WorldScene.
  buildAmbient(kind) {
    if (kind !== 'snow') return super.buildAmbient(kind);
    this.ambient.removeAll(true);
    this.motes = [];
    this.ambientKind = kind;
    for (let i = 0; i < 34; i++) {
      const m = { x: Math.random() * 480, y: 16 + Math.random() * 238, ph: Math.random() * 6.28, vx: -4 - Math.random() * 12, vy: 14 + Math.random() * 18 };
      m.img = this.add.rectangle(0, 0, i % 5 ? 1 : 2, i % 5 ? 1 : 2, i % 3 ? 0xffffff : 0xdfe8f4, 0.9);
      this.ambient.add(m.img);
      this.motes.push(m);
    }
  }

  rout() {
    for (const w of this.wisps) {
      burst(this, this.sx(w.x), this.sy(w.y - 6), 0xffd75e, 10, 30);
      w.img.destroy(); w.sh.destroy();
    }
    this.wisps = [];
    for (const s of (this.spots ? this.spots[(this.foeNow && this.foeNow.at) || 'w'] || [] : [])) this.state.taken[s.eid] = 1;
    this.save();
  }

  // ---------- people ----------

  visible(n) { return this.ok(n.def.if); }

  interact() {
    if (this.busy()) return;
    const npc = this.npcs.find(n => this.visible(n) && this.near(n, this.mounted ? 30 : 24));
    if (npc) { this.talk(npc); return; }
    const plaque = nearPlaque(this);
    if (plaque) { readPlaque(this, plaque); return; }
    this.travelling.interact();
  }

  talk(npc) {
    if (!this.visible(npc)) return;
    super.talk(npc);
  }

  canStep(x, y) {
    if (!this.free(x, y)) return false;
    return !this.npcs.some(n => {
      if (!this.visible(n)) return false;
      const d = Math.hypot(n.x - x, n.y - y);
      return d < 9 && d < Math.hypot(n.x - this.px, n.y - this.py);
    });
  }

  makeQuestion(kind, who) {
    const q = super.makeQuestion(kind, who);
    if (!who) q.title = `${(this.foeNow && this.foeNow.name) || 'A raider'} blocks your way!`;
    return q;
  }

  meetWisp(w) {
    this.ask(this.makeQuestion('mixed'), ok => {
      if (!ok) {
        this.invuln = 2500; w.stun = 2500;
        // Caught on a timed ride: whatever you carried is lost.
        if (this.timer && this.timer.def.foes) {
          const t = this.timer; this.timer = null;
          sfx.play('bad');
          this.apply(t.def.fail);
          this.dialog.say([{ name: t.def.name || 'Caught', text: t.def.foes }]);
        }
        return;
      }
      this.wisps.splice(this.wisps.indexOf(w), 1);
      burst(this, this.sx(w.x), this.sy(w.y - 6), 0xffd75e, 12, 30);
      w.img.destroy(); w.sh.destroy();
      this.state.taken[w.eid] = 1;
      const def = this.foeNow || {};
      floatText(this, this.sx(this.px), this.sy(this.py - 30), def.beaten || `Combo +${COMBO_PER_FOE}%`, '#ffd75e');
      this.apply({ charge: COMBO_PER_FOE, add: { ['foes_' + this.state.area]: 1 } });
    });
  }

  // ---------- riding and shooting ----------

  toggleRide() {
    if (this.busy() || !this.state.flags.horse) return;
    if (this.area.noHorse) { floatText(this, this.sx(this.px), this.sy(this.py - 30), 'No horses here', '#ff8a7a'); return; }
    this.mounted = !this.mounted;
    sfx.play(this.mounted ? 'whoosh' : 'select');
    this.vx = this.vy = 0;
    this.refresh();
  }

  shoot() {
    if (this.busy() || !this.state.flags.bow) return;
    if (!this.mounted) { floatText(this, this.sx(this.px), this.sy(this.py - 30), 'Press R to ride', '#ff8a7a'); return; }
    if (this.time.now - this.lastShot < 320) return;
    this.lastShot = this.time.now;
    const [ux, uy] = DIRS[this.dir8];
    const img = this.add.image(this.px + ux * 8, this.py - 20, 'arrow3').setRotation(this.dir8 * Math.PI / 4);
    this.layer.add(img);
    this.arrows.push({ img, x: this.px + ux * 8, y: this.py + uy * 4, h: 20, ux, uy, life: 620 });
    sfx.play('crack');
  }

  // ---------- the catapult ----------

  aimCatapult(def) {
    if (this.overlay) return;
    // The learning version (src/minigames/learn/ch3.js) replaces the timing bar.
    if (LEARN.catapult) {
      const root = this.panel('LOAD THE CATAPULT');
      skipButton(this, root, () => { this.closeOverlay(); this.towerFalls(def); });
      playLearn(this, root, LEARN.catapult, won => {
        this.closeOverlay();
        if (won) this.towerFalls(def);
      });
      return;
    }
    const root = this.add.container(0, 0).setDepth(300);
    const x = 120, y = 186, w = 240;
    root.add(this.add.rectangle(x - 8, y - 26, w + 16, 52, 0x000000, 0.8).setOrigin(0).setStrokeStyle(1, 0xe8b84a));
    root.add(txt(this, W / 2, y - 22, 'Press SPACE (or click) when the marker is in the green', { ox: 0.5, color: '#ffd75e' }));
    root.add(this.add.rectangle(x, y, w, 10, 0x3a2a22).setOrigin(0));
    const zw = 34, zx = x + rand(40, w - 40 - zw);
    root.add(this.add.rectangle(zx, y, zw, 10, 0x2f8f52).setOrigin(0));
    const mark = this.add.rectangle(x, y - 3, 3, 16, 0xffffff).setOrigin(0.5, 0);
    root.add(mark);
    const hit = this.add.rectangle(0, 0, W, H, 0x000000, 0).setOrigin(0).setInteractive();
    hit.on('pointerdown', () => this.fireCatapult());
    root.addAt(hit, 0);
    this.overlay = root;
    this.aim = { def, x, w, zx, zw, mark, t: 0, openedAt: this.time.now };
  }

  // A won sorting round sends the stones in and knocks the tower down.
  towerFalls(def) {
    const from = this.npcs.find(n => n.def.sprite === 'catapult') || { x: this.px, y: this.py };
    const [tx, ty] = def.target;
    const ex = tx * TILE + 8, ey = ty * TILE + 4, peak = Math.min(from.y, ey) - 70;
    const stone = this.add.image(from.x, from.y - 20, 'stone3');
    this.layer.add(stone);
    sfx.play('whoosh');
    this.tweens.addCounter({
      from: 0, to: 1, duration: 900,
      onUpdate: tw => { const t = tw.getValue(); stone.setPosition(from.x + (ex - from.x) * t, (1 - t) * (1 - t) * (from.y - 20) + 2 * (1 - t) * t * peak + t * t * ey); },
      onComplete: () => {
        stone.destroy();
        burst(this, this.sx(ex), this.sy(ey), 0xdcbc88, 18, 40);
        sfx.play('boom');
        this.cameras.main.shake(400, 0.012);
        floatText(this, this.sx(ex), this.sy(ey - 10), 'DIRECT HIT!', '#ffd75e');
        const left = def.need - this.value(def.counter);
        if (left > 0) this.apply({ add: { [def.counter]: left } });
        if (def.after) this.apply(def.after);
      }
    });
  }

  fireCatapult() {
    const a = this.aim;
    if (!a || this.time.now - a.openedAt < 250) return;
    this.aim = null;
    const ok = a.mark.x >= a.zx && a.mark.x <= a.zx + a.zw;
    const short = a.mark.x < a.zx;
    this.closeOverlay();
    const def = a.def, [tx, ty] = ok ? def.target : [def.target[0] + (short ? 0 : 1), def.target[1] + (short ? 3 : -3)];
    const from = this.npcs.find(n => n.def.sprite === 'catapult') || { x: this.px, y: this.py };
    const stone = this.add.image(from.x, from.y - 20, 'stone3');
    this.layer.add(stone);
    const ex = tx * TILE + 8, ey = ty * TILE + 4, peak = Math.min(from.y, ey) - 70;
    sfx.play('whoosh');
    this.tweens.addCounter({
      from: 0, to: 1, duration: 900,
      onUpdate: tw => { const t = tw.getValue(); stone.setPosition(from.x + (ex - from.x) * t, (1 - t) * (1 - t) * (from.y - 20) + 2 * (1 - t) * t * peak + t * t * ey); },
      onComplete: () => {
        stone.destroy();
        burst(this, this.sx(ex), this.sy(ey), ok ? 0xdcbc88 : 0x8a8276, 14, 34);
        sfx.play('boom');
        this.cameras.main.shake(300, ok ? 0.01 : 0.004);
        if (ok) { floatText(this, this.sx(ex), this.sy(ey - 10), 'HIT!', '#ffd75e'); this.apply({ add: { [def.counter]: 1 } }); if (def.after && this.value(def.counter) >= def.need) this.apply(def.after); }
        else floatText(this, this.sx(ex), this.sy(ey - 10), short ? 'Too short!' : 'Too far!', '#ff8a7a');
      }
    });
  }

  // ---------- start over ----------

  askContinue() {
    super.askContinue();
    // Rebuild "Start over" so it restarts this scene, not the plain overworld.
    const root = this.overlay;
    const old = root.list[root.list.length - 1];
    old.destroy(true);
    root.add(button(this, W / 2 - 90, 164, 180, 22, 'Start over', () => {
      clearSave(this.saveKey);
      if (this.cfg.room) this.cfg.room.restarted = true;
      sfx.play('rift');   // time winds back
      this.fresh = true;
      const cfg = { ...this.cfg, fresh: true };
      const intro = this.chapter.cutscenes && this.chapter.cutscenes.intro;
      if (intro) this.scene.start('Cutscene', { shots: intro, music: this.chapter.storyMusic, next: { key: 'Ch3World', data: cfg } });
      else this.scene.restart(cfg);
    }, { sound: null }));
  }

  // ---------- frame ----------

  update(time, delta) {
    const dt = Math.min(delta, 100);
    this.dialog.update(dt);
    if (this.placed) tickWorld(this, this.placed, time);

    for (const m of this.motes) {
      m.x += m.vx * dt / 1000;
      m.y += m.vy * dt / 1000;
      const sway = this.ambientKind === 'rain' ? 0 : Math.sin(time / 500 + m.ph) * 3;
      const spanX = W + 8, spanY = H - 32;
      const mx = (((m.x - this.camX * this.Z) % spanX) + spanX) % spanX - 4;
      const my = 16 + (((m.y - this.camY * this.Z) % spanY) + spanY) % spanY;
      m.img.setPosition(Math.round(mx + sway), Math.round(my));
    }
    for (const c of this.clouds) {
      c.x += 9 * dt / 1000; c.y += 2.5 * dt / 1000;
      if (c.x > this.map.width + 120) { c.x = -120; c.y = rand(0, this.map.height); }
      c.img.setPosition(Math.round(c.x), Math.round(c.y));
    }
    for (const b of this.birds || []) {
      if (b.wait > 0) {
        b.wait -= dt;
        if (b.wait <= 0) {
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

    if (this.aim) {   // the catapult marker swings back and forth
      this.aim.t += dt;
      this.aim.mark.x = this.aim.x + (0.5 - 0.5 * Math.cos(this.aim.t / 420)) * this.aim.w;
    }
    this.updateHud(dt);

    updatePlaques(this, true);   // in place at once, even while someone is talking
    if (this.busy() || time - (this.closedOverlayAt || 0) < 200) { this.place(false, dt); return; }

    // ---- you ----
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

    const riding = this.mounted && this.state.flags.horse && !this.area.noHorse;
    const ground = this.tileAt(this.px, this.py);
    const want = !!(dx || dy);
    let speed = riding ? TROT : FOOT;
    const galloping = riding && want && this.keys3.SHIFT.isDown && !this.tired;
    if (galloping) speed = GALLOP;
    if (ground === 'u') speed *= riding ? 0.38 : 0.55;           // spring mud
    if (ground === '-' && !riding) speed *= 0.8;                  // deep snow on foot
    if (riding) {
      if (galloping) this.stamina -= 30 * dt / 1000;
      else this.stamina += (want ? 6 : 14) * dt / 1000;
      if (this.stamina <= 0) { this.stamina = 0; this.tired = true; floatText(this, this.sx(this.px), this.sy(this.py - 34), 'Horse is tired!', '#ff8a7a'); }
      if (this.tired && this.stamina > 30) this.tired = false;
      this.stamina = Math.min(100, this.stamina);
    }
    // Paving is quicker, and a dash (E) is a short burst.
    const go = this.travelling.steer(dx, dy, 1, dt);
    dx = go.dx; dy = go.dy;
    speed = Math.min(speed * go.k, Math.max(speed, 7000 / dt));      // small enough that a burst never jumps a wall
    // On foot, ice keeps you sliding. On horseback it is firm ground.
    const slick = ground === 'i' && !riding && !this.travelling.dashing;
    const kk = slick ? 1 - Math.exp(-dt / 700) : 1;
    this.vx += (dx * speed - this.vx) * kk;
    this.vy += (dy * speed - this.vy) * kk;
    const ox = this.px, oy = this.py;
    const sx = this.vx * dt / 1000, sy = this.vy * dt / 1000;
    if (sx) { if (this.canStep(this.px + sx, this.py)) this.px += sx; else this.vx = 0; }
    if (sy) { if (this.canStep(this.px, this.py + sy)) this.py += sy; else this.vy = 0; }
    if (want) { this.dir8 = dirOf(dx, dy); this.horseFace = horseFace(dx, dy); if (Math.abs(dx) > 0.2) this.faceLeft = dx < 0; }
    const moving = Math.hypot(this.px - ox, this.py - oy) > 0.05;
    this.walkT = moving && !slick ? this.walkT + dt : 0;
    if (moving) {
      const last = this.trail[0];
      if (!last || Math.hypot(last.x - this.px, last.y - this.py) > 3) { this.trail.unshift({ x: this.px, y: this.py, left: this.faceLeft }); if (this.trail.length > 160) this.trail.pop(); }
    }
    this.galloping = galloping && moving;
    this.place(moving, dt);
    this.travelling.draw(moving, dt);

    if (this.invuln > 0) this.invuln -= dt;
    this.player.setAlpha(this.invuln > 0 && Math.floor(this.invuln / 100) % 2 ? 0.4 : 1);

    // ---- relay posts: a fresh horse ----
    if (riding) {
      for (const r of this.spots.R) {
        if (Math.hypot(r.x - this.px, r.y + 4 - this.py) > 24) continue;
        if ((this.relayCool[r.eid] || 0) > time) continue;
        this.relayCool[r.eid] = time + 8000;
        this.coat = (this.coat + 1) % COATS.length;
        this.stamina = 100; this.tired = false;
        sfx.play('pickup');
        floatText(this, this.sx(this.px), this.sy(this.py - 36), 'Fresh horse!', '#7df0ff');
        burst(this, this.sx(this.px), this.sy(this.py - 10), 0x7df0ff, 8, 24);
        this.apply({ add: { relays: 1 } });
      }
    }

    // ---- arrows ----
    for (const a of [...this.arrows]) {
      const sp = 300 * dt / 1000;
      a.x += a.ux * sp; a.y += a.uy * sp; a.life -= dt;
      a.img.setPosition(Math.round(a.x), Math.round(a.y - a.h));
      let hit = a.life <= 0 || this.blockedAt(a.x, a.y - 2);
      const r = !hit && this.runners.find(o => o.img.visible && o.def.catch === 'arrow' && Math.hypot(o.x - a.x, o.y - 5 - a.y) < 9);
      if (r) { hit = true; this.catchRunner(r); }
      const f = !hit && this.wisps.find(o => o.stun <= 0 && Math.hypot(o.x - a.x, o.y - 6 - a.y) < 9);
      if (f) {
        hit = true; f.stun = 2600;
        const d = Math.hypot(f.x - this.px, f.y - this.py) || 1;
        f.vx = (f.x - this.px) / d * 60; f.vy = (f.y - this.py) / d * 60; f.think = 2600;
        floatText(this, this.sx(f.x), this.sy(f.y - 30), (this.foeNow && this.foeNow.scared) || 'Scared off!', '#ffd75e');
        sfx.play('hit');
      }
      if (hit) { a.img.destroy(); this.arrows.splice(this.arrows.indexOf(a), 1); }
    }

    // ---- enemies ----
    const edef = this.foeNow || {};
    for (const w of this.wisps) {
      w.think -= dt;
      if (w.stun > 0) w.stun -= dt;
      const dist = Math.hypot(this.px - w.x, this.py - w.y);
      if (w.stun <= 0 && edef.chase && dist < edef.chase && this.invuln <= 0) {
        w.vx = (this.px - w.x) / dist * (edef.speed || 34); w.vy = (this.py - w.y) / dist * (edef.speed || 34);
      } else if (w.think <= 0) {
        w.think = rand(700, 1900);
        const a = Math.random() * Math.PI * 2, idle = Math.random() < 0.25;
        // stay near home so they guard their spot
        const hx = w.home.x - w.x, hy = w.home.y - w.y, hd = Math.hypot(hx, hy);
        const back = hd > 60;
        w.vx = idle ? 0 : back ? hx / hd * 22 : Math.cos(a) * 22;
        w.vy = idle ? 0 : back ? hy / hd * 22 : Math.sin(a) * 22;
      }
      const nx = w.x + w.vx * dt / 1000, ny = w.y + w.vy * dt / 1000;
      if (this.free(nx, ny) && !this.area.exits?.[this.tileAt(nx, ny)]) { w.x = nx; w.y = ny; } else { w.think = 0; }
      const mv = Math.abs(w.vx) + Math.abs(w.vy) > 1;
      w.t = mv ? w.t + dt : 0;
      const fr = mv && Math.floor(w.t / 140) % 2 === 1;
      if (Math.abs(w.vx) > 1) w.img.setFlipX(w.vx < 0);
      w.img.setTexture(this.frame(edef.sprite, fr, w.vy < -1 && Math.abs(w.vy) > Math.abs(w.vx)));
      w.img.setPosition(Math.round(w.x), Math.round(w.y)).setAlpha(w.stun > 0 ? 0.6 : 1);
      w.sh.setPosition(Math.round(w.x), Math.round(w.y) - 1);
      if (this.invuln <= 0 && w.stun <= 0 && this.near(w, this.mounted ? 13 : 11)) { this.meetWisp(w); break; }
    }

    // ---- runners: they bolt when you get close ----
    for (const r of [...this.runners]) {
      if (!r.img.visible) continue;
      const def = r.def, dist = Math.hypot(this.px - r.x, this.py - r.y);
      r.think -= dt;
      if (dist < (def.flee || 70)) {
        let ax = (r.x - this.px) / (dist || 1), ay = (r.y - this.py) / (dist || 1);
        // slide along walls instead of getting stuck in corners
        if (!this.free(r.x + ax * 8, r.y)) ax = 0;
        if (!this.free(r.x, r.y + ay * 8)) ay = 0;
        if (!ax && !ay) { const a = Math.random() * 6.28; ax = Math.cos(a); ay = Math.sin(a); }
        const d = Math.hypot(ax, ay) || 1;
        r.vx = ax / d * (def.speed || 80); r.vy = ay / d * (def.speed || 80);
        r.think = 400;
      } else if (r.think <= 0) {
        r.think = rand(900, 2400);
        const a = Math.random() * 6.28, idle = Math.random() < 0.4;
        const hx = r.home.x - r.x, hy = r.home.y - r.y, hd = Math.hypot(hx, hy);
        r.vx = idle ? 0 : hd > 80 ? hx / hd * 18 : Math.cos(a) * 16; r.vy = idle ? 0 : hd > 80 ? hy / hd * 18 : Math.sin(a) * 16;
      }
      const nx = r.x + r.vx * dt / 1000, ny = r.y + r.vy * dt / 1000;
      if (this.free(nx, ny) && !this.area.exits?.[this.tileAt(nx, ny)]) { r.x = nx; r.y = ny; } else { r.think = 0; r.vx = r.vy = 0; }
      const mv = Math.abs(r.vx) + Math.abs(r.vy) > 1;
      r.t = mv ? r.t + dt : 0;
      if (Math.abs(r.vx) > 1) r.img.setFlipX(def.facesLeft ? r.vx > 0 : r.vx < 0);
      const fr = mv && Math.floor(r.t / (Math.abs(r.vx) + Math.abs(r.vy) > 40 ? 90 : 170)) % 2 === 1;
      r.img.setTexture(this.frame(def.sprite, fr, false)).setPosition(Math.round(r.x), Math.round(r.y));
      r.sh.setPosition(Math.round(r.x), Math.round(r.y) - 1);
      if (def.catch === 'touch' && dist < 13) this.catchRunner(r);
    }

    // ---- the timed ride ----
    if (this.timer) {
      this.timer.left -= dt;
      if (this.timer.left <= 0) {
        const t = this.timer; this.timer = null;
        sfx.play('bad');
        this.apply(t.def.fail);
        if (t.def.failText) this.dialog.say([{ name: t.def.name || 'Too slow', text: t.def.failText }]);
      }
    }

    // ---- pickups, exits, the gate ----
    const shard = this.shards.find(s => this.near(s, 12));
    if (shard && !this.busy()) this.collect(shard);
    const item = this.items.find(it => it.img.visible && this.near(it, 12));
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

    // ---- people ----
    for (const n of this.npcs) {
      if (!this.visible(n)) continue;
      const close = this.near(n, 34);
      let away = false;
      if (close && !n.def.still) { n.img.setFlipX(this.px < n.x); away = this.py < n.y - 8 && Math.abs(this.px - n.x) < n.y - this.py; }
      if (!n.def.wander) { if (n.sh && !n.def.still) n.img.setTexture(this.frame(n.def.sprite, false, away)); continue; }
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

    this.sortLayer();
    const talkTo = this.npcs.find(n => this.visible(n) && this.near(n, this.mounted ? 30 : 24));
    this.hint.setText(talkTo ? `SPACE: talk to ${talkTo.def.name}` : 'Goal: ' + this.goalText);
    this.travelling.update(time, talkTo);
    this.updateGoalArrow(time);
    updateDoors(this);
    updatePlaques(this, talkTo);
    this.moveCamera();
  }

  // Draw you, your horse, what you carry and the people riding behind you.
  place(moving, dt) {
    const riding = this.mounted && this.state.flags.horse && !this.area.noHorse;
    const sheet = this.heroSheet();
    if (sheet !== this.heroKey) this.player.setTexture(sheet, heroFrame(this.dir8, riding ? 0 : this.walkT));
    else { this.player.setFlipX(this.faceLeft); this.player.setTexture(this.frame(this.heroKey, moving && Math.floor(this.walkT / 150) % 2 === 1, this.dir8 >= 5 && this.dir8 <= 7)); }
    // The stride, and the rider rising with it.
    this.rideT = moving ? (this.rideT || 0) + dt : 0;
    const face = this.horseFace, side = face === 'side', flip = side && this.faceLeft;
    const gf = moving ? this.stride(this.rideT, this.galloping ? 70 : 105) : 0;
    const bob = riding && gf % 2 === 1 ? 1 : 0;
    const lift = riding ? HORSE_LIFT[face] : 0;
    const seat = riding && side ? (this.faceLeft ? 2 : -2) : 0;    // sitting a little back from the neck
    const x = this.snap(this.px) + seat;
    this.player.setPosition(x, this.snap(this.py) - lift - bob);
    this.sitRider(this.player, riding);
    for (const [img, top] of [[this.horse, false], [this.horseTop, true]]) {
      img.setVisible(riding).setTexture(this.ponyKey(gf, top)).setFlipX(flip).setPosition(this.snap(this.px), this.snap(this.py) + 1);
    }
    this.horse.sortY = this.py + 0.4; this.horseTop.sortY = this.py + 0.55;
    this.playerSh.setPosition(this.snap(this.px), this.snap(this.py) - 1).setScale(riding ? (side ? 2.2 : 1.35) : 1, riding ? 1.2 : 1);
    const carry = this.area.carry && this.ok(this.area.carry.if);
    this.carried.setVisible(!!carry).setPosition(x, this.snap(this.py) - lift - bob - 30);
    const me = this.player, inDoor = !!this.area.exits?.[this.tileAt(this.px, this.py)];
    this.through?.setTexture(me.texture.key, me.frame.name).setPosition(me.x, me.y).setFlipX(me.flipX).setAlpha(inDoor ? 1 : 0.4);
    // In the saddle only head and shoulders show through, so the faint copy never paints over the horse.
    if (riding) this.through?.setCrop(0, 0, me.frame.width, 17); else this.through?.setCrop();

    // Followers ride or walk along your trail.
    let slot = 0;
    for (const fl of this.followers) {
      if (!fl.img.visible) continue;
      slot++;
      const p = this.trail[slot * 9] || this.trail[this.trail.length - 1] || { x: this.px - 14 * slot, y: this.py, left: this.faceLeft };
      const was = { x: fl.x, y: fl.y };
      fl.x += (p.x - fl.x) * 0.25; fl.y += (p.y - fl.y) * 0.25;
      const mv = Math.hypot(fl.x - was.x, fl.y - was.y) > 0.2;
      fl.t = mv ? fl.t + dt : 0;
      const fr = mv && Math.floor(fl.t / 150) % 2 === 1;
      const left = Math.abs(fl.x - was.x) > 0.1 ? fl.x < was.x : p.left;
      if (fl.pony) {
        if (mv) fl.face = horseFace(fl.x - was.x, fl.y - was.y);
        const side = fl.face === 'side', flip = side && left, coat = fl.def.coat || 'grey';
        const g = mv ? this.stride(fl.t, 105) : 0, rise = g % 2;
        const fx = Math.round(fl.x), fy = Math.round(fl.y);
        fl.pony.setTexture(horseKey(coat, fl.face, g)).setFlipX(flip).setPosition(fx, fy + 1);
        fl.ponyTop.setTexture(horseKey(coat, fl.face, g, true)).setFlipX(flip).setPosition(fx, fy + 1);
        fl.img.setTexture(this.frame(fl.def.sprite, false, fl.face === 'up')).setFlipX(flip)
          .setPosition(fx + (side ? (left ? 2 : -2) : 0), fy - HORSE_LIFT[fl.face] - rise);
        this.sitRider(fl.img, true);
        fl.sh.setScale(side ? 1 : 0.65, 1);
        fl.pony.sortY = fl.y + 0.4; fl.img.sortY = fl.y + 0.5; fl.ponyTop.sortY = fl.y + 0.55;
      } else {
        fl.img.setTexture(this.frame(fl.def.sprite, fr, false)).setFlipX(left).setPosition(Math.round(fl.x), Math.round(fl.y) - (fr ? 1 : 0));
      }
      fl.sh.setPosition(Math.round(fl.x), Math.round(fl.y) - 1);
    }
  }

  // Which of the gallop pictures to show, after t ms on the move.
  stride(t, beat) { return 1 + Math.floor(t / beat) % (HORSE_FRAMES - 1); }

  // In the saddle the rider's own legs are cut away: the horse's picture has them astride.
  sitRider(img, on) {
    if (on) img.setCrop(0, 0, img.frame.width, img.frame.height - RIDER_LEGS);
    else img.setCrop();
  }

  sortLayer() {
    // Draw order by feet. A horse and rider sort as one: horse, rider, then what is in front of him.
    const list = this.layer.list;
    const key = o => (o === this.player ? this.py + 0.5 : o === this.carried ? this.py + 0.6 : o.sortY ?? o.zy ?? o.y);
    for (let i = 3; i < list.length; i++) {
      const o = list[i], ko = key(o);
      let j = i - 1;
      while (j >= 2 && key(list[j]) > ko) { list[j + 1] = list[j]; j--; }
      list[j + 1] = o;
    }
  }

  catchRunner(r) {
    this.runners.splice(this.runners.indexOf(r), 1);
    burst(this, this.sx(r.x), this.sy(r.y - 6), 0xffd75e, 10, 26);
    r.img.destroy(); r.sh.destroy();
    this.state.taken[r.eid] = 1;
    sfx.play('pickup');
    if (r.def.caught) floatText(this, this.sx(r.x), this.sy(r.y - 26), r.def.caught, '#ffd75e');
    this.apply(r.def.do);
    if (r.def.text) this.dialog.say([{ name: r.def.name || 'Caught', text: r.def.text }]);
  }

  // ---------- the goal arrow ----------
  // Each quest step can name where to go: "at": { "area": id, "ch": [...] }.
  // An entry of ch is a map letter (a person, a runner, an exit, the gate) or
  // { "ch": letter, "if": [...] }. The arrow bobs over the nearest one on
  // screen, or sits at the edge of the screen pointing the way. If the place
  // is in another area, it points to the exit that leads there.

  goalStep() {
    for (const q of this.world.quests || []) {
      if (q.start && !this.ok(q.start)) continue;
      const step = q.steps.find(st => !this.ok(st.done));
      if (step) return step;
    }
    return this.world.finalGoal || null;
  }

  // The first exit on the shortest road from this area to another one.
  exitToward(target) {
    const areas = this.world.areas, from = this.state.area;
    const prev = { [from]: null }, q = [from];
    while (q.length) {
      const a = q.shift();
      if (a === target) break;
      for (const [ch, e] of Object.entries(areas[a].exits || {})) {
        if (areas[e.to] && !(e.to in prev)) { prev[e.to] = { a, ch }; q.push(e.to); }
      }
    }
    if (!(target in prev)) return null;
    let at = target;
    while (prev[at] && prev[at].a !== from) at = prev[at].a;
    return prev[at] ? prev[at].ch : null;
  }

  goalTargets(step) {
    const at = step && (step.at || (step.door && { area: step.door[0], ch: step.door[1] }));   // door: a step inside a house (core/indoor.js)
    if (!at) return [];
    let chars = [].concat(at.ch || []);
    if (at.area && at.area !== this.state.area) {
      const ch = this.exitToward(at.area);
      chars = ch ? [ch] : [];
    }
    for (const c of chars) {
      const ch = typeof c === 'string' ? c : c.ch;
      if (typeof c !== 'string' && !this.ok(c.if)) continue;
      const door = doorTarget(this, ch);
      if (door) return [{ x: door.x, y: door.y - door.h }];
      const def = (this.area.npcs || {})[ch];
      let pts = [];
      if (def) pts = this.npcs.filter(n => n.def === def && this.visible(n)).map(n => ({ x: n.x, y: n.y - 26 }));
      else if (ch === 'g') pts = (this.runners || []).filter(r => r.img.visible).map(r => ({ x: r.img.x, y: r.img.y - 20 }));
      else {
        const tiles = [];
        this.rows.forEach((row, ty) => { for (let tx = 0; tx < row.length; tx++) if (row[tx] === ch) tiles.push([tx, ty]); });
        if (tiles.length) {
          const mx = tiles.reduce((a, t) => a + t[0], 0) / tiles.length, my = tiles.reduce((a, t) => a + t[1], 0) / tiles.length;
          pts = [{ x: mx * TILE + 8, y: my * TILE - 4 }];
        }
      }
      if (pts.length) return pts;
    }
    return [];
  }

  updateGoalArrow(time) {
    if (!this.goalArrow) {
      const g = this.add.graphics().setDepth(95);
      g.fillStyle(0x000000, 0.6).fillTriangle(-7, -5, 7, -5, 0, 7);
      g.fillStyle(0xffd75e, 1).fillTriangle(-5, -4, 5, -4, 0, 5);
      g.fillStyle(0xfff3b0, 1).fillTriangle(-3, -4, 1, -4, -1, 0);
      this.goalArrow = g;
    }
    const a = this.goalArrow;
    if (!this.goalPick || time - this.goalPickAt > 250) {
      this.goalPickAt = time;
      const pts = this.goalTargets(this.goalStep());
      this.goalPick = pts.sort((p, q) => Math.hypot(p.x - this.px, p.y - this.py) - Math.hypot(q.x - this.px, q.y - this.py))[0] || null;
    }
    const t = this.goalPick;
    if (!t || this.busy()) { a.setVisible(false); return; }
    const x = this.sx(t.x), y = this.sy(t.y), m = 14, top = 48, bot = H - 15 - m;   // top: below the stamina bar and control hint
    a.setVisible(true);
    if (x > m && x < W - m && y > top && y < bot) {
      // on screen: bob over the place
      a.setPosition(Math.round(x), Math.round(y - 4 + Math.sin(time / 180) * 3)).setRotation(0).setScale(1.3);
      return;
    }
    // off screen: sit on the edge, pointing the way
    const cx = this.sx(this.px), cy = this.sy(this.py - 12), dx = x - cx, dy = y - cy;
    const k = Math.min(dx ? Math.abs(((dx > 0 ? W - m : m) - cx) / dx) : Infinity, dy ? Math.abs(((dy > 0 ? bot : top) - cy) / dy) : Infinity);
    const pulse = 1.3 + 0.15 * Math.sin(time / 150);
    a.setPosition(Math.round(cx + dx * k), Math.max(top, Math.round(cy + dy * k))).setRotation(Math.atan2(dy, dx) - Math.PI / 2).setScale(pulse);
  }

  updateHud() {
    if (!this.stamBar) return;
    const s = this.stamina / 100;
    this.stamBar.setSize(Math.max(0, 50 * s), 4).setFillStyle(this.tired ? 0xd9532b : s > 0.5 ? 0x6fcf6f : s > 0.25 ? 0xe8b84a : 0xd9532b);
    this.stamText.setText(this.mounted ? (this.tired ? 'Tired horse' : 'Horse') : 'On foot');
    if (this.timer) {
      const secs = Math.ceil(this.timer.left / 1000);
      this.timerText.setText(`${this.timer.def.label || 'Time'} ${secs}s`).setColor(secs <= 10 ? '#ff8a7a' : '#ffd75e');
    } else this.timerText.setText('');
  }
}

// Paints this chapter's sprites as soon as the game starts, so the boss picture
// is ready even when you skip the overworld and go straight to battle.
export class Ch3Art extends Phaser.Scene {
  constructor() { super({ key: 'Ch3Art', active: true }); }
  create() { makeCh3Sprites(this); this.scene.remove(); }
}

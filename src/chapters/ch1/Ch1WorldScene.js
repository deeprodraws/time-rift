// Chapter 1: Foundations of the Human Experience.
//
// Its own overworld scene. It plays like the shared WorldScene (talk, collect
// time shards, answer wisps, open the rift gate) and adds what each place in
// the chapter is about:
//
//   Rock shelter by the Pecos River   make fire with the yucca kit, carry a torch
//                                     to drive off wild animals, then trace the
//                                     great migration with the elder
//   Lascaux cave                      dark: light the lamps to see the paintings
//   The first village                 plant and harvest plots, pen the goats, and
//                                     defend the stored grain from raiders
//   City between the rivers           share canal water, survive scribe school,
//                                     judge cases from Hammurabi's code
//
// The map tiles come from tiles1.js and the creatures from art1.js, so nothing
// here changes the other chapters.

import { W, H } from '../../config.js';
import WorldScene from '../../scenes/WorldScene.js';
import { PEOPLE } from '../../core/people.js';
import { floatText, burst } from '../../core/ui.js';
import { sfx } from '../../core/sfx.js';
import { music } from '../../core/music.js';
import { rand, pick, shuffle } from '../../core/util.js';
import { doorTarget } from '../../core/indoor.js';
import { lamp } from '../../core/light.js';
import { cavePlan, flame, moveFlame, cutFlame } from './cavelight.js';
import { ch1Tiles, paintCh1, TILE } from './tiles1.js';
import { makeCreatures } from './art1.js';
import { WORLDS } from './worlds.js';
import { buildWorld, tickWorld, paintWorlds } from '../../core/worldkit.js';
import { fireDrill, migration, canals, cuneiform } from './games1.js';

// Chapter 1's recorded cutscene track (made with ElevenMusic). The old chiptune theme is the fallback.
music.addFiles({ ch1_story: 'assets/music/ch1/ch1-story.mp3' }, { ch1_story: 'story' });

// ---------------------------------------------------------------- people

// Added before the game boots, so BootScene paints them with everyone else.
Object.assign(PEOPLE, {
  ch1_firekeeper: { skin: 'brown', tunic: '#8a6a46', legs: '#6e5236', hair: '#2a1c14', sash: '#c86a3a', item: 'staff' },
  ch1_gatherer: { skin: 'tan', robe: '#a8845a', hat: 'longhair', hatCol: '#3a2418', sash: '#6a8a3a', trim: '#6a8a3a' },
  ch1_toolmaker: { skin: 'dark', tunic: '#7a5a3a', legs: '#5a4630', hair: '#1e140e', beard: '#1e140e', item: 'hammer' },
  ch1_grinder: { skin: 'tan', tunic: '#7a5a3a', legs: '#5a4630', hair: '#8a8480', beard: '#8a8480', item: 'hammer' },
  ch1_hunter: { skin: 'brown', tunic: '#6e5236', legs: '#4a3626', hat: 'band', hatCol: '#c86a3a', hair: '#1e140e', item: 'bow' },
  ch1_elder: { skin: 'tan', robe: '#7a6a52', hair: '#d8d8d8', beard: '#e8e8e8', beard2: 1, item: 'staff', sash: '#a8503a' },
  ch1_kid: { skin: 'brown', tunic: '#a8845a', legs: '#8a6a46', hair: '#2a1c14' },
  ch1_painter: { skin: 'tan', tunic: '#8a5a3a', legs: '#5a4630', hat: 'band', hatCol: '#d8a040', hair: '#3a2418', item: 'brush' },
  ch1_kid2: { skin: 'fair', hat: 'longhair', tunic: '#9a7a52', legs: '#6e5236', hair: '#5a3a22' },
  ch1_seedkeeper: { skin: 'brown', robe: '#6a8a3a', hat: 'scarf', hatCol: '#d8c08a', trim: '#d8a040' },
  ch1_herder: { skin: 'tan', tunic: '#8a6a3a', legs: '#5a4630', hat: 'fur', hatCol: '#a8845a', item: 'staff', moustache: '#2a1c14' },
  ch1_skeptic: { skin: 'dark', tunic: '#5a4a3a', legs: '#3a2e24', hair: '#1e140e', beard: '#1e140e', item: 'bow', sash: '#a8503a' },
  ch1_potter: { skin: 'brown', robe: '#b8704a', hat: 'scarf', hatCol: '#e8d8b0', item: 'tray' },
  ch1_keeper: { skin: 'tan', tunic: '#a8904a', legs: '#5a4630', hat: 'cap', hatCol: '#e8d8b0', moustache: '#3a2418' },
  ch1_baker: { skin: 'fair', robe: '#d8c8a0', hat: 'scarf', hatCol: '#c86a3a', item: 'tray' },
  ch1_overseer: { skin: 'tan', robe: '#e7dfcc', hair: '#1e140e', beard: '#1e140e', beard2: 1, sash: '#3f88a8', item: 'staff' },
  ch1_teacher: { skin: 'tan', robe: '#6a3f6f', hat: 'bald', beard: '#2a1c18', item: 'scroll' },
  ch1_recorder: { skin: 'tan', robe: '#6a3f6f', hat: 'bald', beard: '#c8c8c8', item: 'scroll' },
  ch1_judge: { skin: 'brown', robe: '#2f5a8a', vest: '#e8b84a', hair: '#1e140e', beard: '#1e140e', beard2: 1, trim: '#e8b84a', item: 'book' },
  ch1_merchant: { skin: 'tan', tunic: '#c86a3a', legs: '#7a6a52', hat: 'cap', hatCol: '#3f88a8', moustache: '#2a1c18', item: 'tray' },
  ch1_priest: { skin: 'tan', robe: '#f1ece0', hat: 'bald', collar: '#e8b84a', sash: '#e8b84a', item: 'staff' },
  ch1_smith: { skin: 'dark', tunic: '#6e5236', legs: '#3a2e24', hair: '#1e140e', moustache: '#1e140e', item: 'hammer', vest: '#c87a3a' },
  ch1_student: { skin: 'fair', tunic: '#c9b48a', legs: '#7a6a52', hair: '#3a2418', item: 'scroll' },
  ch1_raider: { skin: 'tan', tunic: '#3a3a44', legs: '#2a2a32', hat: 'hood', hatCol: '#2a2430', item: 'sword', sash: '#8f1a22' }
});

// ---------------------------------------------------------------- small art

function canvasTex(scene, key, w, h, draw) {
  if (scene.textures.exists(key)) return;
  const t = scene.textures.createCanvas(key, w, h);
  draw(t.getContext(), w, h);
  t.refresh();
}

function makeExtras(scene) {
  const R = (c, col, x, y, w, h) => { c.fillStyle = col; c.fillRect(x, y, w, h); };
  // Soft round lights, cut out of the cave's darkness (white = fully lit).
  [['ch1_light_m', 56], ['ch1_light_s', 36]].forEach(([key, r]) => canvasTex(scene, key, r * 2, r * 2, c => {
    const g = c.createRadialGradient(r, r, 0, r, r, r);
    g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.3, 'rgba(255,255,255,0.7)'); g.addColorStop(0.6, 'rgba(255,255,255,0.25)'); g.addColorStop(1, 'rgba(255,255,255,0)');
    c.fillStyle = g; c.fillRect(0, 0, r * 2, r * 2);
  }));
  // Planting plots: tilled, sprouting, ripe, cut. Each is a small mound of darker soil in the field.
  const bed = (c, w, y) => { R(c, '#3a241c', 1, y + 1, w - 2, 8); R(c, '#5a3a2c', 2, y, w - 4, 7); for (let i = 0; i < w - 6; i += 5) { R(c, '#7a5240', 3 + i, y + 1 + (i % 2), 3, 1); R(c, '#4a2e24', 4 + i, y + 4, 3, 1); } };
  canvasTex(scene, 'ch1_plot0', 30, 10, c => { bed(c, 30, 0); [6, 14, 22].forEach(x => R(c, '#2a1814', x, 3, 3, 2)); });
  canvasTex(scene, 'ch1_sprout', 30, 16, c => { bed(c, 30, 6); [4, 10, 16, 22].forEach((x, i) => { const y = 4 + (i % 2) * 2; R(c, '#3f7a3a', x + 1, y, 1, 6); R(c, '#8ac45a', x + 2, y - 2, 2, 3); R(c, '#6aa64a', x - 1, y, 2, 2); }); });
  canvasTex(scene, 'ch1_wheat', 30, 26, c => {
    bed(c, 30, 16);
    for (let i = 0; i < 13; i++) { const x = 2 + i * 2, y = 2 + (i * 5) % 6; R(c, i % 2 ? '#8a7a38' : '#a8944a', x, y + 6, 1, 17 - y); R(c, '#c89030', x, y, 2, 7); R(c, '#f0c850', x, y, 1, 6); R(c, '#fff0a0', x, y - 1, 1, 2); }
  });
  canvasTex(scene, 'ch1_stubble', 30, 12, c => { bed(c, 30, 2); for (let i = 0; i < 9; i++) { R(c, '#d8b45a', 3 + i * 3, 1 + (i % 2), 1, 5); R(c, '#a88440', 4 + i * 3, 2 + (i % 2), 1, 4); } });
  // A crack of blue rift light, for the ways between ages.
  canvasTex(scene, 'ch1_rift', 12, 30, c => {
    const pts = [[6, 0], [4, 5], [7, 9], [4, 14], [8, 19], [5, 24], [6, 29]];
    for (let i = 0; i < pts.length - 1; i++) {
      const [x0, y0] = pts[i], [x1, y1] = pts[i + 1];
      for (let y = y0; y <= y1; y++) {
        const x = Math.round(x0 + (x1 - x0) * (y - y0) / Math.max(1, y1 - y0));
        R(c, 'rgba(90,140,255,0.35)', x - 3, y, 7, 1); R(c, '#5a8cff', x - 1, y, 3, 1); R(c, '#dff4ff', x, y, 1, 1);
      }
    }
  });
}

// Years for the "which came first" reveal. Very old dates read as years ago.
function when(year) {
  if (year <= -20000) {
    const a = -year;
    return a >= 1e6 ? `about ${a / 1e6} million years ago` : `about ${a.toLocaleString('en-US')} years ago`;
  }
  return year < 0 ? `about ${-year} BCE` : `about ${year} CE`;
}

// What a finished mini-game gives.
const GAMES = {
  firedrill: { play: fireDrill, win: { set: ['fire_lit'] } },
  migration: {
    play: migration,
    win: {
      set: ['migrated'], shards: 1,
      note: 'Humans first evolved in East Africa. The most important migration went into the Middle East, and from there to East Asia and to Central Asia and Europe. People crossed the Indian Ocean to Australia, and about 25,000 years ago a land bridge to Alaska. From there they spread overland and by boat along the Pacific Coast, all the way to Chile.'
    }
  },
  canals: {
    play: canals,
    win: {
      set: ['canals_done'], shards: 1,
      note: 'River valley farming needed irrigation systems. These required greater coordination among villages and clearer definitions of property rights, which pushed people toward stronger governments.'
    }
  },
  cuneiform: {
    play: cuneiform,
    win: {
      set: ['scribe_done'], shards: 1,
      note: 'Civilizations introduced writing, beginning with the cuneiform of the Sumerians in Mesopotamia, made by pressing wedge-shaped marks into clay. Schools for scribes were strict: students were often whipped or put in cages to be laughed at.'
    }
  }
};

// How far each flame lights the cave (map pixels): a fat lamp, your torch, and no torch at all.
const LAMP_LIGHT = { up: 12, core: 46, reach: 132 }, TORCH_LIGHT = { up: 18, core: 84, reach: 176 }, NO_TORCH = { up: 10, core: 26, reach: 150, s: 0.8 };

const LAMP_NOTE = 'Figure 1.2 shows prehistoric paintings of animals on the wall of a cave in Lascaux, France, from 15,000 to 10,000 BCE. They show how central the hunt was to the economy and beliefs of hunting and gathering peoples.';
const PEN = { x0: 27, x1: 31, y0: 3, y1: 5 };   // inside the village goat pen, in tiles
const RAIDS_NEEDED = 3;

export default class Ch1WorldScene extends WorldScene {
  constructor() {
    super();
    this.sys.settings.key = 'Ch1World';
  }

  create() {
    paintWorlds(this, WORLDS);   // first, so its better drawn goats stand in for the old ones
    makeCreatures(this);
    makeExtras(this);
    this.mini = null;
    this.dark = null;
    this.raiders = [];
    super.create();
    // The goal arrow: always points at what to do next.
    this.goalArrow = this.add.graphics().setDepth(99);   // not this.guide: WorldScene keeps its own quest Guide there
    this.guideAt = 0;
    this.guideTarget = null;
    // The cave's darkness: one screen-sized layer with lights cut out each frame.
    this.dark = this.add.renderTexture(0, 0, W, H).setOrigin(0).setDepth(65).setVisible(false);
    this.updateDark();
  }

  // ---------- tiles ----------

  tileSet() { return ch1Tiles; }

  blankGround(id) {   // worlds.js paints the whole place, so the old tiles are not needed
    if (!WORLDS[id]) return null;
    canvasTex(this, 'c1_blank', 4, 4, () => {});
    return 'c1_blank';
  }

  paintArea(rows, area) {
    ['worldmap', 'worldmap_b', 'worldmap_top'].forEach(k => { if (this.textures.exists(k)) this.textures.remove(k); });
    const w = Math.max(...rows.map(r => r.length)) * TILE, h = rows.length * TILE;
    const a = this.textures.createCanvas('worldmap', w, h);
    const b = this.textures.createCanvas('worldmap_b', w, h);
    const t = this.textures.createCanvas('worldmap_top', w, h);
    const res = paintCh1(a.getContext(), b.getContext(), t.getContext(), rows, area.era);
    a.refresh(); b.refresh(); t.refresh();
    return res;
  }

  // ---------- areas ----------

  enterArea(id, pos, fromExit) {
    (this.raiders || []).forEach(r => { r.img.destroy(); r.sh.destroy(); });
    this.raiders = [];
    this.raidClock = 2500;
    this.scenery = null;
    this.c1turn = null;
    super.enterArea(id, pos, fromExit);
    const area = this.area;
    this.prowlers = [];
    this.lamps = [];
    this.plots = [];
    this.goats = [];
    this.fires = [];
    this.glows = [];
    this.rifts = [];

    this.rows.forEach((row, ty) => {
      for (let tx = 0; tx < row.length; tx++) {
        const ch = row[tx];
        const x = tx * TILE + 8, y = ty * TILE + 14, eid = `${id}:${tx},${ty}`;
        if (ch === 'F') {
          const img = this.add.image(x, ty * TILE + 13, 'ch1_fire').setOrigin(0.5, 1);
          const { halo: glow, pool } = lamp(this, x, ty * TILE + 6, { r: 54, drop: 8, flicker: false });
          this.layer.add(img);
          this.fires.push({ img, glow, pool, x, y });
        } else if (ch === 'p') {
          if (this.state.taken[eid]) continue;
          const img = this.add.image(x, y, 'ch1_prowler').setOrigin(0.5, 1);
          this.layer.add(img);
          this.prowlers.push({ img, sh: this.shadow(x, y, 'shadow_l'), x, y, home: { x, y }, vx: 0, vy: 0, think: 0, eid, flee: 0, t: 0 });
        } else if (ch === 'q') {
          const lit = !!this.state.taken[eid];
          const img = this.add.image(x, y + 1, lit ? 'ch1_sconce_1' : 'ch1_sconce').setOrigin(0.5, 1);
          const { halo: glow, pool } = lamp(this, x, y - 12, { r: 34, flicker: false });
          glow.setVisible(lit); pool.setVisible(false);   // the light on the floor comes from cavelight.js
          this.layer.add(img);
          this.solid.add(tx + ',' + ty);
          this.lamps.push({ img, glow, pool, x, y, eid, lit });
        } else if (ch === 'u') {
          const stage = this.state.taken[eid] || 0;   // 0 empty, 1 planted, 2 harvested
          const img = this.add.image(x, ty * TILE + 13, 'ch1_plot0').setOrigin(0.5, 1);
          this.layer.add(img);
          const plot = { img, x, y, eid, stage, grow: stage === 1 ? 0 : -1 };
          this.plots.push(plot);
          this.showPlot(plot);
        } else if (ch === 't') {
          let gx = x, gy = y;
          const penned = !!this.state.taken[eid];
          if (penned) { gx = (PEN.x0 + rand(0, PEN.x1 - PEN.x0 + 0.9)) * TILE; gy = (PEN.y0 + rand(0, PEN.y1 - PEN.y0)) * TILE + 14; }
          const img = this.add.image(gx, gy, 'ch1_goat').setOrigin(0.5, 1);
          this.layer.add(img);
          this.goats.push({ img, sh: this.shadow(gx, gy, 'shadow_s'), x: gx, y: gy, eid, penned, vx: 0, vy: 0, think: rand(0, 1500), t: 0 });
        }
      }
    });

    this.scenery = WORLDS[id] ? buildWorld(this, WORLDS[id]) : null;   // the painted place, see worlds.js

    // Rift cracks mark the ways between ages.
    Object.entries(area.exits || {}).forEach(([ch, def]) => {
      if (!def.rift || !this.exits[ch]) return;
      const list = this.exits[ch], e = list[Math.floor(list.length / 2)];
      const img = this.add.image(e.x, e.y + 2, 'ch1_rift').setOrigin(0.5, 1).setBlendMode(Phaser.BlendModes.ADD);
      this.tweens.add({ targets: img, scaleX: 0.7, alpha: 0.75, duration: 500, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
      this.topLayer.add(img);
      this.rifts.push({ img, def });
    });

    // Arriving through the rift from the city lands you beside the gate.
    if (fromExit === 'G' && this.gate) {
      this.px = this.gate.x - TILE; this.py = this.gate.y;
      this.player.setPosition(this.px, this.py);
      this.playerSh.setPosition(this.px, this.py - 1);
      this.moveCamera();
    }

    // The torch you carry once the firekeeper gives it to you.
    this.torch = this.add.image(this.px, this.py, 'ch1_torch').setOrigin(0.5, 1.6).setVisible(false);
    this.layer.add(this.torch);

    // Light: dusk at the rock shelter, near dark in the cave.
    this.cavePlan = area.dark ? cavePlan(this) : null;
    this.torchLight = null;
    if (area.dusk) this.tintRect.setFillStyle(0x2a1440, 0.2);
    if (area.dark) this.tintRect.setFillStyle(0x000000, 0);
    this.syncCounts();
    this.refresh();
    this.updateDark();
  }

  // The counters (animals scared, lamps lit, goats penned, plots harvested) must
  // match what is gone from the map, or a quest can wait for something that no
  // longer exists. Old saves can be out of step, so line them up on every arrival.
  syncCounts() {
    const s = this.state, areas = this.world.areas || {};
    const count = (tile, test) => {
      let n = 0, all = 0;
      Object.entries(areas).forEach(([id, a]) => (a.map || []).forEach((row, ty) => {
        for (let tx = 0; tx < row.length; tx++) if (row[tx] === tile) { all++; if (test(s.taken[`${id}:${tx},${ty}`])) n++; }
      }));
      return { n, all };
    };
    const up = (flag, n) => { if ((s.flags[flag] || 0) < n) s.flags[flag] = n; };
    up('scared', count('p', v => !!v).n);
    up('penned', count('t', v => !!v).n);
    up('harvested', count('u', v => v === 2).n);
    const lamps = count('q', v => !!v);
    up('lamps', lamps.n);
    // The lamp shard comes with the last lamp. Give it now if a save missed it.
    if (lamps.all && lamps.n >= lamps.all && !s.notes.includes(LAMP_NOTE)) { s.shards += 1; s.notes.push(LAMP_NOTE); }
  }

  refresh() {
    super.refresh();
    const s = this.state;
    if (this.c1turn) this.c1turn();
    if (!this.fires) return;
    const lit = !this.area.fireFlag || this.ok(this.area.fireFlag);
    this.fires.forEach(f => { f.img.setVisible(lit); f.glow.setVisible(lit); f.pool.setVisible(lit); });
    this.rifts.forEach(r => r.img.setAlpha(this.ok(r.def.if) ? 1 : 0.35));
    if (this.torch) this.torch.setVisible(!!s.flags.torch);
  }

  // ---------- busy, talk and mini-games ----------

  busy() { return super.busy() || !!this.mini; }

  talk(npc) {
    if (this.busy()) return;
    this.lastNpc = npc;
    super.talk(npc);
  }

  apply(act) {
    if (act && act.game) { this.playGame(act.game); return; }
    super.apply(act);
  }

  playGame(name) {
    const game = GAMES[name];
    if (!game || this.mini) return;
    const npc = this.lastNpc;
    game.play(this, ok => {
      if (!ok) { this.dialog.say([{ name: npc ? npc.def.name : 'Hmm', text: 'Come back and try again whenever you are ready.' }]); return; }
      this.apply(game.win);
      // Hear what the person who set the task has to say now.
      if (npc) this.time.delayedCall(300, () => { if (!this.busy()) this.talk(npc); });
    });
  }

  interact() {
    if (this.busy()) return;
    const s = this.state;
    const lamp = this.lamps.find(l => !l.lit && this.near(l, 22));
    if (lamp && !this.npcs.some(n => this.near(n, 16))) {
      if (!s.flags.torch) { this.dialog.say([{ name: 'A stone lamp', text: 'It is filled with animal fat, but you have nothing to light it with.' }]); return; }
      this.lightLamp(lamp);
      return;
    }
    const plot = this.plots.find(p => this.near(p, 16));
    if (plot && !this.npcs.some(n => this.near(n, 16))) {
      if (this.usePlot(plot)) return;
    }
    super.interact();
  }

  lightLamp(lamp) {
    lamp.lit = true;
    this.state.taken[lamp.eid] = 1;
    lamp.img.setTexture('ch1_sconce_1');
    lamp.glow.setVisible(true);
    sfx.play('pulse');
    burst(this, this.sx(lamp.x), this.sy(lamp.y - 10), 0xffb050, 10, 20);
    const n = this.lamps.filter(l => l.lit).length;
    floatText(this, this.sx(lamp.x), this.sy(lamp.y - 24), `Lamp ${n}/${this.lamps.length}`, '#ffd75e');
    this.apply({ add: { lamps: 1 } });
    if (this.value('lamps') >= this.lamps.length && !this.state.notes.includes(LAMP_NOTE)) {
      this.apply({ shards: 1, note: LAMP_NOTE });
      this.dialog.say([
        { name: 'The cave walls', text: 'In the lamplight the painted animals seem to move. Horses, bulls and deer cover the rock.' },
        { name: `Time shard ${this.state.shards}/${this.need}`, text: LAMP_NOTE }
      ]);
    }
  }

  // Returns true if the plot took the action.
  usePlot(plot) {
    const s = this.state;
    if (plot.stage === 0) {
      if (!s.flags.seeds) { this.dialog.say([{ name: 'A tilled plot', text: 'Good soil. The seed-keeper has the seeds.' }]); return true; }
      plot.stage = 1; plot.grow = 3500;
      s.taken[plot.eid] = 1;
      sfx.play('select');
      floatText(this, this.sx(plot.x), this.sy(plot.y - 14), 'Planted', '#9cff8a');
      this.showPlot(plot);
      this.save();
      return true;
    }
    if (plot.stage === 1 && plot.grow <= 0) {
      plot.stage = 2;
      s.taken[plot.eid] = 2;
      sfx.play('pickup');
      burst(this, this.sx(plot.x), this.sy(plot.y - 8), 0xe8c050, 8, 18);
      this.apply({ add: { harvested: 1 } });
      floatText(this, this.sx(plot.x), this.sy(plot.y - 14), `Harvest ${this.value('harvested')}/${this.plots.length}`, '#ffd75e');
      this.showPlot(plot);
      return true;
    }
    if (plot.stage === 1) { floatText(this, this.sx(plot.x), this.sy(plot.y - 14), 'Still growing...', '#c9b8ff'); return true; }
    return false;
  }

  showPlot(p) {
    const key = p.stage === 0 ? 'ch1_plot0' : p.stage === 2 ? 'ch1_stubble' : p.grow > 0 ? 'ch1_sprout' : 'ch1_wheat';
    p.img.setTexture(key);
  }

  // ---------- questions ----------

  makeQuestion(kind, who) {
    if (kind === 'court') {
      const all = this.world.court || [];
      this.courtLeft = (this.courtLeft && this.courtLeft.length) ? this.courtLeft : shuffle(all.slice());
      const c = this.courtLeft.pop();
      const options = shuffle([c.answer, ...c.wrong]);
      return { title: `${who} asks you`, prompt: c.case, options, answer: options.indexOf(c.answer) };
    }
    const q = super.makeQuestion(kind, who);
    if (kind === 'timeline' && q.reveal) {
      const items = this.chapter.timeline;
      q.reveal = q.options.map(ev => { const it = items.find(o => o.event === ev); return it ? `${ev} (${when(it.year)})` : ev; });
    }
    return q;
  }

  // ---------- frame ----------

  update(time, delta) {
    super.update(time, delta);
    if (this.scenery) tickWorld(this, this.scenery, time);
    const dt = Math.min(delta, 100);
    const s = this.state;
    const free = !this.busy();

    // Fires flicker.
    for (const f of this.fires) {
      if (!f.img.visible) continue;
      f.img.setTexture(Math.floor(time / 140 + f.x) % 2 ? 'ch1_fire_1' : 'ch1_fire');
      f.glow.setAlpha(0.5 + 0.1 * Math.sin(time / 90 + f.x));
    }
    for (const l of this.lamps) if (l.lit) l.glow.setAlpha(0.48 + 0.1 * Math.sin(time / 110 + l.x));

    // The torch rides in your hand.
    if (this.torch.visible) {
      this.torch.setPosition(Math.round(this.px + (this.player.flipX ? -7 : 7)), Math.round(this.py) + 1);
      this.torch.setTexture(Math.floor(time / 120) % 2 ? 'ch1_torch_1' : 'ch1_torch');
    }

    this.updateProwlers(time, dt, free);
    this.updatePlots(dt);
    this.updateGoats(time, dt, free);
    this.updateRaid(time, dt, free);
    this.updateDark(time);
    if (time > this.guideAt) { this.guideAt = time + 250; this.guideTarget = this.findGuide(); }
    this.drawGuide(time);

    // Helpful hints for the things this chapter adds.
    if (free && !this.npcs.some(n => this.near(n, 24))) {
      const lamp = this.lamps.find(l => !l.lit && this.near(l, 22));
      const plot = this.plots.find(p => this.near(p, 16));
      if (lamp) this.hint.setText(s.flags.torch ? 'SPACE: light the lamp' : 'A cold stone lamp');
      else if (plot && plot.stage === 0 && s.flags.seeds) this.hint.setText('SPACE: plant seeds');
      else if (plot && plot.stage === 1 && plot.grow <= 0) this.hint.setText('SPACE: harvest');
    }
  }

  // ---------- the goal arrow ----------

  // Where the player should head next: a person, a thing, or the exit toward the right area.
  findGuide() {
    const here = this.state.area;
    const step = this.currentStep();
    let wants;
    if (step && step.door) wants = [{ area: step.door[0], door: step.door[1] }];   // a step inside a house (core/indoor.js)
    else if (step) wants = (step.where || []).filter(w => this.ok(w.if) && !(w.until && this.ok(w.until)));
    else if (this.state.shards >= this.need) {
      if (here === 'cave' && this.gate && Math.hypot(this.gate.x - this.px, this.gate.y - this.py) < 160) return { x: this.gate.x, y: this.gate.y, lift: 40 };
      wants = [{ area: 'city', exit: '}' }];
    } else {
      // Every quest is done but more shards are needed: someone with news, a loose shard, or the city.
      const near = arr => arr.reduce((b, o) => (!b || this.dist(o) < this.dist(b) ? o : b), null);
      const npc = near(this.npcs.filter(n => this.pickTalk(n).mark));
      if (npc) return { x: npc.x, y: npc.y, lift: 44 };
      const shard = near(this.shards.filter(o => o.img && o.img.active));
      if (shard) return { x: shard.x, y: shard.y, lift: 16 };
      return here === 'city' ? null : this.routeTo('city');
    }
    for (const w of wants) {
      if (w.area && w.area !== here) return this.routeTo(w.area);
      const p = this.pointFor(w);
      if (p) return p;
    }
    return null;
  }

  currentStep() {
    for (const q of this.world.quests || []) {
      if (q.start && !this.ok(q.start)) continue;
      const step = q.steps.find(st => !this.ok(st.done));
      if (step) return step;
    }
    return null;
  }

  dist(o) { return Math.hypot(o.x - this.px, o.y - this.py); }

  pointFor(w) {
    const near = arr => arr.reduce((b, o) => (!b || this.dist(o) < this.dist(b) ? o : b), null);
    let o = null, lift = 18;
    if (w.door) { const d = doorTarget(this, w.door); return d ? { x: d.x, y: d.y, lift: d.h } : null; }
    if (w.npc) { o = this.npcs.find(n => n.def.name === w.npc); lift = 44; }
    else if (w.exit) return this.exitPoint(w.exit);
    else if (w.kind === 'lamp') o = near(this.lamps.filter(l => !l.lit));
    else if (w.kind === 'plot') o = near(this.plots.filter(p => p.stage === 0 || (p.stage === 1 && p.grow <= 0))) || near(this.plots.filter(p => p.stage === 1));
    else if (w.kind === 'basket') o = near(this.items.filter(it => it.def.sprite === 'ch1_basket' && it.img.active && it.img.visible));
    else if (w.kind === 'prowler') { o = near(this.prowlers.filter(p => p.img && p.img.active)); lift = 24; }
    else if (w.kind === 'raider') { o = near(this.raiders.filter(r => r.img && r.img.active)); lift = 34; }
    else if (w.kind === 'goat') o = near(this.goats.filter(g => !g.penned));
    return o ? { x: o.x, y: o.y, lift } : null;
  }

  exitPoint(ch) {
    const list = this.exits[ch];
    if (!list || !list.length) return null;
    const e = list[Math.floor(list.length / 2)];
    return { x: e.x, y: e.y, lift: 20 };
  }

  // The areas sit in a line through time. Head forward or back toward the one you need.
  routeTo(area) {
    const order = ['shelter', 'cave', 'village', 'city'];
    const a = order.indexOf(this.state.area), b = order.indexOf(area);
    if (a < 0 || b < 0 || a === b) return null;
    return this.exitPoint(b > a ? '>' : '<');
  }

  drawGuide(time) {
    const g = this.goalArrow;
    g.clear();
    const t = this.guideTarget;
    if (!t || this.busy() || this.mini || this.leaving) return;
    const Z = this.Z, bob = Math.sin(time / 180) * 2;
    const tx = this.sx(t.x), ty = this.sy(t.y - t.lift), fy = this.sy(t.y);
    const L = 10, R = W - 10, T = 26, B = H - 24;
    g.setAlpha(0.75 + 0.25 * Math.sin(time / 140));
    if (tx > L && tx < R && fy > T && fy < B) {
      // On screen: a bobbing arrow over the target, kept below the top bar.
      const y = Math.max(ty, T) + bob;
      g.fillStyle(0x2a1c14, 1).fillTriangle(tx - 7, y - 9, tx + 7, y - 9, tx, y + 1);
      g.fillStyle(0xffd75e, 1).fillTriangle(tx - 5, y - 8, tx + 5, y - 8, tx, y - 1);
      return;
    }
    // Off screen: an arrow at the edge, pointing the way.
    const px = this.sx(this.px), py = this.sy(this.py - 10);
    const dx = this.sx(t.x) - px, dy = this.sy(t.y) - py;
    const k = Math.min(dx > 0 ? (R - px) / dx : dx < 0 ? (L - px) / dx : Infinity, dy > 0 ? (B - py) / dy : dy < 0 ? (T - py) / dy : Infinity);
    const ex = px + dx * k, ey = py + dy * k, a = Math.atan2(dy, dx);
    const pt = (r, da) => [ex + Math.cos(a + da) * r - Math.cos(a) * bob, ey + Math.sin(a + da) * r - Math.sin(a) * bob];
    const tri = (r, w, col) => {
      const [x1, y1] = pt(r, 0), [x2, y2] = pt(w, 2.5), [x3, y3] = pt(w, -2.5);
      g.fillStyle(col, 1).fillTriangle(x1, y1, x2, y2, x3, y3);
    };
    tri(9, 9, 0x2a1c14);
    tri(7, 7, 0xffd75e);
  }

  // Wild animals: they stalk you in the dark scrub, and only fire drives them off.
  updateProwlers(time, dt, free) {
    const torch = !!this.state.flags.torch;
    for (let i = this.prowlers.length - 1; i >= 0; i--) {
      const p = this.prowlers[i];
      const dx = this.px - p.x, dy = this.py - p.y, d = Math.hypot(dx, dy) || 1;
      if (p.flee > 0) {
        p.flee -= dt;
        p.x -= dx / d * 70 * dt / 1000; p.y -= dy / d * 70 * dt / 1000;
        p.img.setAlpha(Math.min(1, p.flee / 600));
        if (p.flee <= 0) { p.img.destroy(); p.sh.destroy(); this.prowlers.splice(i, 1); continue; }
      } else if (free && torch && d < 52) {
        p.flee = 1400;
        this.state.taken[p.eid] = 1;
        sfx.play('whoosh');
        floatText(this, this.sx(p.x), this.sy(p.y - 20), 'It runs from the fire!', '#ffb050');
        this.apply({ add: { scared: 1 } });
      } else {
        let sp = 12;
        if (!torch && d < 60 && free) { p.vx = dx / d; p.vy = dy / d; sp = 20; }   // stalking you
        else {
          p.think -= dt;
          if (p.think <= 0) {
            p.think = rand(900, 2400);
            const a = Math.random() * Math.PI * 2, idle = Math.random() < 0.35;
            const hx = p.home.x - p.x, hy = p.home.y - p.y, far = Math.hypot(hx, hy) > 40;
            p.vx = idle ? 0 : far ? hx / Math.hypot(hx, hy) : Math.cos(a);
            p.vy = idle ? 0 : far ? hy / Math.hypot(hx, hy) : Math.sin(a);
          }
        }
        const nx = p.x + p.vx * sp * dt / 1000, ny = p.y + p.vy * sp * dt / 1000;
        if (this.free(nx, ny) && !this.inCamp(nx, ny)) { p.x = nx; p.y = ny; } else p.think = 0;
        if (free && !torch && d < 13 && this.invuln <= 0) {
          // A snap and a shove back. You need fire for this.
          this.invuln = 1400;
          sfx.play('hit');
          this.cameras.main.shake(160, 0.005);
          const bx = this.px + dx / d * 16, by = this.py + dy / d * 16;
          if (this.free(bx, by)) { this.px = bx; this.py = by; }
          floatText(this, this.sx(this.px), this.sy(this.py - 24), 'You need fire!', '#ff8a8a');
        }
      }
      if (Math.abs(p.vx) > 0.1 && !p.flee) p.img.setFlipX(p.vx < 0);
      if (p.flee) p.img.setFlipX(dx > 0);
      p.t += dt;
      const moving = p.flee > 0 || Math.abs(p.vx) + Math.abs(p.vy) > 0.1;
      p.img.setTexture(moving && Math.floor(p.t / 160) % 2 ? 'ch1_prowler_1' : 'ch1_prowler').setPosition(Math.round(p.x), Math.round(p.y));
      p.sh.setPosition(Math.round(p.x), Math.round(p.y) - 1).setAlpha(p.img.alpha);
    }
  }

  // Animals keep clear of the people under the rock overhang.
  inCamp(x, y) { return this.area.era === 'shelter' && y < 8 * TILE + 8 && x > 5 * TILE && x < 27 * TILE; }

  updatePlots(dt) {
    for (const p of this.plots) {
      if (p.stage === 1 && p.grow > 0) {
        p.grow -= dt;
        if (p.grow <= 0) { this.showPlot(p); burst(this, this.sx(p.x), this.sy(p.y - 8), 0xe8c050, 6, 12); }
      }
    }
  }

  // Goats graze, and back away from you. Herd them into the pen.
  updateGoats(time, dt, free) {
    const herding = this.ok('goats_start') && !this.ok('goats_done');
    for (const g of this.goats) {
      const dx = g.x - this.px, dy = g.y - this.py, d = Math.hypot(dx, dy) || 1;
      let sp = 10;
      if (free && herding && !g.penned && d < 34) { g.vx = dx / d; g.vy = dy / d; sp = 44; g.think = 400; }
      else {
        g.think -= dt;
        if (g.think <= 0) {
          g.think = rand(1200, 3200);
          const a = Math.random() * Math.PI * 2, idle = Math.random() < 0.5;
          g.vx = idle ? 0 : Math.cos(a); g.vy = idle ? 0 : Math.sin(a);
        }
      }
      let nx = g.x + g.vx * sp * dt / 1000, ny = g.y + g.vy * sp * dt / 1000;
      const ok = (x, y) => this.free(x, y) && (!g.penned || this.inPen(x, y)) && !this.area.exits?.[this.tileAt(x, y)];
      if (!ok(nx, ny)) {   // slide along whatever is in the way
        if (ok(nx, g.y)) ny = g.y; else if (ok(g.x, ny)) nx = g.x; else { nx = g.x; ny = g.y; g.think = 0; }
      }
      g.x = nx; g.y = ny;
      if (Math.abs(g.vx) > 0.1) g.img.setFlipX(g.vx < 0);
      g.t += dt;
      const moving = Math.abs(g.vx) + Math.abs(g.vy) > 0.1;
      g.img.setTexture(moving && Math.floor(g.t / (sp > 20 ? 110 : 260)) % 2 ? 'ch1_goat_1' : 'ch1_goat').setPosition(Math.round(g.x), Math.round(g.y));
      g.sh.setPosition(Math.round(g.x), Math.round(g.y) - 1);
      if (herding && !g.penned && this.inPen(g.x, g.y)) {
        g.penned = true;
        this.state.taken[g.eid] = 1;
        sfx.play('ok');
        floatText(this, this.sx(g.x), this.sy(g.y - 18), 'Baa! Penned.', '#9cff8a');
        this.apply({ add: { penned: 1 } });
      }
    }
  }

  inPen(x, y) {
    const tx = Math.floor(x / TILE), ty = Math.floor((y - 3) / TILE);
    return this.area.era === 'farm' && tx >= PEN.x0 && tx <= PEN.x1 && ty >= PEN.y0 && ty <= PEN.y1;
  }

  // Raiders come for the stored grain. Catch them by answering what happened
  // when people began to farm.
  updateRaid(time, dt, free) {
    const s = this.state;
    const granary = this.props.find(p => p.def.sprite === 'ch1_granary');
    const on = granary && this.ok('raid_on') && (s.flags.caught || 0) < RAIDS_NEEDED;
    if (on && free) {
      this.raidClock -= dt;
      if (this.raidClock <= 0 && this.raiders.length < 2) {
        this.raidClock = rand(3500, 6000);
        const from = pick([[33, 10], [32, 18], [33, 19]]);
        const x = from[0] * TILE + 8, y = from[1] * TILE + 14;
        const img = this.add.image(x, y, 'ch1_raider').setOrigin(0.5, 1);
        this.layer.add(img);
        this.raiders.push({ img, sh: this.shadow(x, y), x, y, t: 0, flee: 0 });
        sfx.play('alert');
      }
    }
    const gx = granary ? granary.img.x : 0, gy = granary ? granary.img.y + 12 : 0;
    for (let i = this.raiders.length - 1; i >= 0; i--) {
      const r = this.raiders[i];
      const drop = () => { r.img.destroy(); r.sh.destroy(); this.raiders.splice(i, 1); };
      // Running away: off toward the east edge, then gone.
      if (r.flee > 0 || !on) {
        if (!(r.flee > 0)) r.flee = 2000;
        r.flee -= dt;
        const ex = 34 * TILE - r.x, ey = 10 * TILE + 14 - r.y, ed = Math.hypot(ex, ey) || 1;
        const nx = r.x + ex / ed * 60 * dt / 1000, ny = r.y + ey / ed * 60 * dt / 1000;
        if (this.free(nx, ny)) { r.x = nx; r.y = ny; } else if (this.free(nx, r.y)) r.x = nx; else r.y = ny;
        r.t += dt;
        this.drawRaider(r, ex, ey);
        r.img.setAlpha(Math.min(1, r.flee / 500));
        if (r.flee <= 0 || r.x > 33 * TILE + 4) drop();
        continue;
      }
      const dx = gx - r.x, dy = gy - r.y, d = Math.hypot(dx, dy) || 1;
      if (free) {
        let nx = r.x + dx / d * 20 * dt / 1000, ny = r.y + dy / d * 20 * dt / 1000;
        if (!this.free(nx, ny)) { if (this.free(nx, r.y)) ny = r.y; else if (this.free(r.x, ny)) nx = r.x; else { nx = r.x; ny = r.y + 20 * dt / 1000; } }
        r.x = nx; r.y = ny;
        r.t += dt;
      }
      this.drawRaider(r, dx, dy);
      if (d < 16 && free) {
        // Reached the grain: grabs a sack and runs.
        r.flee = 1800;
        sfx.play('bad');
        floatText(this, this.sx(gx), this.sy(gy - 30), 'Grain stolen!', '#ff8a8a');
        continue;
      }
      if (free && this.invuln <= 0 && this.near(r, 12)) {
        this.ask(this.makeQuestion('cause', 'A raider'), ok => {
          if (ok) {
            r.flee = 2000;
            burst(this, this.sx(r.x), this.sy(r.y - 10), 0xffd75e, 10, 24);
            this.apply({ add: { caught: 1 } });
            const n = this.value('caught');
            floatText(this, this.sx(this.px), this.sy(this.py - 24), n >= RAIDS_NEEDED ? 'The raiders give up!' : `Raider chased off ${n}/${RAIDS_NEEDED}`, '#ffd75e');
          } else {
            this.invuln = 1500;
            this.cameras.main.shake(160, 0.005);
          }
        });
        break;
      }
    }
  }

  drawRaider(r, dx, dy) {
    const fr = Math.floor(r.t / 150) % 2 === 1;
    r.img.setFlipX(dx < 0);
    r.img.setTexture(this.frame('ch1_raider', fr, dy < 0 && Math.abs(dy) > Math.abs(dx))).setPosition(Math.round(r.x), Math.round(r.y) - (fr ? 1 : 0));
    r.sh.setPosition(Math.round(r.x), Math.round(r.y) - 1);
  }

  // The cave is dark except around your torch, lit lamps and the rift gate.
  updateDark(time = 0) {
    if (!this.dark) return;
    const on = !!(this.area && this.area.dark);
    this.dark.setVisible(on);
    if (!on) return;
    const rt = this.dark;
    rt.clear();
    rt.fill(0x07040c, 0.93);
    const hole = (key, x, y) => { const r = this.textures.get(key).getSourceImage().width / 2; rt.erase(key, Math.round(x - r), Math.round(y - r)); };
    const mine = this.state.flags.torch ? TORCH_LIGHT : NO_TORCH;
    if (!this.cavePlan) return;
    if (!this.torchLight) this.torchLight = flame(this, this.cavePlan, 'ch1_torchlight', this.px, this.py - 2, mine);
    moveFlame(this, this.torchLight, this.px, this.py - 2, mine);
    cutFlame(this, rt, this.torchLight, time, 0);
    for (const l of this.lamps) if (l.lit) {
      if (!l.light) l.light = flame(this, this.cavePlan, 'ch1_lamplight_' + l.eid, l.x, l.y - 2, LAMP_LIGHT);
      cutFlame(this, rt, l.light, time, l.x + l.y);
    }
    if (this.gate && this.state.shards >= this.need) hole('ch1_light_m', this.sx(this.gate.x), this.sy(this.gate.y - 12));
    for (const r of this.rifts) if (this.ok(r.def.if)) hole('ch1_light_s', this.sx(r.img.x), this.sy(r.img.y - 14));
  }
}

// Paints the chapter's creatures as soon as the game starts, so the boss
// fight has its sprite even when it is played on its own.
export class Ch1ArtScene extends Phaser.Scene {
  constructor() { super({ key: 'Ch1Art', active: true }); }
  create() {
    makeCreatures(this);
    this.scene.stop();
  }
}

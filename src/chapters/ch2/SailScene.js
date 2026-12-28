// Chapter 2: the Monsoon Sea. You sail a dhow between the trading towns.
//
//  - The wind is the monsoon. It blows out to sea in winter and toward the land
//    in summer, and turns every so often. A bar shows when it will turn.
//  - Sailing with the wind is fast, across it is fastest, and straight into it
//    is impossible. A dhow's triangular lateen sail lets it zigzag (tack)
//    against the wind, so you can still go anywhere: just not in a straight line.
//  - Sail into a harbour and press SPACE to go ashore. Caravan stops carry you
//    over land. Signs tell you about places you cannot sail to.
//  - Rift wisps on the water, only if the chapter lists any (none now, the echoes on land took over).
//
// The picture and the land grid come from tools/ch2/paint_ch2.py. Ports,
// cargo and signs are set in the chapter JSON under world.sea.
// Progress is the same save as the towns (WorldScene), so flags, shards and
// combo carry over both ways.

import { testOn } from '../../core/testmode.js';
import { W, H } from '../../config.js';
import { fitCamera } from '../../core/pixel.js';
import { txt, button, burst, floatText, fitHint } from '../../core/ui.js';
import { DialogBox } from '../../core/dialog.js';
import { music } from '../../core/music.js';
import { sfx } from '../../core/sfx.js';
import { loadSave, storeSave, saveId } from '../../core/save.js';
import { QuestionDeck } from '../../data/QuestionDeck.js';
import { makeChoices } from '../../data/choices.js';
import { clamp, shuffle, rand, pick } from '../../core/util.js';
import { currentStep } from '../../core/guide.js';

// Chapter 2's own recordings (made with ElevenMusic). Registered when the game loads this file.
music.addFiles(
  { ch2_story: 'assets/music/ch2/ch2-story.mp3', ch2_sail: 'assets/music/ch2/ch2-sail.mp3' },
  { ch2_story: 'story', ch2_sail: 'caravan' });

const TOP = 16, BOT = 15;                // HUD bars
const MAX_SPEED = 74;                    // px per second at the best angle
const TURN = 2.4;                        // radians per second
const SEASON_MS = 38000;                 // how long each monsoon lasts
const WARN_MS = 7000;                    // the bar flashes this long before it turns
const DH = 48, DN = 16;                  // dhow sheet: 48 px cells, 16 headings
const COMBO_PER_WISP = 12, COMBO_CAP = 60;
const QUIZ_KINDS = ['vocab', 'cause', 'region', 'timeline'];
const TAU = Math.PI * 2;
const wrapA = a => ((a % TAU) + TAU) % TAU;
const diffA = (a, b) => { const d = wrapA(a - b); return d > Math.PI ? d - TAU : d; };

// Wind directions, as the direction the wind blows TOWARD (screen y points down).
const SEASONS = {
  winter: { to: Math.PI * 0.75, name: 'WINTER WIND', sub: 'blows out to sea', col: 0x9fd8ff, css: '#9fd8ff' },
  summer: { to: -Math.PI * 0.25, name: 'SUMMER WIND', sub: 'blows toward land', col: 0xffc46b, css: '#ffc46b' }
};

// How fast a lateen-rigged dhow goes at angle `a` off the wind
// (0 = wind straight behind, PI = sailing straight into it).
export function sailFactor(a) {
  a = Math.abs(a);
  if (a <= Math.PI / 2) return 0.8 + 0.2 * Math.sin(a);            // running and reaching
  if (a <= Math.PI * 0.75) return 1 - (a - Math.PI / 2) / (Math.PI / 4) * 0.45;   // close to the wind
  if (a <= Math.PI * 0.8) return 0.55 - (a - Math.PI * 0.75) / (Math.PI * 0.05) * 0.45;
  return 0.1;                                                         // into the wind: the sail just flaps
}

export default class SailScene extends Phaser.Scene {
  constructor() { super('Sail'); }

  init(cfg) { this.cfg = cfg; }

  preload() {
    const sea = this.cfg.chapter.world.sea;
    if (!this.textures.exists('ch2_sea')) this.load.image('ch2_sea', sea.image);
    if (!this.textures.exists('ch2_dhow')) this.load.spritesheet('ch2_dhow', sea.dhow, { frameWidth: DH, frameHeight: DH });
    if (!this.cache.json.exists('ch2_sea')) this.load.json('ch2_sea', sea.data);
  }

  create() {
    fitCamera(this);
    const chapter = this.cfg.chapter, world = chapter.world;
    this.chapter = chapter; this.world = world; this.seaDef = world.sea;
    this.data8 = this.cache.json.get('ch2_sea');
    this.need = world.shardsNeeded || 5;
    this.deck = new QuestionDeck(chapter.vocab);
    this.quiz = null; this.overlay = null; this.leaving = false; this.invuln = 0;

    this.saveKey = saveId(chapter.id, this.cfg.room);
    this.state = loadSave(this.saveKey) || { area: world.start, x: null, y: null, flags: {}, taken: {}, shards: 0, charge: 0, notes: [] };
    this.state.atSea = 1;
    this.state.taken = this.state.taken || {};
    this.state.flags = this.state.flags || {};
    // A save from before an indoor step was added has already done what follows it (as in core/doors.js).
    for (const q of world.quests || []) for (const st of q.steps) if (st.after && this.state.flags[st.after]) this.state.flags[st.done] = 1;
    const s = this.state;

    // Where the dhow starts: back where you left it, at the harbour of the town you just left, or the start.
    const ports = this.data8.ports;
    const portOf = area => Object.keys(this.seaDef.ports).find(id => this.seaDef.ports[id].area === area);
    const from = this.cfg.from && portOf(this.cfg.from);
    if (from && ports[from]) {
      const p = ports[from], t = p.town || [p.x, p.y - 20];
      this.bx = p.x; this.by = p.y; this.heading = Math.atan2(p.y - t[1], p.x - t[0]);
      // Push off a little so you do not dock again straight away.
      for (let i = 0; i < 30 && !this.water(this.bx, this.by); i++) { this.bx += Math.cos(this.heading) * 2; this.by += Math.sin(this.heading) * 2; }
      this.bx += Math.cos(this.heading) * 14; this.by += Math.sin(this.heading) * 14;
      if (!this.water(this.bx, this.by)) { this.bx = p.x; this.by = p.y; }
    } else if (s.sea) { this.bx = s.sea.x; this.by = s.sea.y; this.heading = s.sea.h; }
    else { [this.bx, this.by] = this.data8.start; this.heading = -Math.PI / 4; }
    this.seasonT = s.sea ? s.sea.t || 0 : 0;
    this.season = s.sea && s.sea.season ? s.sea.season : 'summer';
    this.speed = 0;
    this.lastDock = from || null;

    // ---- the world: one big painted chart in a container we slide around ----
    this.layer = this.add.container(0, 0);
    this.layer.add(this.add.image(0, 0, 'ch2_sea').setOrigin(0));
    this.wakeLayer = this.add.container(0, 0); this.layer.add(this.wakeLayer);
    this.crests = [];
    for (let i = 0; i < 46; i++) {
      const c = this.add.rectangle(0, 0, 3, 1, 0xeefaff, 0).setOrigin(0.5);
      this.layer.add(c); this.crests.push({ img: c, t: rand(0, 2000), life: 1 });
    }
    this.markers = [];
    Object.entries(this.seaDef.ports).forEach(([id, def]) => {
      const p = ports[id]; if (!p) return;
      const label = txt(this, p.x, p.y - 30, def.label || p.name || id, { ox: 0.5, oy: 1, color: '#fff2c8' }).setFontSize(14);
      const bg = this.add.rectangle(p.x, p.y - 31, label.width + 8, 13, 0x150f22, 0.78).setOrigin(0.5, 1).setStrokeStyle(1, 0xe8b84a);
      const ring = this.add.ellipse(p.x, p.y, 18, 8).setStrokeStyle(1, 0xfff2c8, 0.9);
      this.tweens.add({ targets: ring, scaleX: 1.6, scaleY: 1.6, alpha: 0, duration: 1400, repeat: -1 });
      this.layer.add([ring, bg, label]);
      this.markers.push({ id, def, p, label, bg });
    });
    this.wisps = [];
    (this.seaDef.wisps || []).forEach(([x, y], i) => {
      const eid = 'sea:' + i;
      if (s.taken[eid]) return;
      const img = this.add.image(x, y, 'wisp').setOrigin(0.5, 1);
      const glow = this.add.ellipse(x, y, 12, 4, 0x2a1050, 0.35);
      this.layer.add([glow, img]);
      this.wisps.push({ img, glow, x, y, hx: x, hy: y, vx: 0, vy: 0, think: 0, eid });
    });
    // A ring of ripples where the hull meets the water (the dark water and foam are painted on the sprite).
    this.boatSh = this.add.ellipse(0, 0, 30, 10).setStrokeStyle(1, 0xeefaff, 0.55);
    this.tweens.add({ targets: this.boatSh, scaleX: 1.45, scaleY: 1.45, alpha: 0, duration: 1300, repeat: -1 });
    // Gold arrow over the harbour you need next.
    this.beacon = this.add.triangle(0, 0, -6, 0, 6, 0, 0, 10, 0xffd75e).setStrokeStyle(1, 0x3a2600).setVisible(false);
    this.layer.add(this.beacon);
    this.boat = this.add.sprite(0, 0, 'ch2_dhow', 0).setOrigin(0.5, 0.75);
    this.layer.add([this.boatSh, this.boat]);

    // ---- wind streaks, in screen space, drifting with the wind ----
    this.streaks = [];
    for (let i = 0; i < 26; i++) {
      const r = this.add.rectangle(0, 0, 12, 1, 0xffffff, 0.5).setOrigin(0.5).setDepth(40);
      this.streaks.push({ img: r, x: rand(0, W), y: rand(TOP, H - BOT), len: rand(8, 18), ph: rand(0, 6.28) });
    }

    // ---- HUD ----
    this.add.rectangle(0, 0, W, TOP, 0x000000, 0.72).setOrigin(0).setDepth(100);
    txt(this, 4, 0, this.seaDef.name || 'The sea', { color: '#c9b8ff' }).setDepth(101);
    this.shardText = txt(this, W / 2, 0, '', { ox: 0.5, color: '#7df0ff' }).setDepth(101);
    this.chargeText = txt(this, W - 4, 0, '', { ox: 1, color: '#ffd75e' }).setDepth(101);
    this.add.rectangle(0, H - BOT, W, BOT, 0x000000, 0.72).setOrigin(0).setDepth(100);
    this.hint = txt(this, 6, H - 16, '', { color: '#ffffff' }).setDepth(101);
    const mb = txt(this, W - 4, H - 16, '[Q] Menu', { ox: 1, color: '#ffd75e' }).setDepth(101);
    mb.setInteractive({ useHandCursor: true }).on('pointerdown', () => this.askQuit());
    fitHint(this, this.hint, mb);

    const panel = (x, y, w, h) => this.add.rectangle(x, y, w, h, 0x18142a, 0.86).setOrigin(0).setStrokeStyle(1, 0xe8b84a).setDepth(102);
    panel(4, TOP + 4, 120, 40);
    this.windName = txt(this, 44, TOP + 5, '', { color: '#ffd75e' }).setDepth(103);
    this.windSub = txt(this, 44, TOP + 17, '', { color: '#d8d4ee' }).setFontSize(13).setDepth(103);
    this.add.ellipse(23, TOP + 24, 30, 30, 0x2a2440).setStrokeStyle(1, 0x8a84b8).setDepth(103);
    this.windArrow = this.add.triangle(23, TOP + 24, 0, -3, 0, 3, 10, 0, 0xffffff).setDepth(104);
    this.windTail = this.add.rectangle(23, TOP + 24, 14, 2, 0xffffff).setOrigin(1, 0.5).setDepth(104);
    this.add.rectangle(44, TOP + 32, 74, 5, 0x3a3456).setOrigin(0).setDepth(103);
    this.seasonBar = this.add.rectangle(44, TOP + 32, 74, 5, 0xffffff).setOrigin(0).setDepth(104);

    panel(W - 112, TOP + 4, 108, 26);
    txt(this, W - 108, TOP + 4, 'SPEED', { color: '#ffd75e' }).setFontSize(13).setDepth(103);
    this.speedPips = [0, 1, 2, 3, 4].map(i => this.add.rectangle(W - 70 + i * 13, TOP + 9, 10, 6, 0x3a3456).setOrigin(0).setDepth(103));
    this.sailText = txt(this, W - 108, TOP + 15, '', { color: '#d8d4ee' }).setFontSize(13).setDepth(103);

    this.cargoBox = panel(4, H - BOT - 40, 10, 26);   // room for a two line goal below
    this.cargoLabel = txt(this, 8, H - BOT - 40, 'CARGO', { color: '#ffd75e' }).setFontSize(13).setDepth(103);
    this.cargoText = txt(this, 8, H - BOT - 29, '', { color: '#f3ecdc' }).setFontSize(13).setDepth(103);

    this.guideArrow = this.add.triangle(0, 0, 0, -6, 0, 6, 13, 0, 0xffd75e).setStrokeStyle(1, 0x3a2600).setDepth(60).setVisible(false);
    this.guideLabel = txt(this, 0, 0, '', { ox: 0.5, oy: 0.5, color: '#ffd75e' }).setFontSize(13).setDepth(60).setVisible(false);
    this.buildRoutes();
    this.dialog = new DialogBox(this, { y: H - 100, h: 82 });
    this.keys = this.input.keyboard.addKeys('W,A,S,D,UP,DOWN,LEFT,RIGHT');
    this.input.keyboard.on('keydown-SPACE', () => this.interact());
    this.input.keyboard.on('keydown-ENTER', () => this.interact());
    this.input.keyboard.on('keydown-Q', () => this.askQuit());
    this.input.keyboard.on('keydown-ESC', () => this.askQuit());
    this.input.keyboard.on('keydown', ev => { if (ev.key >= '1' && ev.key <= '4') this.answer(Number(ev.key) - 1); });
    this.time.addEvent({ delay: 3000, loop: true, callback: () => this.save() });
    this.events.once('shutdown', () => { if (!this.leaving) this.save(); });

    music.play(world.music || 'world');
    this.cameras.main.fadeIn(400, 0, 0, 0);
    this.wakeT = 0;
    this.refresh();
    this.moveCamera();
    this.showWind(true);
    if (!s.flags.sea_tip) {
      s.flags.sea_tip = 1;
      this.dialog.say((this.seaDef.tutorial || []).map(text => ({ name: this.seaDef.captain || 'Captain', text })));
    }
    this.save();
  }

  // ---------- state ----------

  save() {
    if (this.leaving && this.state.atSea) return;
    this.state.sea = { x: Math.round(this.bx), y: Math.round(this.by), h: this.heading, t: Math.round(this.seasonT), season: this.season };
    storeSave(this.saveKey, this.state);
  }

  ok(conds) {
    if (!conds) return true;
    return (Array.isArray(conds) ? conds : [conds]).every(c => {
      const m = /^(\w+)(>=|<)(\d+)$/.exec(c);   // "count>=3" or "count<3"
      if (m) return m[2] === '<' ? this.value(m[1]) < Number(m[3]) : this.value(m[1]) >= Number(m[3]);
      return c[0] === '!' ? !this.value(c.slice(1)) : !!this.value(c);
    });
  }

  value(name) { return name === 'shards' ? this.state.shards : (this.state.flags[name] || 0); }

  goal() {
    for (const q of this.world.quests || []) {
      if (q.start && !this.ok(q.start)) continue;
      const step = q.steps.find(st => !this.ok(st.done));
      if (step) return step.text;
    }
    return this.state.shards >= this.need ? `Sail to ${this.world.gateAt || 'the gate'}` : 'Sail on, and find more time shards';
  }

  refresh() {
    const s = this.state;
    this.shardText.setText(s.shards >= this.need ? 'The rift is OPEN' : `Time shards ${s.shards}/${this.need}`);
    this.chargeText.setText(s.charge ? `Combo +${s.charge}%` : '');
    const goods = (this.seaDef.cargo || []).filter(c => this.ok(c.if)).map(c => c.name);
    this.cargoText.setText(goods.length ? goods.join(', ') : 'empty hold');
    const w = Math.max(this.cargoText.width, 34) + 10;
    this.cargoBox.setSize(w, 26);
    this.goalText = this.goal();
  }

  // ---------- the sea ----------

  water(x, y) {
    const d = this.data8, c = d.cell;
    const row = d.grid[Math.floor(y / c)];
    if (!row) return false;
    return row[Math.floor(x / c)] === '0';
  }

  wind() { return SEASONS[this.season]; }

  showWind(quiet) {
    const w = this.wind();
    this.windName.setText(w.name).setColor(w.css);
    this.windSub.setText(w.sub);
    const a = w.to;
    this.windArrow.setRotation(a).setPosition(23 + Math.cos(a) * 6, TOP + 24 + Math.sin(a) * 6).setFillStyle(w.col);
    this.windTail.setRotation(a).setPosition(23 + Math.cos(a) * 1, TOP + 24 + Math.sin(a) * 1).setFillStyle(w.col);
    this.streaks.forEach(st => st.img.setFillStyle(w.col));
    if (!quiet) {
      sfx.play('whoosh');
      this.cameras.main.flash(250, 255, 255, 255);
      const c = this.add.container(0, 0).setDepth(90);
      c.add(this.add.rectangle(W / 2, 70, 300, 38, 0x000000, 0.65).setStrokeStyle(1, w.col));
      c.add(txt(this, W / 2, 62, 'The monsoon turns!', { title: true, size: 8, ox: 0.5, oy: 0.5, color: w.css }));
      c.add(txt(this, W / 2, 78, `${w.name.toLowerCase()} now ${w.sub}`, { ox: 0.5, oy: 0.5, color: '#f3ecdc' }));
      this.tweens.add({ targets: c, alpha: 0, delay: 2200, duration: 600, onComplete: () => c.destroy(true) });
    }
  }

  moveCamera() {
    const mw = this.data8.w, mh = this.data8.h;
    this.camX = clamp(this.bx - W / 2, 0, mw - W);
    this.camY = clamp(this.by - (H + TOP - BOT) / 2, -TOP, mh - H + BOT);
    this.layer.setPosition(-Math.round(this.camX), -Math.round(this.camY));
  }

  // Which stretch of sea each harbour is on. The Mediterranean and the Indian Ocean only join
  // through a caravan, so the arrow sends you to that caravan first.
  buildRoutes() {
    const d = this.data8, c = d.cell, G = d.grid, h = G.length, w = G[0].length;
    const comp = new Int32Array(w * h).fill(-1);
    let n = 0;
    for (let i = 0; i < w * h; i++) {
      if (comp[i] >= 0 || G[(i / w) | 0][i % w] !== '0') continue;
      const stack = [i]; comp[i] = n;
      while (stack.length) {
        const k = stack.pop(), x = k % w, y = (k / w) | 0;
        for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
          const X = x + dx, Y = y + dy;
          if (X < 0 || Y < 0 || X >= w || Y >= h) continue;
          const j = Y * w + X;
          if (comp[j] < 0 && G[Y][X] === '0') { comp[j] = n; stack.push(j); }
        }
      }
      n++;
    }
    this.compAt = (px, py) => {
      const cx = Math.floor(px / c), cy = Math.floor(py / c);
      for (let r = 0; r < 6; r++) for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) {
        const X = cx + dx, Y = cy + dy;
        if (X >= 0 && Y >= 0 && X < w && Y < h && comp[Y * w + X] >= 0) return comp[Y * w + X];
      }
      return -1;
    };
    this.portComp = {};
    Object.entries(d.ports).forEach(([id, p]) => {    // judge each harbour from where a boat leaving it lands
      const t = p.town || [p.x, p.y - 20], a = Math.atan2(p.y - t[1], p.x - t[0]);
      this.portComp[id] = this.compAt(p.x + Math.cos(a) * 16, p.y + Math.sin(a) * 16);
    });
  }

  // The harbour to head for now: the town of the current quest step, or the caravan that leads there.
  nextPort() {
    const step = currentStep(this), go = step && (step.go || (step.door && { area: step.door[0] }));   // door: a step inside a house (core/indoor.js)
    if (!go) return null;
    const P = this.seaDef.ports, here = this.compAt(this.bx, this.by);
    const portFor = area => Object.keys(P).find(id => P[id].area === area && this.data8.ports[id]);
    let dests = go.area ? [portFor(go.area)] : [];
    if (go.shards) {      // every town that still hides a time shard scroll, nearest first
      const left = Object.entries(this.world.areas).filter(([aid, a]) => a.map.some((row, ty) =>
        [...row].some((ch, tx) => ch === '*' && !this.state.taken[`${aid}:${tx},${ty}`])));
      dests = left.map(([aid]) => portFor(aid));
    }
    dests = dests.filter(Boolean).sort((a, b) => (this.portComp[a] !== here) - (this.portComp[b] !== here) ||
      Math.hypot(this.data8.ports[a].x - this.bx, this.data8.ports[a].y - this.by) - Math.hypot(this.data8.ports[b].x - this.bx, this.data8.ports[b].y - this.by));
    const dest = dests[0];
    if (!dest) return null;
    if (this.portComp[dest] === here) return dest;
    return Object.keys(P).find(id => P[id].hop && this.portComp[id] === here && this.portComp[P[id].hop] === this.portComp[dest]) || dest;
  }

  updateGuide(time) {
    const id = this.nextPort(), p = id && this.data8.ports[id];
    const m = p && this.markers.find(mk => mk.id === id);
    this.markers.forEach(mk => mk.bg.setStrokeStyle(mk === m ? 2 : 1, mk === m ? 0xffd75e : 0xe8b84a));
    this.beacon.setVisible(!!p);
    const dist = p ? Math.hypot(p.x - this.bx, p.y - this.by) : 0;
    const show = p && !this.busy() && dist > 40;
    this.guideArrow.setVisible(!!show); this.guideLabel.setVisible(!!show);
    if (!p) return;
    this.beacon.setPosition(p.x, p.y - 58 + Math.sin(time / 180) * 3);
    if (!show) return;
    const a = Math.atan2(p.y - this.by, p.x - this.bx);
    const sx = this.bx - this.camX, sy = this.by - this.camY - 10, r = 34 + Math.sin(time / 200) * 2;
    this.guideArrow.setPosition(sx + Math.cos(a) * r, sy + Math.sin(a) * r).setRotation(a);
    this.guideLabel.setText(m ? m.def.label : '').setPosition(sx + Math.cos(a) * (r + 22), sy + Math.sin(a) * (r + 12));
  }

  nearPort() {
    return this.markers.find(m => Math.hypot(m.p.x - this.bx, m.p.y - this.by) < 30);
  }

  busy() { return this.dialog.active || this.dialog.justClosed || !!this.quiz || !!this.overlay || this.leaving; }

  interact() {
    if (this.busy()) return;
    const m = this.nearPort();
    if (m) this.dock(m);
  }

  dock(m) {
    const def = m.def;
    if (!this.ok(def.if)) { this.dialog.say([{ name: def.label, text: def.locked || 'You cannot land here yet.' }]); return; }
    if (def.sign) { sfx.play('talk'); this.dialog.say(def.sign.map(text => ({ name: def.label, text }))); return; }
    if (def.hop) {    // a caravan that carries the dhow's cargo over land to another harbour
      const to = this.data8.ports[def.hop];
      this.leaving = true;
      sfx.play('exit');
      this.cameras.main.fadeOut(350, 0, 0, 0);
      this.cameras.main.once('camerafadeoutcomplete', () => this.card(def.travel, () => {
        const t = to.town || [to.x, to.y - 20];
        this.heading = Math.atan2(to.y - t[1], to.x - t[0]);
        this.bx = to.x + Math.cos(this.heading) * 16; this.by = to.y + Math.sin(this.heading) * 16;
        if (!this.water(this.bx, this.by)) { this.bx = to.x; this.by = to.y; }
        this.speed = 0; this.lastDock = def.hop;
        this.leaving = false;
        this.moveCamera();
        this.cameras.main.fadeIn(350, 0, 0, 0);
        this.save();
      }));
      return;
    }
    // Ashore, into a town.
    this.state.atSea = 0;
    this.save();
    this.leaving = true;
    sfx.play('exit');
    this.cameras.main.fadeOut(350, 0, 0, 0);
    this.cameras.main.once('camerafadeoutcomplete', () => {
      const go = () => this.scene.start('World', { ...this.cfg, from: null, arrive: { area: def.area, at: def.at } });
      if (def.travel) this.card(def.travel, go); else go();
    });
  }

  // A short "journey" card on black.
  card(text, then) {
    this.cameras.main.fadeIn(1, 0, 0, 0);
    const c = this.add.container(0, 0).setDepth(500);
    c.add(this.add.rectangle(0, 0, W, H, 0x000000).setOrigin(0));
    c.add(txt(this, W / 2, H / 2, text, { ox: 0.5, oy: 0.5, wrap: 340, align: 'center', color: '#f3ecdc' }));
    this.time.delayedCall(2600, () => { c.destroy(true); then(); });
  }

  askQuit() {
    if (this.overlay) { this.overlay.destroy(true); this.overlay = null; return; }
    if (this.busy()) return;
    const root = this.add.container(0, 0).setDepth(400);
    root.add(this.add.rectangle(0, 0, W, H, 0x000000, 0.6).setOrigin(0).setInteractive());
    root.add(this.add.rectangle(W / 2 - 120, 70, 240, 120, 0x120e1c).setOrigin(0).setStrokeStyle(2, 0xe8b84a));
    root.add(txt(this, W / 2, 88, 'AT SEA', { title: true, size: 8, ox: 0.5, oy: 0.5, color: '#ffd75e' }));
    root.add(txt(this, W / 2, 106, `Time shards ${Math.min(this.state.shards, this.need)}/${this.need}`, { ox: 0.5, oy: 0.5, color: '#7df0ff' }));
    root.add(button(this, W / 2 - 90, 124, 180, 22, 'Keep sailing', () => { root.destroy(true); this.overlay = null; }, { fill: 0x1f6b3a, hover: 0x2f8f52 }));
    root.add(button(this, W / 2 - 90, 154, 180, 20, 'Quit to menu', () => { this.save(); this.leaving = true; this.scene.start('Menu'); }));
    this.overlay = root;
  }

  // ---------- questions (the same kinds as on land) ----------

  makeQuestion(kind) {
    const ch = this.chapter;
    if (!kind || kind === 'mixed') kind = pick(QUIZ_KINDS);
    const title = 'A rift wisp rises from the waves!';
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
    return { title, prompt: 'What is: ' + e.it.term + '?', options, answer, done: ok => this.deck.mark(e.id, ok) };
  }

  ask(q, onDone) {
    const root = this.add.container(0, 0).setDepth(200);
    const x = 56, y = 28, w = W - 112;
    root.add(this.add.rectangle(0, 0, W, H, 0x000000, 0.55).setOrigin(0));
    root.add(this.add.rectangle(x, y, w, 204, 0x000000).setOrigin(0).setStrokeStyle(2, 0xb06bff));
    root.add(txt(this, x + 10, y + 4, q.title, { color: '#b06bff' }));
    root.add(txt(this, x + 10, y + 19, q.prompt, { color: '#ffd75e', wrap: w - 20, spacing: -2 }));
    const labels = [];
    // Three or four answers share the same room under the question.
    const step = Math.floor(138 / q.options.length), rh = step - 4;
    const rows = q.options.map((str, i) => {
      const ry = y + 62 + i * step;
      const bg = this.add.rectangle(x + 8, ry, w - 16, rh, 0x14102a).setOrigin(0).setStrokeStyle(1, 0x8a84b8);
      const num = txt(this, x + 14, ry + rh / 2, String(i + 1), { oy: 0.5, color: '#ffd75e' });
      const label = txt(this, x + 28, ry + rh / 2, str, { oy: 0.5, wrap: w - 44, spacing: -2 });
      for (let fs = 14; label.height > rh - 2 && fs >= 10; fs -= 2) label.setFontSize(fs);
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
    z.rows[z.q.answer].setFillStyle(0x1f6b3a);
    if (!ok) z.rows[i].setFillStyle(0x7a1f2a);
    if (z.q.reveal) z.q.reveal.forEach((str, k) => { const l = z.labels[k].setText(str); for (let fs = 14; l.height > z.rows[k].height - 2 && fs >= 10; fs -= 2) l.setFontSize(fs); });
    sfx.play(ok ? 'ok' : 'bad');
    this.time.delayedCall(ok ? (z.q.reveal ? 1500 : 800) : 2400, () => {
      z.root.destroy(true);
      this.quiz = null;
      z.onDone(ok);
    });
  }

  meetWisp(w) {
    this.speed = 0;
    this.ask(this.makeQuestion('mixed'), ok => {
      if (!ok) { this.invuln = 2500; return; }
      this.wisps.splice(this.wisps.indexOf(w), 1);
      burst(this, w.x - this.camX, w.y - this.camY - 6, 0xb06bff, 12, 30);
      w.img.destroy(); w.glow.destroy();
      this.state.taken[w.eid] = 1;
      this.state.charge = Math.min(COMBO_CAP, this.state.charge + COMBO_PER_WISP);
      floatText(this, this.bx - this.camX, this.by - this.camY - 24, `Combo +${COMBO_PER_WISP}%`, '#ffd75e');
      this.refresh();
      this.save();
    });
  }

  // ---------- frame ----------

  update(time, delta) {
    const dt = Math.min(delta, 100), sec = dt / 1000;
    this.dialog.update(dt);
    const w = this.wind();

    // The monsoon keeps its own clock, even while you read.
    if (!this.leaving) {
      this.seasonT += dt;
      if (this.seasonT >= SEASON_MS) { this.seasonT = 0; this.season = this.season === 'summer' ? 'winter' : 'summer'; this.showWind(false); }
    }
    const left = SEASON_MS - this.seasonT;
    this.seasonBar.setScale(left / SEASON_MS, 1).setFillStyle(left < WARN_MS && Math.floor(time / 250) % 2 ? 0xff6b6b : w.col);

    // Wind streaks drift across the screen in the wind's direction.
    const wx = Math.cos(w.to), wy = Math.sin(w.to);
    for (const st of this.streaks) {
      st.x += wx * 90 * sec; st.y += wy * 90 * sec;
      if (st.x < -20) st.x += W + 40; if (st.x > W + 20) st.x -= W + 40;
      if (st.y < TOP - 10) st.y += H - TOP - BOT + 20; if (st.y > H - BOT + 10) st.y -= H - TOP - BOT + 20;
      st.img.setPosition(Math.round(st.x), Math.round(st.y)).setRotation(w.to).setSize(st.len, 1).setAlpha(0.18 + 0.22 * Math.abs(Math.sin(time / 600 + st.ph)));
    }

    // Wave crests twinkle on open water around you.
    for (const c of this.crests) {
      c.t -= dt;
      if (c.t <= 0) {
        let x = 0, y = 0;
        for (let k = 0; k < 6; k++) { x = this.camX + rand(0, W); y = this.camY + rand(TOP, H - BOT); if (this.water(x, y)) break; }
        c.img.setPosition(Math.round(x), Math.round(y)).setSize(rand(2, 5) | 0, 1);
        c.t = rand(900, 2200); c.life = c.t;
      }
      c.img.setAlpha(this.water(c.img.x, c.img.y) ? 0.75 * Math.sin(Math.PI * clamp(c.t / c.life, 0, 1)) : 0);
    }

    // Wisps bob and drift near home.
    for (const wi of this.wisps) {
      wi.think -= dt;
      if (wi.think <= 0) { wi.think = rand(900, 2200); const a = Math.random() * TAU; wi.vx = Math.cos(a) * 14; wi.vy = Math.sin(a) * 14; }
      const nx = wi.x + wi.vx * sec, ny = wi.y + wi.vy * sec;
      if (this.water(nx, ny) && Math.hypot(nx - wi.hx, ny - wi.hy) < 40) { wi.x = nx; wi.y = ny; } else wi.think = 0;
      wi.img.setPosition(Math.round(wi.x), Math.round(wi.y - 4 + Math.sin(time / 300 + wi.hx) * 2));
      wi.glow.setPosition(Math.round(wi.x), Math.round(wi.y));
    }

    // Wake: little foam marks left behind, fading out.
    this.wakeLayer.list.forEach(f => { f.alpha -= sec * 0.9; f.scaleX += sec * 1.5; });
    this.wakeLayer.list.filter(f => f.alpha <= 0).forEach(f => f.destroy());

    let steer = null;
    if (!this.busy()) {
      const k = this.keys;
      const dx = (k.RIGHT.isDown || k.D.isDown ? 1 : 0) - (k.LEFT.isDown || k.A.isDown ? 1 : 0);
      const dy = (k.DOWN.isDown || k.S.isDown ? 1 : 0) - (k.UP.isDown || k.W.isDown ? 1 : 0);
      if (dx || dy) steer = Math.atan2(dy, dx);
      else {
        const p = this.input.activePointer;
        if (p.primaryDown && p.worldY > TOP && p.worldY < H - BOT) {
          const tx = p.worldX + this.camX - this.bx, ty = p.worldY + this.camY - this.by;
          if (Math.hypot(tx, ty) > 10) steer = Math.atan2(ty, tx);
        }
      }
    }
    // Turn toward where you steer; the sail fills when you hold a direction.
    if (steer !== null) {
      const d = diffA(steer, this.heading);
      this.heading = wrapA(this.heading + clamp(d, -TURN * sec, TURN * sec));
    }
    const off = diffA(this.heading, w.to);                  // 0 = wind behind you
    const f = sailFactor(off);
    const target = steer !== null ? MAX_SPEED * f : 0;
    this.speed += (target - this.speed) * Math.min(1, sec * (target > this.speed ? 1.1 : 1.8));
    // The wind also pushes the hull a little, sails up or not.
    const push = 6;
    let nx = this.bx + Math.cos(this.heading) * this.speed * sec + wx * push * sec;
    let ny = this.by + Math.sin(this.heading) * this.speed * sec + wy * push * sec;
    if (!this.busy()) {
      if (this.water(nx, ny)) { this.bx = nx; this.by = ny; }
      else if (this.water(nx, this.by)) { this.bx = nx; this.speed *= 0.6; }
      else if (this.water(this.bx, ny)) { this.by = ny; this.speed *= 0.6; }
      else { if (this.speed > 20) { sfx.play('hit'); this.cameras.main.shake(120, 0.004); } this.speed = 0; }
    }

    // Draw the dhow: nearest of 16 headings, sail swung to the side the wind blows it.
    const fr = Math.round(wrapA(this.heading) / (TAU / DN)) % DN;
    const side = Math.sin(diffA(w.to, this.heading)) > 0 ? 0 : 1;   // the sail swings out on the downwind side
    this.boat.setFrame(side * DN + fr).setPosition(Math.round(this.bx), Math.round(this.by));
    this.boatSh.setPosition(Math.round(this.bx), Math.round(this.by - 2));
    this.updateGuide(time);
    if (this.speed > 12) {
      this.wakeT -= dt;
      if (this.wakeT <= 0) {
        this.wakeT = 70;
        const bx = this.bx - Math.cos(this.heading) * 10, by = this.by - Math.sin(this.heading) * 10 + 3;
        const foam = this.add.ellipse(bx + rand(-1.5, 1.5), by + rand(-1, 1), 5, 2, 0xf2fbff, 0.85);
        this.wakeLayer.add(foam);
      }
    }

    // Speed readout and a word on how the sail is working.
    const pips = Math.round((this.speed / MAX_SPEED) * 5);
    this.speedPips.forEach((p, i) => p.setFillStyle(i < pips ? (f < 0.3 ? 0xff8a6b : 0x7de08f) : 0x3a3456));
    const a = Math.abs(off);
    this.sailText.setText(steer === null ? 'Sail lowered' : a > Math.PI * 0.8 ? 'Into the wind! Zigzag' : a > Math.PI * 0.6 ? 'Close to the wind' : a < Math.PI / 4 ? 'Wind behind you' : 'Wind across: fast!')
      .setColor(steer !== null && a > Math.PI * 0.8 ? '#ff8a6b' : '#d8d4ee');

    if (this.invuln > 0) this.invuln -= dt;
    this.boat.setAlpha(this.invuln > 0 && Math.floor(this.invuln / 100) % 2 ? 0.45 : 1);
    if (!this.busy() && this.invuln <= 0) {
      const hit = this.wisps.find(wi => Math.hypot(wi.x - this.bx, wi.y - this.by) < 14);
      if (hit) this.meetWisp(hit);
    }

    // Harbours: a prompt when you are close.
    const m = this.nearPort();
    this.markers.forEach(mk => { mk.label.setAlpha(mk === m ? 1 : 0.8); mk.bg.setStrokeStyle(1, mk === m ? 0xffffff : 0xe8b84a); });
    if (this.lastDock && (!m || m.id !== this.lastDock)) this.lastDock = null;
    if (m) this.hint.setText(`SPACE: ${m.def.sign ? 'read the sign at' : m.def.hop ? 'take the caravan at' : 'go ashore at'} ${m.def.label}`);
    else this.hint.setText('Goal: ' + this.goalText);

    // Draw order: the dhow over the wisps when it is in front of them.
    this.moveCamera();
  }
}

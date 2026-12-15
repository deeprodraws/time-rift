// Chapter 4: the Red River, 1285, seen from the side.
//
// The Tran general hands you a torch and a Mongol column marches up the river
// road. This used to play on the flat world map; here it is its own scene with
// painted depth: hills and karst peaks drifting behind, rice terraces, the road,
// bamboo in front, rain. The rules and numbers are the same as before (see
// column() in mod.js and the river area in data/chapters/ch4-east-asia-warlords.json):
//   the column marches 18 px a second and gets tired 0.45 a second in heat and rain
//   a ripe field it reaches feeds it (+20), a field you burn first does not
//   an ambush from the bamboo as it passes costs it 18
//   its spears knock you back and you drop the torch (the camp gives you another)
//   at the end of the road (short of the camp) it rests and marches again (+30)
// When its strength reaches 0 it stops in the mud and you go back to the general.
//
// The world's saved state comes in as cfg.resume (and the browser save) and goes
// back to the World scene the same way, so nothing is lost if storage is blocked.

import { W, H } from '../../config.js';
import { fitCamera } from '../../core/pixel.js';
import { txt, floatText, burst } from '../../core/ui.js';
import { sfx } from '../../core/sfx.js';
import { music } from '../../core/music.js';
import { loadSave, storeSave, saveId } from '../../core/save.js';
import { sheetFor, heroFrame } from '../../core/heroanim.js';
import { Stage } from '../../fight/stage.js';
import { paintFoes } from '../../fight/sprites.js';
import { canvasTex, rng, sh, LINE } from '../../fight/paint.js';
import * as P from '../../fight/props.js';

const ROAD_LEN = 1520;            // the river road, as long as the path on the world map
const WW = ROAD_LEN + 160;        // the whole scene, camp on the left
const CAMP_X = 44;
const startX = s => WW - 40 - s; // where a point s pixels along the road stands
const ROAD_Y = 198;               // feet on the road
const HIDE_Y = 222;               // feet inside the bamboo, on the bank below the road
const FIELD_Y = 189;              // bottom edge of the rice fields behind the road
const SPEED = 72, MARCH = 18, GAP = 22;

const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);

// How far along the world map's road a spot is: the nearest point on the path.
export function alongPath(path, pt) {
  let best = Infinity, at = 0, run = 0;
  for (let i = 1; i < path.length; i++) {
    const a = path[i - 1], b = path[i], abx = b.x - a.x, aby = b.y - a.y, l2 = abx * abx + aby * aby || 1;
    const t = Math.max(0, Math.min(1, ((pt.x - a.x) * abx + (pt.y - a.y) * aby) / l2));
    const q = { x: a.x + abx * t, y: a.y + aby * t };
    const d = dist(pt, q);
    if (d < best) { best = d; at = run + dist(a, q); }
    run += dist(a, b);
  }
  return at;
}

// The rules on their own, with no pictures, so they can be tested in node.
export class Column {
  constructor(c, flags) {
    const T = 16, tx = x => x * T + 8, ty = y => y * T + 14;
    this.c = c;
    this.f = flags;
    const path = c.column.path.map(([x, y]) => ({ x: tx(x), y: ty(y) }));
    let len = 0;
    for (let i = 1; i < path.length; i++) len += dist(path[i - 1], path[i]);
    const k = ROAD_LEN / len;
    this.fields = c.paddies.map(([x, y, w, h], i) => {
      const s = alongPath(path, { x: (x + w / 2) * T, y: (y + h / 2) * T }) * k;
      return { i, x: startX(s), w: Math.min(w * T, 128) };
    });
    this.clumps = c.ambush.map(([x, y], i) => ({ i, x: startX(alongPath(path, { x: tx(x), y: ty(y) }) * k), w: 34 }));
    this.n = c.column.n;
    this.s = 0;
    this.used = new Set();
    if (flags.c4stam == null) flags.c4stam = c.column.stamina;
  }

  field(i) { return this.f['paddy' + i] || 0; }      // 0 ripe, 1 burnt, 2 eaten
  soldierX(j) { return startX(this.s - j * GAP); }
  head() { return this.soldierX(0); }
  get done() { return !!this.f[this.c.column.done]; }

  clumpAt(x) { return this.clumps.find(b => Math.abs(b.x - x) <= b.w / 2) || null; }
  fieldAt(x) { return this.fields.find(p => Math.abs(p.x - x) <= p.w / 2) || null; }

  // One step of the march. me = { x, hidden, torch }. Returns what happened.
  step(dt, me) {
    const ev = [];
    if (this.done) return ev;
    const f = this.f;
    let stam = f.c4stam;
    this.s += MARCH * dt / 1000;
    stam -= 0.45 * dt / 1000;   // heat and rain

    const hx = this.head();
    for (const p of this.fields) {
      if (this.field(p.i) !== 0 || Math.abs(hx - p.x) > p.w / 2) continue;
      f['paddy' + p.i] = 2; stam += 20;
      ev.push({ type: 'eaten', field: p });
    }

    if (!me.hidden && !(me.invuln > 0)) {
      for (let j = 0; j < this.n; j++) {
        const sx = this.soldierX(j);
        if (sx < WW + 10 && Math.abs(sx - me.x) < 10) { ev.push({ type: 'speared', x: sx }); break; }
      }
    }

    if (this.s > ROAD_LEN) {   // the head reaches the end of the road, short of the camp
      stam = Math.min(100, stam + 30);
      this.s = 0; this.used.clear();
      ev.push({ type: 'regroup' });
    }

    f.c4stam = Math.max(0, stam);
    if (f.c4stam <= 0) { f[this.c.column.done] = 1; f.c4colS = this.s; ev.push({ type: 'tired' }); }
    return ev;
  }

  // What SPACE would do right now, if anything.
  action(me) {
    if (this.done) return null;
    if (me.hidden) {
      const b = this.clumpAt(me.x);
      if (b && !this.used.has(b.i) && this.near(b.x, 52)) return { type: 'ambush', clump: b };
      return null;
    }
    const p = this.fieldAt(me.x);
    if (p && me.torch && this.field(p.i) === 0) return { type: 'burn', field: p };
    return null;
  }

  near(x, r) {
    for (let j = 0; j < this.n; j++) if (Math.abs(this.soldierX(j) - x) < r) return true;
    return false;
  }

  doAction(a) {
    if (!a) return;
    if (a.type === 'burn') this.f['paddy' + a.field.i] = 1;
    if (a.type === 'ambush') {
      this.used.add(a.clump.i);
      this.f.c4stam = Math.max(0, this.f.c4stam - 18);
      if (this.f.c4stam <= 0) { this.f[this.c.column.done] = 1; this.f.c4colS = this.s; }
    }
  }
}

// ---------------------------------------------------------------- pictures

function paintField(scene) {
  const T = scene.textures;
  if (T.exists('fv_plain')) return;
  // rice terraces stretching back toward the hills (tiles across)
  canvasTex(scene, 'fv_plain', W, 76, (p, w, h) => {
    const r = rng(21);
    p.R('#4a6a5a', 0, 0, w, h);
    let y = 0;
    [6, 8, 10, 12, 16, 24].forEach((rh, row) => {
      const water = ['#7a9aa0', '#7094a0', '#6a8e98', '#608a90', '#5a8088', '#527a80'][row];
      const cut = 60 + row * 14;
      p.R(water, 0, y + 1, w, rh - 1);
      for (let x = 0; x < w; x += 3) if (r() < 0.25) p.A('#d0e0e8', 0.35, x, y + 2 + Math.floor(r() * (rh - 3)), 3 + row, 1);
      for (let x = 0; x < w; x += 2 + row) if (r() < 0.5) p.R(sh('#6a9a4a', row * 0.05), x, y + rh - 3 - (row > 2 ? 1 : 0), 1, 2 + (row > 3 ? 1 : 0));
      p.R('#3a5a3a', 0, y, w, 1);
      p.R(row > 2 ? '#9ab87a' : '#7a9a6a', 0, y + rh - 1, w, 1);
      for (let x = (row * 37) % cut; x < w; x += cut) { p.R('#3a5a3a', x, y, 1, rh); p.R('#8aa87a', x + 1, y, 1, rh); }
      y += rh;
    });
  });
  // near ground: grass bank behind the road, the road, the ditch in front
  canvasTex(scene, 'fv_near', 96, 98, (p, w, h) => {
    const r = rng(23);
    p.R('#4a6a3a', 0, 0, w, 14);
    for (let x = 0; x < w; x += 2) p.R(r() < 0.5 ? '#6a8a4a' : '#3a5a2a', x, Math.floor(r() * 4), 1, 3);
    p.R('#8a7050', 0, 14, w, 2);
    p.R('#a88a5a', 0, 16, w, 12);                    // the road
    for (let i = 0; i < 40; i++) p.R(r() < 0.5 ? '#c8a878' : '#7a6040', Math.floor(r() * w), 16 + Math.floor(r() * 12), 2, 1);
    p.R('#6a5030', 0, 28, w, 2);
    p.R('#3a5a32', 0, 30, w, 30);                    // the bank down to the ditch
    for (let x = 0; x < w; x += 2) p.R(r() < 0.4 ? '#5a7a3a' : '#2a4a2a', x, 30 + Math.floor(r() * 28), 1, 2);
    p.R('#2a4a48', 0, 60, w, 38);                    // flooded ditch
    for (let i = 0; i < 26; i++) p.A('#a8c8d0', 0.3, Math.floor(r() * w), 62 + Math.floor(r() * 34), 4 + Math.floor(r() * 6), 1);
    p.A('#0a0a18', 0.35, 0, 80, w, 18);
  });
  // a rice field three ways: ripe, burnt by you, eaten bare by the column
  const fieldTex = (key, fn) => canvasTex(scene, key, 128, 30, (p, w, h) => {
    p.R(LINE, 0, 3, w, h - 3);
    p.R('#5a7a8a', 1, 4, w - 2, h - 6);
    p.R('#8aa86a', 1, 3, w - 2, 1);
    p.R('#3a5a3a', 1, h - 2, w - 2, 1);
    fn(p, w, h, rng(key.length * 7));
  });
  fieldTex('fv_ripe', (p, w, h, r) => {
    for (let row = 0; row < 5; row++) for (let x = 3 + (row % 2) * 3; x < w - 3; x += 6) {
      const y = 7 + row * 4;
      p.R('#4a7a2a', x, y, 1, 4);
      p.R('#d8b848', x - 1, y - 2, 3, 2);
      p.R('#f0d870', x - 1, y - 2, 1, 1);
      p.R('#a88a2a', x + 1, y - 1, 1, 1);
    }
  });
  fieldTex('fv_burnt', (p, w, h, r) => {
    p.R('#2a2026', 1, 4, w - 2, h - 6);
    for (let i = 0; i < 160; i++) p.R(r() < 0.7 ? '#4a3a3a' : '#6a6060', Math.floor(r() * (w - 4)) + 2, 6 + Math.floor(r() * (h - 10)), 1, 2);
    for (let i = 0; i < 26; i++) p.R(r() < 0.5 ? '#ff6a2a' : '#ffb04a', Math.floor(r() * (w - 4)) + 2, 8 + Math.floor(r() * (h - 12)), 1, 1);
  });
  fieldTex('fv_eaten', (p, w, h, r) => {
    p.R('#6a5a40', 1, 4, w - 2, h - 6);
    for (let i = 0; i < 90; i++) p.R(r() < 0.6 ? '#4a3a2a' : '#8a7a5a', Math.floor(r() * (w - 4)) + 2, 6 + Math.floor(r() * (h - 10)), 2, 1);
    for (let i = 0; i < 30; i++) p.R('#8a8a3a', Math.floor(r() * (w - 4)) + 2, 8 + Math.floor(r() * (h - 12)), 1, 2);
  });
  // bamboo: a back half you stand in front of, a front half that hides you
  const bam = (key, front) => canvasTex(scene, key, 48, 84, (p, w, h) => {
    const r = rng(front ? 31 : 29);
    const n = front ? 5 : 10;
    for (let i = 0; i < n; i++) {
      const x = 3 + Math.floor(r() * 42), top = front ? 30 + Math.floor(r() * 22) : Math.floor(r() * 22);
      const c = i % 3 ? '#5a9a4a' : '#6aaa52';
      const lean = r() < 0.5 ? -1 : 1;
      for (let y = top; y < h; y++) {
        const bx = x + Math.round(lean * Math.max(0, 20 - (y - top)) / 14);
        p.R(LINE, bx - 1, y, 4, 1);
        p.R(sh(c, -0.35), bx, y, 2, 1);
        p.R(sh(c, 0.45), bx, y, 1, 1);
      }
      for (let k = top + 7; k < h; k += 9) p.R(sh(c, -0.8), x - 1, k, 4, 1);
    }
    // leaves in sprays of three, lit on top, darker underneath
    for (let i = 0; i < (front ? 12 : 22); i++) {
      const x = Math.floor(r() * 36) + 4, y = front ? 34 + Math.floor(r() * 40) : Math.floor(r() * 56) + 2;
      const d = r() < 0.5 ? -1 : 1;
      for (let k = 0; k < 3; k++) {
        const lx = x + d * k * 2, ly = y + k * 2;
        p.R(LINE, Math.min(lx, lx + d * 6) - 1, ly - 1, 8, 3);
        p.R(sh('#4a8a3a', -0.2), Math.min(lx, lx + d * 6), ly, 7, 1);
        p.R('#8aca62', Math.min(lx, lx + d * 6) + (d > 0 ? 0 : 4), ly, 3, 1);
      }
    }
  });
  bam('fv_bamboo_back', false);
  bam('fv_bamboo_front', true);
  canvasTex(scene, 'fv_camp', 80, 50, p => {
    P.tent(p, 26, 46, { w: 30, h: 20, c: '#b89a6a', flag: '#c8302a' });
    P.tent(p, 58, 46, { w: 22, h: 14, c: '#a88a5a' });
    P.banner(p, 72, 46, '#e8b84a');
  });
}

// ---------------------------------------------------------------- the scene

export default class C4FieldScene extends Phaser.Scene {
  constructor() { super('C4Field'); }

  init(cfg) { this.cfg = cfg; }

  create() {
    fitCamera(this);
    const chapter = this.cfg.chapter;
    this.area = chapter.world.areas.river;
    this.saveKey = saveId(chapter.id, this.cfg.room);
    this.state = this.cfg.resume || loadSave(this.saveKey) || { area: 'river', flags: {}, taken: {}, shards: 0, charge: 0, notes: [] };
    const f = this.state.flags;
    this.col = new Column(this.area.c4, f);
    this.over = false;
    this.leaving = false;
    this.me = { x: CAMP_X + 40, hidden: false, torch: !!f.torch, invuln: 0, walk: 0, dir: 4 };
    this.camX = 0;
    this.hold = { l: 0, r: 0 };

    paintFoes(this);
    paintField(this);
    this.stage = new Stage(this, 'paddy', { depth: -10 });
    const near = this.stage.near;
    this.plain = this.add.tileSprite(0, 98, W, 76, 'fv_plain').setOrigin(0);
    this.nearTile = this.add.tileSprite(0, 172, W, 98, 'fv_near').setOrigin(0);
    near.addAt([this.plain, this.nearTile], 1);
    this.world = this.add.container(0, 0);
    near.addAt(this.world, 3);
    this.back = this.add.container(0, 0);      // fields, camp, bamboo backs
    this.mid = this.add.container(0, 0);       // people on the road
    this.front = this.add.container(0, 0);     // bamboo fronts, sparks
    this.world.add([this.back, this.mid, this.front]);

    this.back.add(this.add.image(CAMP_X, ROAD_Y - 14, 'fv_camp').setOrigin(0.5, 1));
    const genKey = this.textures.exists('c4_trangeneral') ? 'c4_trangeneral' : 'healer';
    this.general = this.add.image(CAMP_X + 34, ROAD_Y, genKey).setOrigin(0.5, 1);
    this.mid.add(this.general);
    this.campGlow = this.stage.glowAt(CAMP_X, ROAD_Y - 10, 0xff8a3a, 2, 0.4);
    this.world.add(this.campGlow);
    this.campFire = this.stage.fire(CAMP_X - 18, ROAD_Y - 2, 0.6, this.back);

    this.fieldImgs = this.col.fields.map(p => {
      const img = this.add.image(p.x, FIELD_Y, 'fv_ripe').setOrigin(0.5, 1).setDisplaySize(p.w, 30);
      this.back.add(img);
      return img;
    });
    this.fires = [];
    this.clumpImgs = this.col.clumps.map(b => {
      const backImg = this.add.image(b.x, HIDE_Y + 4, 'fv_bamboo_back').setOrigin(0.5, 1);
      const frontImg = this.add.image(b.x, HIDE_Y + 8, 'fv_bamboo_front').setOrigin(0.5, 1);
      this.back.add(backImg);
      this.front.add(frontImg);
      return { backImg, frontImg };
    });

    const sheet = sheetFor(this, 'hero_' + this.myCls());
    this.heroSheet = sheet;
    const heroKey = sheet || (this.textures.exists('hero_' + this.myCls()) ? 'hero_' + this.myCls() : this.myCls());
    this.heroSh = this.add.ellipse(0, 0, 16, 4, 0x1c1030, 0.45);
    this.hero = this.add.sprite(this.me.x, ROAD_Y, heroKey, sheet ? heroFrame(4, 0) : undefined).setOrigin(0.5, 1);
    this.torchImg = this.add.image(0, 0, this.textures.exists('c4_torch') ? 'c4_torch' : 'fx_dot').setOrigin(0.5, 1);
    this.torchGlow = this.add.image(0, 0, 'fx_glow').setTint(0xff8a3a).setBlendMode('ADD').setAlpha(0.4);
    this.mid.add([this.heroSh, this.hero, this.torchImg, this.torchGlow]);

    this.soldiers = [];
    for (let j = 0; j < this.col.n; j++) {
      const s = this.add.image(-99, ROAD_Y + (j % 2 ? -2 : 1), j === this.col.n - 1 ? 'ff_rider' : 'ff_spear').setOrigin(0.5, 1);
      const shd = this.add.ellipse(-99, s.y, j === this.col.n - 1 ? 26 : 14, 4, 0x1c1030, 0.45);
      this.mid.add([shd, s]);
      this.soldiers.push({ s, shd, by: s.y });
    }

    this.buildHud();
    this.paintFields();
    this.bindKeys();

    music.play('battle');
    if (this.col.done) { this.quietExit = true; this.finishScene(); return; }
    this.introOn = true;
    this.stage.entrance({ title: 'The Red River, 1285', sub: 'Burn the ripe fields before they reach them. Strike from the bamboo. Let heat and rain do the rest.' }, () => {
      this.introOn = false;
      this.stage.card('A MONGOL COLUMN MARCHES UP THE ROAD', 'Arrows walk. SPACE burns a field or springs an ambush. Down hides you in the bamboo.', '#ffd75e', 4200);
    });
    this.events.once('shutdown', () => this.input.keyboard.removeAllListeners && this.input.keyboard.removeAllListeners());
  }

  myCls() { return this.cfg.players.find(p => p.id === this.cfg.localPlayerId).cls; }

  buildHud() {
    this.add.rectangle(0, 0, W, 30, 0x0a0612, 0.6).setOrigin(0).setDepth(20);
    txt(this, W / 2, 1, 'MONGOL STRENGTH', { title: true, ox: 0.5, color: '#f3ecdc' }).setDepth(21);
    this.add.rectangle(W / 2 - 81, 12, 162, 8, 0x000000, 0.7).setOrigin(0).setStrokeStyle(1, 0xe8b84a).setDepth(21);
    this.bar = this.add.rectangle(W / 2 - 80, 13, 160, 6, 0xd6432e).setOrigin(0).setDepth(22);
    this.torchText = txt(this, 6, 2, '', { color: '#ffb050' }).setDepth(21);
    this.hint = txt(this, W / 2, 30, '', { ox: 0.5, color: '#ffffff' }).setDepth(21);
    const back = txt(this, W - 6, 2, '[ESC] Back to camp', { ox: 1, color: '#c9b8ff' }).setDepth(21);
    back.setInteractive({ useHandCursor: true }).on('pointerdown', () => this.leave(false));

    // A strip map of the whole road at the bottom.
    const mx = 70, mw = W - 140, my = H - 10;
    this.map = { mx, mw, my };
    this.add.rectangle(mx - 4, my - 6, mw + 8, 12, 0x0a0612, 0.6).setOrigin(0).setDepth(20);
    this.add.rectangle(mx, my, mw, 1, 0xa88a5a).setOrigin(0).setDepth(21);
    const mapX = x => mx + x / WW * mw;
    this.mapX = mapX;
    this.mapFields = this.col.fields.map(p => this.add.rectangle(mapX(p.x) - 3, my - 4, 6, 3, 0xd8b848).setOrigin(0).setDepth(21));
    this.col.clumps.forEach(b => this.add.rectangle(mapX(b.x) - 1, my + 1, 3, 3, 0x5a9a4a).setOrigin(0).setDepth(21));
    this.add.rectangle(mapX(CAMP_X) - 2, my - 3, 4, 6, 0xff8a3a).setOrigin(0).setDepth(21);
    this.mapCol = this.add.rectangle(0, my - 2, 10, 4, 0xd6432e).setOrigin(0).setDepth(22);
    this.mapMe = this.add.rectangle(0, my - 3, 2, 6, 0xffffff).setOrigin(0).setDepth(23);
    this.mapView = this.add.rectangle(0, my - 6, mw * W / WW, 12).setOrigin(0).setStrokeStyle(1, 0xffffff, 0.4).setDepth(22);

    // touch: hold the arrows, tap the action buttons
    const pad = (x, label, on) => {
      const r = this.add.rectangle(x, H - 22, 28, 20, 0x1a1430, 0.7).setOrigin(0).setStrokeStyle(1, 0xffffff, 0.6).setDepth(24).setInteractive();
      txt(this, x + 14, H - 12, label, { ox: 0.5, oy: 0.5, color: '#ffffff' }).setDepth(25);
      on(r);
    };
    pad(4, '<', r => r.on('pointerdown', () => { this.hold.l = 1; }).on('pointerup', () => { this.hold.l = 0; }).on('pointerout', () => { this.hold.l = 0; }));
    pad(36, '>', r => r.on('pointerdown', () => { this.hold.r = 1; }).on('pointerup', () => { this.hold.r = 0; }).on('pointerout', () => { this.hold.r = 0; }));
    pad(W - 64, 'v', r => r.on('pointerdown', () => this.toggleHide()));
    pad(W - 32, 'GO', r => r.on('pointerdown', () => this.act()));
  }

  bindKeys() {
    const kb = this.input.keyboard;
    this.keys = kb.addKeys('LEFT,RIGHT,UP,DOWN,A,D,W,S');
    kb.on('keydown-SPACE', () => this.act());
    kb.on('keydown-ENTER', () => this.act());
    kb.on('keydown-DOWN', () => this.setHidden(true));
    kb.on('keydown-S', () => this.setHidden(true));
    kb.on('keydown-UP', () => this.setHidden(false));
    kb.on('keydown-W', () => this.setHidden(false));
    kb.on('keydown-ESC', () => this.leave(false));
  }

  toggleHide() { this.setHidden(!this.me.hidden); }

  setHidden(on) {
    if (this.over || this.introOn) return;
    const me = this.me;
    if (on && !me.hidden) {
      const b = this.col.clumpAt(me.x);
      if (!b) { this.say('No bamboo here to hide in', '#c9b8ff'); return; }
      me.hidden = true;
      sfx.play('whoosh');
    } else if (!on && me.hidden) {
      me.hidden = false;
    }
  }

  act() {
    if (this.over || this.introOn) return;
    const a = this.col.action(this.me);
    if (!a) {
      if (!this.me.hidden && !this.me.torch && this.col.fieldAt(this.me.x)) this.say('You need a torch. The camp has one.', '#ffb050');
      return;
    }
    this.col.doAction(a);
    if (a.type === 'burn') {
      const p = a.field;
      sfx.play('crack');
      sfx.play('boom');
      this.stage.shake(0.8, 200);
      const fire = [-0.3, 0, 0.3].map(k => this.stage.fire(p.x + k * p.w, FIELD_Y - 6, 0.9, this.back));
      this.fires.push(fire);
      this.time.delayedCall(6000, () => fire.forEach(o => o.destroy()));
      burst(this, p.x - this.camX, FIELD_Y - 12, 0xff8a2a, 14, 40);
      this.say('Field burned. Nothing for them here.', '#ffb050');
      this.paintFields();
    } else if (a.type === 'ambush') {
      const b = a.clump;
      this.me.hidden = false;
      sfx.play('hit');
      sfx.play('super');
      this.stage.shake(2, 300);
      this.stage.punch(0.05, 220);
      this.stage.flash(0x7ad65a, 0.25, 160);
      this.hero.x = b.x + 18;
      this.tweens.add({ targets: this.hero, x: b.x + 4, duration: 220, ease: 'Quad.easeOut' });
      this.soldiers.forEach(o => this.tweens.add({ targets: o.s, angle: -14, duration: 120, yoyo: true }));
      this.stage.sparks(0x7ad65a).explode(18, b.x - this.camX + 18, ROAD_Y - 14);
      this.say('Ambush from the bamboo! -18', '#7ad65a');
      this.me.invuln = 1200;
    }
    if (this.col.done) this.tired();
  }

  say(str, color) {
    floatText(this, this.hero.x - this.camX, ROAD_Y - 44, str, color);
  }

  paintFields() {
    this.col.fields.forEach((p, k) => {
      const st = this.col.field(p.i);
      this.fieldImgs[k].setTexture(['fv_ripe', 'fv_burnt', 'fv_eaten'][st]).setDisplaySize(p.w, 30);
      this.mapFields[k].setFillStyle([0xd8b848, 0x3a3038, 0x6a5a40][st]);
    });
  }

  tired() {
    if (this.over) return;
    this.over = true;
    sfx.play('phase');
    this.stage.flash(0xffffff, 0.4, 400);
    this.soldiers.forEach((o, j) => this.tweens.add({ targets: o.s, angle: j % 2 ? 8 : -6, y: o.by + 2, duration: 600 }));
    this.stage.card('THEY STOP IN THE MUD', 'Hungry, soaked and worn out. Go and tell the Tran general!', '#7dff9a', 3600);
    this.time.delayedCall(3800, () => this.leave(true));
  }

  finishScene() { this.time.delayedCall(200, () => this.leave(true)); }

  leave(won) {
    if (this.leaving) return;
    this.leaving = true;
    const f = this.state.flags;
    f.torch = this.me.torch ? 1 : undefined;
    if (!f.torch) delete f.torch;
    this.state.area = 'river';
    storeSave(this.saveKey, this.state);
    music.stop();
    if (!this.quietExit) sfx.play('exit');   // quiet when we only passed through
    this.quietExit = false;
    this.cameras.main.fadeOut(400, 0, 0, 0);
    const go = () => {
      if (this.went) return;
      this.went = true;
      this.scene.start('World', { ...this.cfg, fresh: false, resume: this.state });
    };
    this.cameras.main.once('camerafadeoutcomplete', go);
    this.time.delayedCall(700, go);   // in case the fade never reports back
  }

  update(time, delta) {
    const dt = Math.min(delta, 100);
    this.stage.update(dt);
    const me = this.me, f = this.state.flags;
    if (!this.over && !this.leaving && !this.introOn) {
      // walking
      const k = this.keys;
      const left = k.LEFT.isDown || k.A.isDown || this.hold.l, right = k.RIGHT.isDown || k.D.isDown || this.hold.r;
      const vx = (right ? 1 : 0) - (left ? 1 : 0);
      if (vx) {
        let nx = me.x + vx * SPEED * dt / 1000;
        if (me.hidden) {   // inside the bamboo you can only shuffle within the clump
          const b = this.col.clumpAt(me.x);
          nx = Math.max(b.x - b.w / 2, Math.min(b.x + b.w / 2, nx));
        }
        me.x = Math.max(12, Math.min(WW - 12, nx));
        me.dir = vx > 0 ? 0 : 4;
        me.walk += dt;
      } else me.walk = 0;
      me.invuln = Math.max(0, me.invuln - dt);

      // the camp gives you a fresh torch
      if (!me.torch && Math.abs(me.x - CAMP_X) < 40) {
        me.torch = true; f.torch = 1;
        sfx.play('pickup');
        this.say('A fresh torch from the camp', '#ffb050');
      }

      for (const e of this.col.step(dt, me)) this.onEvent(e);
    }
    this.draw(dt);
  }

  onEvent(e) {
    if (e.type === 'eaten') {
      sfx.play('bad');
      this.paintFields();
      floatText(this, e.field.x - this.camX, FIELD_Y - 30, 'They eat the harvest! +20', '#ff8a8a');
      this.stage.dust(e.field.x - this.camX, FIELD_Y - 4, 8);
    } else if (e.type === 'speared') {
      const me = this.me;
      me.x = Math.max(12, me.x - 22);
      me.invuln = 1500;
      sfx.play('hit');
      this.stage.shake(1.4, 200);
      this.stage.flash(0xff3a2a, 0.3, 140);
      if (me.torch) { me.torch = false; delete this.state.flags.torch; this.say('You dropped the torch! The camp has another.', '#ff8a8a'); }
      else this.say('Their spears! Keep out of reach.', '#ff8a8a');
    } else if (e.type === 'regroup') {
      sfx.play('drum');
      this.stage.card('THEY REGROUP', 'The Mongols rest, then march again. +30', '#ff8a8a', 2600);
    } else if (e.type === 'tired') this.tired();
  }

  draw(dt) {
    const me = this.me, col = this.col, f = this.state.flags;
    // camera follows you
    const target = Math.max(0, Math.min(WW - W, me.x - W * 0.4));
    this.camX += (target - this.camX) * Math.min(1, dt / 120);
    const cx = Math.round(this.camX);
    this.world.x = -cx;
    this.plain.tilePositionX = cx * 0.6;
    this.nearTile.tilePositionX = cx;
    this.stage.pan(cx);

    // you
    const y = me.hidden ? HIDE_Y : ROAD_Y;
    this.hero.x += (me.x - this.hero.x) * Math.min(1, dt / 50);
    this.hero.y = y;
    if (this.heroSheet) this.hero.setFrame(heroFrame(me.hidden ? 2 : me.dir, me.walk));
    else this.hero.setFlipX(me.dir === 4);
    this.hero.setAlpha(me.invuln > 0 && Math.floor(me.invuln / 100) % 2 ? 0.5 : 1);
    this.heroSh.setPosition(this.hero.x + 2, y);
    const torchOn = me.torch && !me.hidden && !this.over;
    this.torchImg.setVisible(torchOn).setPosition(this.hero.x + (me.dir === 0 ? 9 : -9), y - 6);
    this.torchGlow.setVisible(torchOn).setPosition(this.torchImg.x, y - 18).setScale(1.4 + Math.sin(this.time.now / 90) * 0.1);
    // inside the bamboo you are drawn among the stalks, behind the front leaves
    const b = me.hidden && col.clumpAt(me.x);
    this.clumpImgs.forEach((c, k) => c.frontImg.setAlpha(b && col.clumps[k] === b ? 0.85 : 1));

    // them
    this.soldiers.forEach((o, j) => {
      const x = col.done ? startX((f.c4colS ?? col.s) - j * GAP) : col.soldierX(j);
      const on = x < WW + 20 && x > -20;
      o.s.setVisible(on); o.shd.setVisible(on);
      o.s.x = x; o.shd.setPosition(x + 2, o.by);
      if (!col.done && !this.over) o.s.y = o.by - (Math.floor((this.time.now + j * 90) / 180) % 2);
    });

    // HUD
    this.bar.width = 160 * Math.min(1, f.c4stam / 100);
    this.torchText.setText(me.torch ? 'Torch: lit' : 'Torch: none (camp)');
    const a = this.over ? null : col.action(me);
    const hint = a ? (a.type === 'burn' ? 'SPACE: burn this field' : 'SPACE: AMBUSH!') :
      me.hidden ? 'Hidden in the bamboo. Wait for them to pass close.' :
      col.clumpAt(me.x) ? 'Down: hide in the bamboo' : '';
    this.hint.setText(hint).setColor(a && a.type === 'ambush' ? '#7dff9a' : '#ffffff');
    const { mapX } = this;
    this.mapMe.x = mapX(me.x) - 1;
    const hx = col.head(), tx = col.soldierX(col.n - 1);
    this.mapCol.x = mapX(Math.max(0, Math.min(WW, hx)));
    this.mapCol.width = Math.max(2, mapX(Math.min(WW, tx)) - mapX(Math.max(0, hx)));
    this.mapView.x = mapX(cx);
  }
}

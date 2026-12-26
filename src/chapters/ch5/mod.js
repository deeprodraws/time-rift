// Chapter 5's own gameplay, plugged into the shared WorldScene.
//
//   Baghdad streets:   slave-soldier patrols with lanterns. Walk into a guard's
//                      light and you are stopped and questioned.
//   Tigris fields:     the broken irrigation canals. Turn the channel pieces so
//                      the river reaches every dry field.
//   al-Razi's room:    sort things the way he did: animal, vegetable or mineral.
//   Outside Delhi:     Mongol arrow volleys. Red rings show where they will land.
//   The trade sea:     board a dhow and sail from port to port.
//   Everywhere:        a gold arrow points to the next goal (at the screen
//                      edge when it is off screen or in another area),
//                      long building shadows, lamps that glow at night, props
//                      that move (looms, water wheels, shadow puppets).

import { paintMap, tilesFor, TILE } from '../../core/tiles.js';
import { lamp, nightLight, softKey } from '../../core/light.js';
import { txt, burst, floatText } from '../../core/ui.js';
import { sfx } from '../../core/sfx.js';
import { music } from '../../core/music.js';
import { W, H } from '../../config.js';
import { doorTarget } from '../../core/indoor.js';
import { paintCh5Map, ch5Tiles, WATER } from './painter.js';
import { makeCh5Art, BUILDINGS } from './art.js';
import { WORLDS } from './worlds.js';
import { buildWorld, tickWorld, paintWorlds } from '../../core/worldkit.js';

// The painted places come first: their pictures stand in for the older ones in art.js.
const paintAll = game => { paintWorlds({ textures: game.textures }, WORLDS); makeCh5Art(game); };
// A painted place brings its own ground, so the tile painter only has to say how big the map is.
const blank = (sc, key, rows) => {
  for (const k of [key, key + '_b', key + '_top']) if (sc.textures.exists(k)) sc.textures.remove(k);
  sc.textures.createCanvas(key, 8, 8);
  const cols = Math.max(...rows.map(r => r.length));
  return { width: cols * TILE, height: rows.length * TILE, cols, rows: rows.length };
};

export function prepare() {
  // Recorded cutscene track (made with ElevenMusic). Falls back to the chiptune if the file fails.
  if (music.addFiles) music.addFiles({ ch5_story: 'assets/music/ch5/ch5-story.mp3' }, { ch5_story: 'caravan' });
  if (window.timeRift) paintAll(window.timeRift);
}

const DIRS = { N: [0, -1], E: [1, 0], S: [0, 1], W: [-1, 0] };
const ORDER = ['N', 'E', 'S', 'W'];
const OPEN = { I: ['N', 'S'], L: ['N', 'E'], T: ['E', 'S', 'W'] };
const opposite = d => ORDER[(ORDER.indexOf(d) + 2) % 4];
const turn = (d, r) => ORDER[(ORDER.indexOf(d) + r) % 4];

const SORT_ITEMS = [
  ['wool', 'Woolen cloth', 0, 'Sufis took their name from their woolen robes.'],
  ['yogurt', 'Yogurt', 0, 'Europeans got a taste for it from the Muslim world.'],
  ['silk', 'Silk', 0, 'Muslims learned silk weaving from the Chinese.'],
  ['coffee', 'Coffee beans', 1, 'From a bush that first grew in Ethiopia.'],
  ['cane', 'Sugar cane', 1, 'Merchants sold it to the cities as a luxury.'],
  ['cotton', 'Cotton', 1, 'Cotton cloth was an everyday need in the cities.'],
  ['cloves', 'Cloves', 1, 'A spice from the far end of the Indonesian islands.'],
  ['gems', 'Precious gems', 2, 'Merchants grew rich selling them in the cities.'],
  ['bronze', 'A bronze lamp', 2, 'Muslim craftsmen made fine bronzes.'],
  ['glass', 'Glass', 2, 'Europe sent glass to the Muslim world in trade.']
];
const SORT_NAMES = ['Animal', 'Vegetable', 'Mineral'];

export default class Ch5Mod {
  constructor(scene) {
    this.s = scene;
    this.sailing = false;
    this.objs = [];
    this.guards = [];
    this.canal = null;
    this.volley = null;
    this.anims = [];
    this.sortUI = null;
    this.hintText = '';
    paintAll(scene.game);
    this.makeGuide();
    // WorldScene calls these without "this", so they are arrow functions.
    this.paintMap = (sc, key, rows, o) => (WORLDS[sc.state.area] ? blank(sc, key, rows) : o.indoor ? paintMap(sc, key, rows, o) : paintCh5Map(sc, key, rows, o));
    this.tilesFor = indoor => (indoor ? tilesFor(true) : ch5Tiles(this));
    const kb = scene.input.keyboard;
    scene.events.on('postupdate', this.post, this);
    kb.on('keydown-SPACE', this.onSpace, this);
    kb.on('keydown-E', this.onSpace, this);
    kb.on('keydown-ONE', this.onKey1, this);
    kb.on('keydown-TWO', this.onKey2, this);
    kb.on('keydown-THREE', this.onKey3, this);
    scene.events.once('shutdown', () => {
      scene.events.off('postupdate', this.post, this);
      kb.off('keydown-SPACE', this.onSpace, this);
      kb.off('keydown-E', this.onSpace, this);
      kb.off('keydown-ONE', this.onKey1, this);
      kb.off('keydown-TWO', this.onKey2, this);
      kb.off('keydown-THREE', this.onKey3, this);
    });
  }

  busy() { return !!this.sortUI; }

  // ---------- the goal pointer ----------

  makeGuide() {
    const s = this.s;
    if (!s.textures.exists('b5_goalarrow')) {
      const g = s.make.graphics({ x: 0, y: 0, add: false });
      g.fillStyle(0x2a1a08, 1).fillTriangle(0, 0, 14, 0, 7, 11);          // dark outline
      g.fillStyle(0xffd75e, 1).fillTriangle(2, 1, 12, 1, 7, 9);           // gold arrow
      g.fillStyle(0xfff4c0, 1).fillTriangle(4, 2, 7, 2, 7, 6);            // shine
      g.generateTexture('b5_goalarrow', 14, 12);
      g.destroy();
    }
    this.ptr = s.add.image(0, 0, 'b5_goalarrow').setDepth(102).setVisible(false);
    this.goalBg = s.add.rectangle(0, 16, 10, 14, 0x000000, 0.55).setOrigin(0).setDepth(100);
    this.goalLine = txt(s, 4, 15, '', { color: '#ffd75e' }).setDepth(101);
  }

  // The step the player should do next, the same one the journal and hint show.
  step() {
    const s = this.s;
    for (const q of s.world.quests || []) {
      if (q.start && !s.ok(q.start)) continue;
      const st = q.steps.find(x => !s.ok(x.done));
      if (st) return st;
    }
    return null;
  }

  // The first exit from this area on the shortest way to another area.
  route(to, strict = true) {
    const s = this.s, areas = s.world.areas, from = s.state.area;
    const seen = new Set([from]);
    let wave = Object.entries(areas[from].exits || {}).filter(([, d]) => !strict || s.ok(d.if)).map(([ch, d]) => [ch, d.to]);
    while (wave.length) {
      const next = [];
      for (const [first, id] of wave) {
        if (id === to) return first;
        if (seen.has(id) || !areas[id]) continue;
        seen.add(id);
        for (const [, d] of Object.entries(areas[id].exits || {})) if (!strict || s.ok(d.if)) next.push([first, d.to]);
      }
      wave = next;
    }
    return strict ? this.route(to, false) : null;
  }

  shardArea() {
    const s = this.s, areas = s.world.areas, taken = s.state.taken || {};
    const has = id => areas[id].map.some((row, ty) => [...row].some((c, tx) => c === '*' && !taken[`${id}:${tx},${ty}`]));
    const seen = new Set([s.state.area]);
    let wave = [s.state.area];
    while (wave.length) {
      const next = [];
      for (const id of wave) for (const d of Object.values(areas[id].exits || {})) {
        if (seen.has(d.to) || !areas[d.to] || !s.ok(d.if)) continue;
        if (has(d.to)) return d.to;
        seen.add(d.to); next.push(d.to);
      }
      wave = next;
    }
    return null;
  }

  nearest(list) {
    const s = this.s;
    let best = null, bd = 1e9;
    for (const o of list) {
      const d = Math.hypot(o.x - s.px, o.y - s.py);
      if (d < bd) { bd = d; best = o; }
    }
    return best;
  }

  // Where the arrow should point, in map pixels, or null.
  target() {
    const s = this.s, here = s.state.area;
    const st = this.step();
    let to;
    if (st) {
      const list = Array.isArray(st.to) ? st.to : st.to ? [st.to] : [];
      to = list.find(t => !t.unless || !s.ok(t.unless)) || list[list.length - 1];
      if (st.door) to = { area: st.door[0], door: st.door[1] };   // a step inside a house (core/indoor.js)
    } else to = s.state.shards >= s.need ? { area: 'baghdad', gate: true } : { shard: true };
    if (!to) return null;
    if (to.shard) {
      const sh = this.nearest(s.shards.filter(o => o.img.visible));
      if (sh) return { x: sh.x, y: sh.y - 14 };
      // None left here: head for the nearest area that still has one.
      to = { area: this.shardArea() };
      if (!to.area) return null;
    }
    if (to.area && to.area !== here) {
      const ch = this.route(to.area);
      const tiles = ch && s.exits[ch];
      if (!tiles || !tiles.length) return null;
      const e = tiles[Math.floor(tiles.length / 2)];
      return { x: e.x, y: e.y - 10 };
    }
    const area = s.world.areas[here];
    if (to.npc) {
      const def = area.npcs && area.npcs[to.npc];
      const n = s.npcs.find(o => o.def === def);
      return n ? { x: n.x, y: n.y - 40 } : null;
    }
    if (to.item) {
      const def = area.items && area.items[to.item];
      const it = this.nearest(s.items.filter(o => o.def === def && o.img.visible));
      return it ? { x: it.x, y: it.y - 16 } : null;
    }
    if (to.canal && this.canal) {
      const cs = this.canal.cells;
      return { x: cs.reduce((a, c) => a + c.x, 0) / cs.length, y: cs.reduce((a, c) => a + c.y, 0) / cs.length - 12 };
    }
    if (to.door) {
      const d = doorTarget(s, to.door);
      return d && { x: d.x, y: d.y - d.h };
    }
    if (to.gate && s.gate) return { x: s.gate.x, y: s.gate.y - 30 };
    if (to.at) return { x: to.at[0] * TILE + 8, y: to.at[1] * TILE - 4 };
    return null;
  }

  updateGuide(time) {
    const s = this.s, p = this.ptr;
    const goal = s.goalText || '';
    if (this.goalLine.text !== goal) {
      this.goalLine.setText(goal);
      this.goalBg.width = goal ? this.goalLine.width + 8 : 0;
    }
    const t = s.busy() ? null : this.target();
    if (!t) { p.setVisible(false); return; }
    const Z = s.Z, sx = t.x * Z + s.topLayer.x, sy = t.y * Z + s.topLayer.y;
    const x0 = 10, x1 = W - 10, y0 = 40, y1 = H - 24;
    p.setVisible(true);
    if (sx >= x0 && sx <= x1 && sy >= y0 && sy <= y1) {
      // On screen: bob just above the goal.
      p.setRotation(0).setPosition(Math.round(sx), Math.round(sy + Math.sin(time / 180) * 3));
      return;
    }
    // Off screen: sit on the edge of the screen and point the way.
    const cx = W / 2, cy = (y0 + y1) / 2, dx = sx - cx, dy = sy - cy;
    const k = Math.min(Math.abs((dx > 0 ? x1 - cx : cx - x0) / (dx || 1e-6)), Math.abs((dy > 0 ? y1 - cy : cy - y0) / (dy || 1e-6)));
    const pulse = 1 + Math.sin(time / 200) * 0.12;
    p.setPosition(Math.round(cx + dx * k), Math.round(cy + dy * k)).setRotation(Math.atan2(dy, dx) - Math.PI / 2).setScale(pulse);
  }
  flag(f) { return this.s.ok(f); }

  // ---------- areas ----------

  enterArea(id, area) {
    const s = this.s;
    this.area = area;
    this.guards = []; this.canal = null; this.volley = null; this.anims = []; this.objs = [];
    if (this.nightLayer) { this.nightLayer.destroy(true); this.nightLayer = null; }
    // Even-width buildings sit half a tile over so they line up with the tiles under them.
    s.props.forEach(p => { if (p.def.dx) p.img.x += p.def.dx; });
    // The painted place, see worlds.js. Its houses can differ from the ones the chapter data names.
    const w = WORLDS[id], seen = {};
    this.scene = w ? buildWorld(s, w) : null;
    if (w) s.props.forEach(p => {
      const k = p.def.sprite, list = (w.as || {})[k];
      if (list) { p.img.setTexture(list[(seen[k] = (seen[k] ?? -1) + 1) % list.length]); }
      if ((w.fade || []).includes(k)) this.scene.fades.push(p.img);
    });
    // Anything with a second picture (a loom, a wheel, a puppet show) moves.
    s.props.forEach(p => { if (s.textures.exists(p.def.sprite + '_w')) this.anims.push(p); });
    // Saved while sailing? Then you are still in your boat.
    const ch = s.tileAt(s.px, s.py);
    this.sailing = !area.indoor && WATER.has(ch);
    if (this.sailing) s.playerSh.setVisible(false);
    if (!area.indoor && !w) this.buildingShadows();
    if (area.night) this.lights();
    if (area.guards) this.setupGuards(area);
    if (area.canal) this.setupCanal(area.canal);
    if (area.volley) this.volley = { ...area.volley, t: 1500, live: [] };
  }

  // Each big building throws a long soft shadow down and to the right.
  buildingShadows() {
    const s = this.s, list = s.props.filter(p => BUILDINGS[p.def.sprite]);
    if (!list.length) return;
    const key = 'b5_shade';
    if (s.textures.exists(key)) s.textures.remove(key);
    const tex = s.textures.createCanvas(key, s.map.width, s.map.height), c = tex.getContext();
    list.forEach(p => {
      const [w, h] = BUILDINGS[p.def.sprite];
      const left = p.img.x - w * 8, right = p.img.x + w * 8, bottom = p.img.y, back = bottom - (h - 1) * 16;
      const bands = [[0.3, 5], [0.18, 5], [0.08, 5]];
      let off = 0;
      bands.forEach(([a, d]) => {
        c.fillStyle = `rgba(36,16,52,${a})`;
        c.beginPath();
        c.moveTo(right + off, back + 6 + off);
        c.lineTo(right + off + d, back + 10 + off);
        c.lineTo(right + off + d, bottom + off + d);
        c.lineTo(left + 6 + off, bottom + off + d);
        c.lineTo(left + 4 + off, bottom + off);
        c.lineTo(right + off, bottom + off);
        c.closePath(); c.fill();
        off += d;
      });
    });
    tex.refresh();
    const img = s.add.image(0, 0, key).setOrigin(0);
    s.shadows.addAt(img, 0);
  }

  // Warm pools of light around lamps and lit windows, with a slow flicker.
  lights() {
    const s = this.s;
    // The dark is one still picture with soft holes at the lamps, so people near a lamp keep their colours.
    this.nightLayer = s.add.container(0, 0).setDepth(72).setScale(s.Z);
    const spots = [];
    s.rows.forEach((row, ty) => { for (let tx = 0; tx < row.length; tx++) if (row[tx] === 'L') spots.push({ x: tx * TILE + 8, y: ty * TILE - 4, lamp: 1, r: 76 }); });
    (this.area.glows || []).forEach(([tx, ty, sc]) => spots.push({ x: tx * TILE + 8, y: ty * TILE + 8, r: 58 * (sc || 1.4) }));
    const [col, a] = (WORLDS[s.state.area] || {}).night || this.area.tint || [0x080c2c, 0.5];
    s.tintRect.setFillStyle(col, 0);
    this.nightLayer.add(nightLight(s, spots.map(l => ({ ...l, y: l.y + (l.lamp ? 8 : 0) })), col, a));
    spots.filter(l => l.lamp).forEach(l => lamp(s, l.x, l.y - 13, { r: 46, a: 0.22, drop: 27, over: this.nightLayer }));
  }

  // ---------- guards ----------

  setupGuards(area) {
    const s = this.s;
    area.guards.forEach((def, i) => {
      const pts = def.path.map(([tx, ty]) => ({ x: tx * TILE + 8, y: ty * TILE + 14 }));
      const cone = s.add.image(pts[0].x, pts[0].y - 4, 'b5_cone').setAlpha(0.75);
      s.shadows.add(cone);
      const img = s.add.image(pts[0].x, pts[0].y, 'b5_guard').setOrigin(0.5, 1);
      s.layer.add(img);
      const sh = s.shadow(pts[0].x, pts[0].y);
      const lamp = s.add.image(pts[0].x, pts[0].y - 14, softKey(s)).setScale(0.3).setTint(0xffa040).setAlpha(0.6).setBlendMode(Phaser.BlendModes.ADD);
      (this.nightLayer || s.topLayer).add(lamp);
      const mark = s.add.image(pts[0].x, pts[0].y - 36, 'b5_alert').setVisible(false);
      s.topLayer.add(mark);
      this.guards.push({ def, img, cone, sh, lamp, mark, pts, to: 1 % pts.length, dir: 1, x: pts[0].x, y: pts[0].y, face: 0, wait: i * 700, t: 0, sweep: i });
    });
    this.passUntil = 0;
  }

  updateGuards(time, dt) {
    const s = this.s, off = this.area.guardsOff && this.flag(this.area.guardsOff);
    for (const g of this.guards) {
      let moving = false;
      if (g.wait > 0) g.wait -= dt;
      else if (g.pts.length > 1) {
        const to = g.pts[g.to], dx = to.x - g.x, dy = to.y - g.y, d = Math.hypot(dx, dy), sp = (g.def.speed || 26) * dt / 1000;
        if (d <= sp) {
          g.x = to.x; g.y = to.y;
          if (g.to + g.dir < 0 || g.to + g.dir >= g.pts.length) { g.dir = -g.dir; g.wait = g.def.pause ?? 1400; }
          g.to += g.dir;
        } else { g.x += dx / d * sp; g.y += dy / d * sp; g.face = Math.atan2(dy, dx); moving = true; }
      }
      g.t += dt;
      // standing still, they look around
      const look = moving ? g.face : g.face + Math.sin(time / 700 + g.sweep) * 0.7;
      const fr = moving && Math.floor(g.t / 170) % 2 === 1;
      const up = Math.sin(look) < -0.5;
      g.img.setTexture(s.frame('b5_guard', fr, up)).setFlipX(Math.cos(look) < 0).setPosition(Math.round(g.x), Math.round(g.y));
      g.sh.setPosition(Math.round(g.x), Math.round(g.y) - 1);
      g.lamp.setPosition(Math.round(g.x + Math.cos(look) * 8), Math.round(g.y - 12));
      g.cone.setPosition(Math.round(g.x), Math.round(g.y - 4)).setRotation(look).setVisible(!off);
      g.mark.setPosition(Math.round(g.x), Math.round(g.y - 38));
      if (off || s.busy() || time < this.passUntil || s.invuln > 0) continue;
      const px = s.px - g.x, py = s.py - g.y, d = Math.hypot(px, py);
      let da = Math.atan2(py, px) - look;
      while (da > Math.PI) da -= Math.PI * 2;
      while (da < -Math.PI) da += Math.PI * 2;
      if ((d < 44 && Math.abs(da) < 0.5) || d < 12) { this.caught(g); break; }
    }
  }

  caught(g) {
    const s = this.s;
    g.mark.setVisible(true);
    sfx.play('bad');
    s.cameras.main.shake(200, 0.004);
    const lines = this.area.guardLines || ['Halt! Who walks the streets of Baghdad at this hour?'];
    const line = lines[Math.floor(Math.random() * lines.length)];
    s.dialog.say([{ name: g.def.name || 'Slave soldier', text: line }], () => {
      s.ask(s.makeQuestion('mixed', g.def.name || 'The guard'), ok => {
        g.mark.setVisible(false);
        if (ok) {
          this.passUntil = s.time.now + 9000;
          floatText(s, s.sx(s.px), s.sy(s.py - 22), 'Let through', '#7df0ff');
          return;
        }
        // Thrown back to the gate you came in by.
        const [tx, ty] = this.area.checkpoint || [2, 2];
        s.cameras.main.fadeOut(200, 0, 0, 0);
        s.cameras.main.once('camerafadeoutcomplete', () => {
          s.px = tx * TILE + 8; s.py = ty * TILE + 14;
          this.passUntil = s.time.now + 2500;
          s.cameras.main.fadeIn(250, 0, 0, 0);
        });
      });
    });
  }

  // ---------- canals ----------

  setupCanal(def) {
    const s = this.s, st = s.state.flags;
    const [ox, oy] = def.at;
    const cells = [];
    def.cells.forEach((row, r) => {
      for (let c = 0; c * 2 < row.length; c++) {
        const t = row[c * 2], rot0 = Number(row[c * 2 + 1]);
        if (t === '.') continue;
        const id = `cnl_${c}_${r}`;
        const rot = id in st ? st[id] : rot0;
        const x = (ox + c * 2) * TILE + 16, y = (oy + r * 2) * TILE + 16;
        const img = s.add.image(x, y, 'b5_canal' + t).setAngle(rot * 90);
        s.shadows.add(img);
        cells.push({ c, r, t, rot, id, x, y, img, fixed: row[c * 2 + 1] === '9' });
      }
    });
    cells.forEach(cl => { if (cl.fixed) { cl.rot = 0; cl.img.setAngle(0); } });
    this.canal = { def, cells, green: [] };
    this.flow(true);
  }

  cellAt(c, r) { return this.canal.cells.find(o => o.c === c && o.r === r); }
  opens(cl) { return OPEN[cl.t].map(d => turn(d, cl.rot)); }

  flow(quiet) {
    const cn = this.canal, def = cn.def;
    const wet = new Set();
    const [sc, sr, sd] = def.source;
    const queue = [[sc, sr, sd]];
    while (queue.length) {
      const [c, r, from] = queue.shift();
      const cl = this.cellAt(c, r);
      if (!cl || wet.has(cl) || !this.opens(cl).includes(from)) continue;
      wet.add(cl);
      this.opens(cl).forEach(d => { const [dx, dy] = DIRS[d]; queue.push([c + dx, r + dy, opposite(d)]); });
    }
    cn.cells.forEach(cl => cl.img.setTexture('b5_canal' + cl.t + (wet.has(cl) ? '_wet' : '')));
    const fed = def.fields.map(([c, r, d]) => { const cl = this.cellAt(c, r); return !!cl && wet.has(cl) && this.opens(cl).includes(d); });
    // Each field that has water turns green.
    def.green.forEach((rect, i) => this.greenField(i, rect, fed[i] || this.flag(def.flag), quiet));
    if (!this.flag(def.flag) && fed.every(Boolean)) {
      sfx.play('ok');
      this.s.cameras.main.flash(300, 160, 220, 255);
      this.s.apply({ set: [def.flag], shards: def.shards || 0 });
      if (def.done) this.s.dialog.say(def.done.map(t => ({ name: 'The fields', text: t })));
    }
  }

  greenField(i, [x0, y0, x1, y1], on, quiet) {
    const s = this.s, cn = this.canal;
    if (!!cn.green[i] === on) return;
    if (!on) { cn.green[i].forEach(o => o.destroy()); cn.green[i] = null; return; }
    const imgs = [];
    for (let ty = y0; ty <= y1; ty++) for (let tx = x0; tx <= x1; tx++) {
      const img = s.add.image(tx * TILE, ty * TILE, ['b5_greenfield', 'w_barleyB', 'w_barleyC'][(tx * 7 + ty * 5 + ((tx * ty) >> 1)) % 3]).setOrigin(0).setAlpha(quiet ? 1 : 0);
      s.shadows.addAt(img, this.scene ? 1 : 0);   // over the painted ground
      if (!quiet) s.tweens.add({ targets: img, alpha: 1, duration: 900, delay: (tx - x0 + ty - y0) * 40 });
      imgs.push(img);
    }
    cn.green[i] = imgs;
  }

  nearCell() {
    if (!this.canal || this.flag(this.canal.def.flag)) return null;
    const s = this.s;
    let best = null, bd = 26;
    for (const cl of this.canal.cells) {
      if (cl.fixed) continue;
      const d = Math.hypot(cl.x - s.px, cl.y - (s.py - 4));
      if (d < bd) { bd = d; best = cl; }
    }
    return best;
  }

  turnCell(cl) {
    const s = this.s;
    cl.rot = (cl.rot + 1) % 4;
    s.state.flags[cl.id] = cl.rot;
    sfx.play('select');
    s.tweens.add({ targets: cl.img, angle: cl.rot * 90 === 0 ? 360 : cl.rot * 90, duration: 140, onComplete: () => { cl.img.setAngle(cl.rot * 90); this.flow(false); } });
  }

  // ---------- arrow volleys ----------

  updateVolley(dt) {
    const s = this.s, v = this.volley;
    const [x0, y0, x1, y1] = v.rect;
    const tx = Math.floor(s.px / TILE), ty = Math.floor((s.py - 3) / TILE);
    const inside = tx >= x0 && tx <= x1 && ty >= y0 && ty <= y1;
    if (!inside || (v.off && this.flag(v.off)) || s.busy()) return;
    v.t -= dt;
    if (v.t > 0) return;
    v.t = v.every || 1700;
    const n = v.count || 3;
    for (let i = 0; i < n; i++) {
      const aim = i === 0;
      const x = aim ? s.px + (Math.random() - 0.5) * 16 : (x0 + Math.random() * (x1 - x0 + 1)) * TILE;
      const y = aim ? s.py - 2 + (Math.random() - 0.5) * 10 : (y0 + Math.random() * (y1 - y0 + 1)) * TILE;
      this.dropArrows(x, y);
    }
  }

  dropArrows(x, y) {
    const s = this.s;
    const ring = s.add.image(x, y, 'b5_target').setAlpha(0).setScale(0.5);
    s.shadows.add(ring);
    s.tweens.add({ targets: ring, alpha: 1, scale: 1, duration: 300 });
    s.time.delayedCall(1100, () => {
      if (!ring.scene) return;
      const arrows = [];
      for (let i = 0; i < 4; i++) {
        const ax = x + (i - 1.5) * 6, ay = y + ((i * 7) % 5) - 2;
        const a = s.add.image(ax + 40, ay - 120, 'b5_arrow').setOrigin(0.5, 1).setRotation(-0.32);
        s.layer.add(a);
        arrows.push(a);
        s.tweens.add({ targets: a, x: ax, y: ay, duration: 260, delay: i * 40, onComplete: () => a.setTexture('b5_stuck').setRotation(0) });
      }
      s.time.delayedCall(320, () => {
        if (!ring.scene) return;
        sfx.play('bad');
        if (Math.hypot(s.px - x, s.py - 2 - y) < 13 && !(s.invuln > 0) && !s.busy()) this.hit();
      });
      s.time.delayedCall(1500, () => { ring.destroy(); arrows.forEach(a => a.destroy()); });
    });
  }

  hit() {
    const s = this.s, v = this.volley;
    s.cameras.main.shake(250, 0.01);
    floatText(s, s.sx(s.px), s.sy(s.py - 22), 'Hit! Back to gate', '#ff8a7a');
    s.invuln = 1500;
    const [bx, by] = v.back;
    s.px = bx * TILE + 8; s.py = by * TILE + 14;
  }

  // ---------- the sea ----------

  near(chs, dist) {
    const s = this.s;
    const tx = Math.floor(s.px / TILE), ty = Math.floor((s.py - 6) / TILE);
    let best = null, bd = dist;
    for (let y = ty - 2; y <= ty + 2; y++) for (let x = tx - 2; x <= tx + 2; x++) {
      const row = s.rows[y];
      if (!row || !chs.includes(row[x])) continue;
      const d = Math.hypot(x * TILE + 8 - s.px, y * TILE + 10 - s.py);
      if (d < bd) { bd = d; best = { x, y }; }
    }
    return best;
  }

  board() {
    const s = this.s, boat = this.near(['V'], 30);
    if (!boat) return;
    // the nearest open water next to the boat
    let spot = null, bd = 1e9;
    for (let y = boat.y - 2; y <= boat.y + 2; y++) for (let x = boat.x - 3; x <= boat.x + 3; x++) {
      const row = s.rows[y];
      if (!row || row[x] !== '~') continue;
      const d = Math.hypot(x - boat.x, y - boat.y);
      if (d < bd) { bd = d; spot = { x, y }; }
    }
    if (!spot) return;
    this.sailing = true;
    sfx.play('select');
    s.px = spot.x * TILE + 8; s.py = spot.y * TILE + 14;
    s.playerSh.setVisible(false);
    if (this.area.boardText && !this.flag('sailed')) { s.apply({ set: ['sailed'] }); s.dialog.say([{ name: 'Your dhow', text: this.area.boardText }]); }
  }

  land() {
    const s = this.s, dock = this.near(['='], 26);
    if (!dock) return;
    this.sailing = false;
    sfx.play('select');
    s.px = dock.x * TILE + 8; s.py = dock.y * TILE + 14;
    s.playerSh.setVisible(true);
  }

  // ---------- al-Razi's sorting table ----------

  action(name, act) {
    if (name === 'sort') this.openSort(act);
  }

  openSort(act) {
    const s = this.s;
    const items = Phaser.Utils.Array.Shuffle(SORT_ITEMS.slice());
    const root = s.add.container(0, 0).setDepth(300);
    root.add(s.add.rectangle(0, 0, W, H, 0x000000, 0.6).setOrigin(0).setInteractive());
    root.add(s.add.rectangle(60, 22, W - 120, H - 44, 0x1a1208).setOrigin(0).setStrokeStyle(2, 0xe8b84a));
    root.add(txt(s, W / 2, 34, "al-Razi's table: animal, vegetable or mineral?", { ox: 0.5, oy: 0.5, color: '#ffd75e' }));
    const icon = s.add.image(W / 2, 92, 'b5_i_wool').setScale(3);
    const name = txt(s, W / 2, 128, '', { ox: 0.5, oy: 0.5, color: '#f3ecdc' });
    const note = txt(s, W / 2, 146, '', { ox: 0.5, oy: 0.5, color: '#b8a684', wrap: W - 150, align: 'center' });
    const score = txt(s, W - 72, 34, '', { ox: 1, oy: 0.5, color: '#7df0ff' });
    root.add([icon, name, note, score]);
    const btns = SORT_NAMES.map((label, i) => {
      const bx = 96 + i * 100, by = 196;
      const bg = s.add.rectangle(bx, by, 92, 30, 0x14102a).setOrigin(0).setStrokeStyle(1, 0x8a84b8).setInteractive({ useHandCursor: true });
      bg.on('pointerdown', () => this.pickSort(i));
      root.add([bg, txt(s, bx + 8, by + 15, `${i + 1}`, { oy: 0.5, color: '#ffd75e' }), txt(s, bx + 22, by + 15, label, { oy: 0.5 })]);
      return bg;
    });
    this.sortUI = { act, items, i: 0, right: 0, root, icon, name, note, score, btns, lock: s.time.now + 300 };
    this.showSortItem();
  }

  showSortItem() {
    const u = this.sortUI, it = u.items[u.i];
    u.icon.setTexture('b5_i_' + it[0]);
    u.name.setText(it[1]);
    u.note.setText('');
    u.score.setText(`${u.right} right of ${u.i}`);
    u.btns.forEach(b => b.setFillStyle(0x14102a));
  }

  pickSort(k) {
    const s = this.s, u = this.sortUI;
    if (!u || s.time.now < u.lock) return;
    const it = u.items[u.i], ok = k === it[2];
    u.lock = s.time.now + 1400;
    if (ok) u.right++;
    sfx.play(ok ? 'ok' : 'bad');
    u.btns[it[2]].setFillStyle(0x1f6b3a);
    if (!ok) u.btns[k].setFillStyle(0x7a1f2a);
    u.note.setText((ok ? 'Yes. ' : `No, ${SORT_NAMES[it[2]].toLowerCase()}. `) + it[3]);
    s.time.delayedCall(1300, () => {
      if (!this.sortUI) return;
      u.i++;
      if (u.i < u.items.length) { this.showSortItem(); return; }
      const need = u.act.need || 8, won = u.right >= need;
      u.root.destroy(true);
      this.sortUI = null;
      const res = won ? u.act.win : u.act.lose;
      s.dialog.say((res && res.lines ? res.lines : [won ? 'Well sorted.' : 'Try again.']).map(t => ({ name: 'al-Razi', text: `${u.right} of ${u.items.length}. ${t}` })), () => s.apply(res && res.do));
    });
  }

  onKey1() { if (this.sortUI) this.pickSort(0); }
  onKey2() { if (this.sortUI) this.pickSort(1); }
  onKey3() { if (this.sortUI) this.pickSort(2); }

  // ---------- input, every frame ----------

  onSpace() {
    const s = this.s;
    if (!this.area || s.busy() || s.npcs.some(n => s.near(n, 24))) return;
    const cl = this.nearCell();
    if (cl) { this.turnCell(cl); return; }
    if (this.area.sea) { if (this.sailing) this.land(); else this.board(); }
  }

  update(time, dt) {
    if (!this.area) return;
    for (const p of this.anims) p.img.setTexture(p.def.sprite + (Math.floor(time / 420) % 2 ? '_w' : ''));
    if (this.guards.length) this.updateGuards(time, dt);
    if (this.volley) this.updateVolley(dt);
    if (this.sailing) this.s.invuln = 0;
  }

  post(time) {
    const s = this.s;
    if (!this.area || !s.player || !s.player.scene) return;
    if (this.scene) tickWorld(s, this.scene, time);
    if (this.sailing) {
      if (s.through) s.through.setAlpha(0);   // the faint hero drawn through walls would stand in the sail
      if (this.lastX !== undefined && Math.abs(s.px - this.lastX) > 0.01) this.flip = s.px < this.lastX;
      s.player.setTexture('b5_dhow' + (Math.floor(time / 400) % 2 ? '_w' : '')).setFlipX(!!this.flip)
        .setPosition(Math.round(s.px), Math.round(s.py) + 6 + Math.round(Math.sin(time / 500)));
    }
    this.lastX = s.px;
    if (this.nightLayer) this.nightLayer.setPosition(s.topLayer.x, s.topLayer.y);
    this.ptr.setScale(1);
    this.updateGuide(time);
    // Our own hints, unless someone is close enough to talk to.
    if (s.busy() || s.npcs.some(n => s.near(n, 24))) return;
    let hint = '';
    if (this.nearCell()) hint = 'SPACE: turn this canal piece';
    else if (this.area.sea && this.sailing && this.near(['='], 26)) hint = 'SPACE: go ashore';
    else if (this.area.sea && this.sailing) hint = 'Sailing. Find a dock to go ashore';
    else if (this.area.sea && this.near(['V'], 30)) hint = 'SPACE: board your dhow';
    // The goal now sits at the top of the screen, so the bottom bar is free for controls.
    if (!hint && s.hint.text.startsWith('Goal: ')) hint = 'Follow the gold arrow';
    if (hint) s.hint.setText(hint);
  }
}

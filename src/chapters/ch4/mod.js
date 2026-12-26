// Chapter 4: East Asia in the Era of Warlords. The chapter's own gameplay.
//
// The world data (data/chapters/ch4-east-asia-warlords.json, made by
// tools/build_ch4_world.py) puts a "c4" block on each area. This module reads
// it and adds what makes each place play differently:
//   Dadu     ranked papers and checkpoints, censors who quiz you, a star-sighting
//            game and a wrestling bout
//   fields   ponies to herd off the farmland
//   country  rice to carry past bandits, then the Ming founding
//   fort     supplies to carry into a samurai house's fort, a shouting duel
//   river    a Mongol column to wear down: burn the crops, ambush from the bamboo
//
// launch.js imports this file (world.module) and calls boot. WorldScene calls
// create, enterArea, update and act (an "act" is {mod: "..."} in the data).

import { doorTarget } from '../../core/indoor.js';
import { skipButton } from '../../core/testmode.js';
import { paintArt } from './art.js';
import { TILE } from '../../core/tiles.js';
import { lamp } from '../../core/light.js';
import { txt, burst, floatText, button } from '../../core/ui.js';
import { sfx } from '../../core/sfx.js';
import { rand } from '../../core/util.js';
import { W, H } from '../../config.js';
import { WORLDS } from './worlds.js';
import { buildWorld, tickWorld, paintWorlds } from '../../core/worldkit.js';
import { dressPanel, backdrop, sweepLine, tugBar, groundShadow } from './gamepanel.js';
import { playLearn } from '../../minigames/learn.js';
import { LEARN } from '../../minigames/learn/ch4.js';

const RANKS = ['', 'Rank 1: Mongol guest', 'Rank 2: Muslim ally', 'Rank 3: northern Chinese', 'Rank 4: southern peoples'];
const ITEM_NAMES = { rice: 'a sack of rice', charcoal: 'a basket of charcoal', hay: 'a bale of hay', arrows: 'a bundle of arrows', rope: 'a coil of rope' };

// One trip: you can have every load in your arms at once. hold_<item> marks
// each one. (f.carryItem alone covers a save made while carrying a single load.)
const held = f => Object.keys(ITEM_NAMES).filter(k => f['hold_' + k] || (f.carrying && f.carryItem === k));
const listText = names => names.length < 2 ? names.join('') : names.slice(0, -1).join(', ') + ' and ' + names[names.length - 1];

// What the HUD and float text say. The granary takes every sack still owed.
function loadName(S, item) {
  const c = S.c4.c;
  const n = item === 'rice' && c && c.countOf ? c.countOf - (flags(S)[c.count] || 0) : 1;
  return n > 1 ? `${n} sacks of rice` : ITEM_NAMES[item] || item;
}
function carryText(S) {
  const items = held(flags(S));
  return 'Carrying ' + (items.length > 1 ? listText(items) : loadName(S, items[0]));
}

const FIELD_SCENE = true;   // the river march plays in FieldScene.js

const tx = x => x * TILE + 8;
const ty = y => y * TILE + 14;
const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const flags = S => S.state.flags;

export function boot(scene) { paintWorlds(scene, WORLDS); paintArt(scene); }

// ---------------------------------------------------------------- set up

export function create(S) {
  paintArt(S);   // already painted at boot; this is a cheap safety net
  const st = S.c4 = { people: [] };

  // A small HUD line under the top bar: rank in Dadu, what you carry, and the
  // Mongol column's strength by the river.
  st.hudBg = S.add.rectangle(2, 17, 10, 13, 0x000000, 0.55).setOrigin(0).setDepth(100).setVisible(false);
  st.hud = txt(S, 6, 16, '', { color: '#ffd75e' }).setDepth(101);
  st.barBg = S.add.rectangle(W / 2 - 61, 18, 122, 10, 0x000000, 0.65).setOrigin(0).setDepth(100).setStrokeStyle(1, 0xe8b84a).setVisible(false);
  st.bar = S.add.rectangle(W / 2 - 59, 20, 118, 6, 0xd6432e).setOrigin(0).setDepth(101).setVisible(false);
  st.barText = txt(S, W / 2, 33, 'Mongol strength', { ox: 0.5, color: '#f3ecdc' }).setDepth(101).setVisible(false);

  // The goal arrow: bobs over the next person or place, or sits at the screen
  // edge pointing the way (to the right gate when the goal is in another area).
  st.goalArrow = S.add.image(0, 0, 'c4_goal').setDepth(102).setVisible(false);

  const orig = S.refresh.bind(S);
  S.refresh = () => { orig(); refresh(S); };
}

function setHud(S, str) {
  const st = S.c4;
  st.hud.setText(str || '');
  st.hudBg.setVisible(!!str).setSize(st.hud.width + 9, 13);
}

function rank(S) {
  const f = flags(S);
  return f.rank1 ? 1 : f.rank2 ? 2 : f.rank3 ? 3 : 4;
}

function visible(S, def) {
  if (def.showIf && !S.ok(def.showIf)) return false;
  if (def.hideIf && S.ok(def.hideIf)) return false;
  if (def.still && flags(S)[def.id]) return false;   // a board torn down, a plot cleared
  return true;
}

function refresh(S) {
  const st = S.c4;
  if (!st || !st.c) return;
  for (const n of st.people) {
    const on = visible(S, n.def);
    if (!on) { n.x = n.y = -999; n.mark.setVisible(false); }
    else if (n.x === -999) { n.x = n.home.x; n.y = n.home.y; }
    n.img.setVisible(on).setPosition(Math.round(n.x), Math.round(n.y));
    if (n.sh) n.sh.setVisible(on).setPosition(Math.round(n.x), Math.round(n.y) - 1);
  }
  for (const c of st.crops || []) c.img.setTexture(c.altIf && S.ok(c.altIf) ? c.altKey : c.key);
  for (const d of st.decor) {
    const alt = d.opt && d.opt.if && S.ok(d.opt.if);
    d.img.setTexture(alt ? d.opt.sprite : d.key);
  }
  if (S.c4turn) S.c4turn();
  const f = flags(S);
  if (f.carrying) setHud(S, carryText(S));
  else if (st.c.rank) setHud(S, 'Your papers: ' + RANKS[rank(S)]);
  else if (st.c.ponies && f[st.c.ponies.if] && !f[st.c.ponies.done]) setHud(S, `Ponies in the pen: ${st.ponies.filter(o => o.penned).length}/${st.c.ponies.n}`);
  else setHud(S, '');
  if (st.carryImg) st.carryImg.setVisible(!!f.carrying);
  dropMarks(S);
  pickGoal(S);
}

// ---------------------------------------------------------------- areas

export function enterArea(S, id) {
  const st = S.c4;
  const area = S.area || S.world.areas[id];
  const c = area.c4;
  Object.assign(st, { id, c, crops: [], people: [], decor: [], tears: [], censors: [], ponies: [], bandits: [], soldiers: [], paddies: [], stations: [], carryImg: null, torchImg: null, cone: null, penMark: null, scene: null });
  S.c4turn = null;
  st.barBg.setVisible(false); st.bar.setVisible(false); st.barText.setVisible(false);
  if (!c) { setHud(S, ''); return; }
  const f = flags(S);

  // A load does not travel between times and places.
  if (f.carrying && f.carryArea !== id) dropLoad(S);

  // Buildings and props, each with its own shading and cast shadow.
  const world = WORLDS[id], drop = (world && world.drop) || [];
  for (const [key, x, y, opt] of c.decor || []) {
    if (drop.includes(key)) continue;   // redrawn in worlds.js
    const img = S.add.image(tx(x) + ((opt && opt.dx) || 0), y * TILE + 16, key).setOrigin(0.5, 1);
    S.layer.add(img);
    st.decor.push({ img, key, opt });
    if (key === 'c4_lantern') {
      lamp(S, tx(x), y * TILE - 4);
    }
  }

  st.scene = world ? buildWorld(S, world) : null;   // the painted place, see worlds.js

  // People, made exactly like the ones WorldScene makes from the map.
  for (const def of c.people || []) {
    const x = tx(def.at[0]), y = ty(def.at[1]);
    const img = S.add.image(x, y, S.textures.exists(def.sprite) ? def.sprite : 'healer').setOrigin(0.5, 1);
    const mark = txt(S, x, y - 34, '!', { ox: 0.5, color: '#ffd75e', title: true });
    const npc = { def, img, mark, x, y, home: { x, y }, wait: rand(500, 2500), goal: null, t: 0, sh: def.still ? null : S.shadow(x, y) };
    img.setInteractive({ useHandCursor: true }).on('pointerdown', () => { if (S.near(npc, 34)) S.talk(npc); });
    S.npcs.push(npc);
    st.people.push(npc);
    S.layer.add(img);
    S.topLayer.add(mark);
  }

  // Crops (and dry, failed fields) over the plain ground.
  st.crops = [];
  for (const [x, y, w, h, key, altIf, altKey] of world ? [] : c.crops || []) {
    for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) {
      if ((S.rows[j] || '')[i] !== '.') continue;
      const img = S.add.image(i * TILE, j * TILE, key).setOrigin(0);
      S.shadows.addAt(img, 0);
      st.crops.push({ img, key, altIf, altKey });
    }
  }

  // Tears in time stand on the "u" exits.
  for (const e of (S.exits && S.exits.u) || []) {
    const img = S.add.image(e.x, e.y + 2, 'c4_tear').setOrigin(0.5, 1).setAlpha(0.9);
    S.layer.add(img);
    const glow = S.add.image(e.x, e.y - 12, 'glow').setTint(0xb06bff).setAlpha(0.5);
    S.shadows.add(glow);
    st.tears.push(img);
  }

  if (c.censors) makeCensors(S);
  if (c.ponies) makePonies(S);
  if (c.bandits) makeBandits(S);
  if (c.stations) {
    // Each place a load can be set down gets a gold ring on the ground and a
    // label, shown only while you carry the thing that belongs there.
    st.stations = c.stations.map(s => {
      const x = tx(s.at[0]), y = ty(s.at[1]);
      const ring = S.add.image(x, y - 2, 'c4_drop').setVisible(false);
      S.shadows.add(ring);
      const label = txt(S, x, y - 30, 'Drop here', { ox: 0.5, color: '#ffd75e' }).setVisible(false);
      S.topLayer.add(label);
      return { ...s, x, y, ring, label };
    });
  }
  if (c.column) makeColumn(S);
  if (c.ming && f.ming) toMing(S, false);

  // what you carry floats over your head
  st.carryImg = S.add.image(S.px, S.py - 30, 'c4_' + (f.carryItem || 'sack')).setVisible(!!f.carrying);
  S.topLayer.add(st.carryImg);
  st.torchImg = S.add.image(S.px, S.py, 'c4_torch').setOrigin(0.5, 1).setVisible(false);
  S.layer.add(st.torchImg);
}

// ---------------------------------------------------------------- acts

export function act(S, str) {
  const st = S.c4, f = flags(S);
  const [what, arg] = str.split(':');
  if (what === 'carry') {
    const items = held(f).concat(arg);   // keep what is already in your arms
    f.carrying = 1; f.carryItem = arg; f.carryArea = st.id;
    for (const k of items) f['hold_' + k] = 1;
    if (st.carryImg) st.carryImg.setTexture('c4_' + arg).setVisible(true);
    sfx.play('pickup');
    floatText(S, S.sx(S.px), S.sy(S.py - 34), 'Picked up ' + loadName(S, arg), '#ffd75e');
    dropMarks(S);
    pickGoal(S);
  } else if (what === 'deliver') {   // every sack goes into the granary together
    f[st.c.count] = st.c.countOf;
    dropLoad(S);
    sfx.play('ok');
  } else if (what === 'drop') {
    dropLoad(S);
    sfx.play('ok');
  } else if (what === 'game') {
    S.time.delayedCall(120, () => minigame(S, arg));
  } else if (what === 'ming') {
    toMing(S, true);
  } else if (what === 'tear' || what === 'clear') {
    burst(S, S.sx(S.px), S.sy(S.py - 14), what === 'tear' ? 0xc9a870 : 0x7a9a4a, 14, 30);
    sfx.play(what === 'tear' ? 'crack' : 'whoosh');
  } else if (what === 'march') {
    f.c4stam = st.c.column.stamina;
    st.colS = 0; st.used = new Set();
    showSoldiers(S, true);
    toField(S);
  } else if (what === 'field') {
    toField(S);
  } else if (what === 'rout') {
    st.routing = true;
    sfx.play('boom');
    S.cameras.main.shake(400, 0.006);
  }
}

// The march on the river road plays side-on in its own scene (FieldScene.js).
// Go once the general has finished talking.
function toField(S) {
  const go = () => {
    if (S.leaving) return;
    if (S.busy()) { S.time.delayedCall(150, go); return; }
    S.save();
    S.leaving = true;
    sfx.play('exit');
    S.cameras.main.fadeOut(400, 0, 0, 0);
    S.cameras.main.once('camerafadeoutcomplete', () => S.scene.start('C4Field', { ...S.cfg, fresh: false, resume: S.state }));
  };
  S.time.delayedCall(200, go);
}

function dropLoad(S) {
  const f = flags(S);
  delete f.carrying; delete f.carryItem; delete f.carryArea;
  for (const k of Object.keys(ITEM_NAMES)) delete f['hold_' + k];
  if (S.c4.carryImg) S.c4.carryImg.setVisible(false);
  S.speedMul = 1;
  dropMarks(S);
}

// Set one kind of load down. Anything else you hold stays with you.
function setDown(S, item) {
  const f = flags(S), rest = held(f).filter(k => k !== item);
  delete f['hold_' + item];
  if (!rest.length) { dropLoad(S); return; }
  f.carryItem = rest[rest.length - 1];
  if (S.c4.carryImg) S.c4.carryImg.setTexture('c4_' + f.carryItem);
  dropMarks(S);
}

// The rings and labels over the places your loads belong, while you carry them.
function dropMarks(S) {
  const st = S.c4, f = flags(S);
  for (const s of st.stations || []) {
    const on = held(f).includes(s.item);
    if (s.ring) s.ring.setVisible(on);
    if (s.label) s.label.setVisible(on);
  }
}

// ---------------------------------------------------------------- the frame

export function update(S, time, dt) {
  const st = S.c4;
  if (!st || !st.c) return;
  if (st.game) { st.game.tick(dt); return; }
  for (const t of st.tears) t.setTexture(Math.floor(time / 220) % 2 ? 'c4_tear2' : 'c4_tear');
  if (st.scene) tickWorld(S, st.scene, time);

  const f = flags(S);
  if (st.carryImg && f.carrying) st.carryImg.setPosition(S.snap(S.px), S.snap(S.py - 30 + Math.sin(time / 200)));
  if (st.torchImg) {
    const on = !!(f.torch && st.c.column && !f.mongols_tired);
    st.torchImg.setVisible(on).setPosition(Math.round(S.px + 7), Math.round(S.py - 4));
  }
  goalArrow(S, time);
  for (const s of st.stations) if (s.ring.visible) s.ring.setAlpha(0.7 + 0.3 * Math.sin(time / 180));
  if (st.penMark && st.penMark.visible) st.penMark.setY(st.penMark.baseY + Math.round(2 * Math.sin(time / 200)));
  if (S.busy()) return;

  if (st.c.checks) checkpoints(S);
  if (st.censors.length) censors(S, time, dt);
  if (st.ponies.length) ponies(S, time, dt);
  if (st.bandits.length) bandits(S, time, dt);
  if (st.stations.length && f.carrying) stations(S);
  if (st.soldiers.length) column(S, time, dt);
}

function walkFrame(S, img, key, moving, t, vx, vy) {
  const step = moving && Math.floor(t / 170) % 2 === 1;
  const up = vy < 0 && Math.abs(vy) > Math.abs(vx);
  img.setTexture(S.frame(key, step, up));
  if (Math.abs(vx) > 0.1) img.setFlipX(vx < 0);
}

// Move something with feet at (o.x, o.y) by (dx, dy) if the ground allows it.
function slide(S, o, dx, dy) {
  let moved = false;
  if (dx && S.free(o.x + dx, o.y)) { o.x += dx; moved = true; }
  if (dy && S.free(o.x, o.y + dy)) { o.y += dy; moved = true; }
  return moved;
}

function placePlayer(S, x, y) {
  S.px = x; S.py = y;
  S.player.setPosition(Math.round(x), Math.round(y));
  S.playerSh.setPosition(Math.round(x), Math.round(y) - 1);
  S.moveCamera();
}

// ---------------------------------------------------------------- Dadu: ranks

function checkpoints(S) {
  const ptx = Math.floor(S.px / TILE), pty = Math.floor((S.py - 3) / TILE);
  for (const ch of S.c4.c.checks) {
    if (ch.at[0] !== ptx && ch.at[0] + 1 !== ptx || ch.at[1] !== pty) continue;
    if (rank(S) <= ch.need) continue;
    placePlayer(S, tx(ch.back[0]) + 8, ty(ch.back[1]));
    sfx.play('alert');
    S.dialog.say([{ name: ch.who, text: ch.line }]);
    return;
  }
}

// ---------------------------------------------------------------- Dadu: censors

function makeCensors(S) {
  const st = S.c4;
  st.cone = S.add.graphics();
  S.shadows.add(st.cone);
  st.censorCool = 0;
  st.c.censors.paths.forEach((path, i) => {
    const pts = path.map(([x, y]) => ({ x: tx(x), y: ty(y) }));
    const img = S.add.image(pts[0].x, pts[0].y, 'c4_censor').setOrigin(0.5, 1);
    S.layer.add(img);
    st.censors.push({ img, pts, to: 1, x: pts[0].x, y: pts[0].y, ang: 0, wait: i * 1200, t: 0, sh: S.shadow(pts[0].x, pts[0].y) });
  });
}

function censors(S, time, dt) {
  const st = S.c4;
  st.censorCool -= dt;
  const g = st.cone;
  g.clear();
  for (const c of st.censors) {
    let moving = false;
    if (c.wait > 0) {
      c.wait -= dt;
      c.ang += Math.sin(time / 300) * dt / 1500;   // looking around at the corner
    } else {
      const to = c.pts[c.to], d = dist(c, to), sp = 24 * dt / 1000;
      if (d <= sp) { c.x = to.x; c.y = to.y; c.to = (c.to + 1) % c.pts.length; c.wait = 900; }
      else {
        const want = Math.atan2(to.y - c.y, to.x - c.x);
        c.ang = want;
        c.x += (to.x - c.x) / d * sp; c.y += (to.y - c.y) / d * sp; moving = true;
      }
    }
    c.t += dt;
    walkFrame(S, c.img, 'c4_censor', moving, c.t, Math.cos(c.ang), Math.sin(c.ang));
    c.img.setPosition(Math.round(c.x), Math.round(c.y));
    c.sh.setPosition(Math.round(c.x), Math.round(c.y) - 1);

    // the cone of their gaze
    const R = 58, half = 0.5, ex = c.x, ey = c.y - 6;
    const hot = st.censorCool <= 0;
    g.fillStyle(hot ? 0xffe08a : 0x9a9ab0, hot ? 0.16 : 0.08);
    g.beginPath(); g.moveTo(ex, ey);
    for (let a = -half; a <= half + 0.01; a += half / 4) g.lineTo(ex + Math.cos(c.ang + a) * R, ey + Math.sin(c.ang + a) * R);
    g.closePath(); g.fillPath();

    if (!hot) continue;
    const pdx = S.px - ex, pdy = S.py - 6 - ey, pd = Math.hypot(pdx, pdy);
    let da = Math.atan2(pdy, pdx) - c.ang;
    da = Math.atan2(Math.sin(da), Math.cos(da));
    if (pd < R && Math.abs(da) < half) { caught(S, c); return; }
  }
}

function caught(S, c) {
  const st = S.c4;
  st.censorCool = 99999;
  sfx.play('alert');
  floatText(S, S.sx(c.x), S.sy(c.y - 38), '!', '#ff8a8a', { title: true });
  S.dialog.say([{ name: 'Censor', text: 'You there. The Khan\'s censors watch every official and every stranger. Answer me.' }], () => {
    S.ask(S.makeQuestion('vocab', 'The censor'), ok => {
      if (ok) {
        st.censorCool = 9000;
        S.apply({ charge: 4 });
        floatText(S, S.sx(S.px), S.sy(S.py - 34), 'Papers in order. Combo +4%', '#ffd75e');
      } else {
        st.censorCool = 4000;
        const r = st.c.censors.reset;
        S.dialog.say([{ name: 'Censor', text: 'Wrong. Back to the south gate with you, and think about it.' }], () => placePlayer(S, tx(r[0]), ty(r[1])));
      }
    });
  });
}

// ---------------------------------------------------------------- the fields: ponies

function makePonies(S) {
  const st = S.c4, p = st.c.ponies, f = flags(S);
  const [x0, y0, x1, y1] = p.roam, [qx0, qy0, qx1, qy1] = p.pen;
  for (let i = 0; i < p.n; i++) {
    let x, y, tries = 0;
    do {
      x = f[p.done] ? rand(tx(qx0), tx(qx1)) : rand(tx(x0), tx(x1));
      y = f[p.done] ? rand(ty(qy0), ty(qy1)) : rand(ty(y0), ty(y1));
    } while (!S.free(x, y) && ++tries < 60);
    const img = S.add.image(x, y, 'c4_pony').setOrigin(0.5, 1);
    S.layer.add(img);
    st.ponies.push({ img, x, y, vx: 0, vy: 0, think: rand(0, 1500), t: rand(0, 400), penned: !!f[p.done], sh: S.shadow(x, y, 'shadow') });
  }
  // A sign over the pen gate while the ponies are loose: this is where to drive them.
  const gx = (tx(qx0) + tx(qx1)) / 2, gy = ty(qy1 + 1);
  const mark = S.add.container(gx, gy - 30);
  mark.add([S.add.rectangle(0, 0, 44, 13, 0x000000, 0.6).setStrokeStyle(1, 0xffd75e), txt(S, 0, 0, 'The pen', { ox: 0.5, oy: 0.5, color: '#ffd75e' }), S.add.image(0, 13, 'c4_goal').setRotation(-Math.PI / 2)]);
  mark.baseY = gy - 30;
  mark.setVisible(!!f[p.if] && !f[p.done]);
  S.topLayer.add(mark);
  st.penMark = mark;
}

function inPen(S, o) {
  const [x0, y0, x1, y1] = S.c4.c.ponies.pen;
  const cx = Math.floor(o.x / TILE), cy = Math.floor((o.y - 3) / TILE);
  return cx >= x0 && cx <= x1 && cy >= y0 && cy <= y1;
}

// Where a pony heads for the pen: straight in once it is lined up with the gate,
// otherwise to a spot just below the gate.
export function penAim(gate, o) {
  return Math.abs(o.x - gate.x) < 9 && o.y < gate.y + 24 ? { x: gate.x, y: gate.y - 40 } : { x: gate.x, y: gate.y + 20 };
}

function ponies(S, time, dt) {
  const st = S.c4, p = st.c.ponies, f = flags(S);
  const gate = { x: (tx(p.pen[0]) + tx(p.pen[2])) / 2, y: ty(p.pen[3] + 1) };
  let all = true;
  if (st.penMark) st.penMark.setVisible(!!f[p.if] && !f[p.done]);
  for (const o of st.ponies) {
    const d = Math.hypot(o.x - S.px, o.y - S.py);
    let sp = 14, fleeing = false;
    o.think -= dt;
    if (f[p.if] && !o.penned && d < 46) {
      // run from you, drifting toward the pen: first to the spot below the gate, then in
      const ax = (o.x - S.px) / (d || 1), ay = (o.y - S.py) / (d || 1);
      const aim = penAim(gate, o);
      const gx = aim.x - o.x, gy = aim.y - o.y, gd = Math.hypot(gx, gy) || 1;
      const pull = Math.hypot(o.x - gate.x, o.y - gate.y) < 72 ? 1 : 0.3;
      const vx = ax + gx / gd * pull, vy = ay + gy / gd * pull;
      const vd = Math.hypot(vx, vy) || 1;
      o.vx = vx / vd; o.vy = vy / vd; sp = 48; fleeing = true;
    } else if (o.think <= 0) {
      o.think = rand(900, 2600);
      const a = Math.random() * Math.PI * 2, idle = Math.random() < 0.45;
      o.vx = idle ? 0 : Math.cos(a); o.vy = idle ? 0 : Math.sin(a);
    }
    const step = sp * dt / 1000;
    const before = { x: o.x, y: o.y };
    let moved = (o.vx || o.vy) && slide(S, o, o.vx * step, o.vy * step);
    if (o.penned && !inPen(S, o)) { o.x = before.x; o.y = before.y; o.think = 0; moved = false; }
    if (fleeing && !moved) {   // cornered: dodge sideways
      const s = Math.random() < 0.5 ? 1 : -1;
      slide(S, o, -o.vy * s * step * 1.5, o.vx * s * step * 1.5);
    }
    if (!o.penned && f[p.if] && inPen(S, o)) {
      o.penned = true;
      burst(S, S.sx(o.x), S.sy(o.y - 8), 0xffd75e, 8, 20);
      sfx.play('ok');
      const left = st.ponies.filter(q => !q.penned).length;
      if (left) floatText(S, S.sx(o.x), S.sy(o.y - 24), `Penned! ${left} to go`, '#ffd75e');
      S.refresh();
    }
    if (!o.penned) all = false;
    o.t += dt;
    const moving = Math.hypot(o.x - before.x, o.y - before.y) > 0.01;
    o.img.setTexture(moving && Math.floor(o.t / (fleeing ? 110 : 220)) % 2 ? 'c4_pony_w' : 'c4_pony');
    if (Math.abs(o.x - before.x) > 0.05) o.img.setFlipX(o.x < before.x);
    o.img.setPosition(Math.round(o.x), Math.round(o.y));
    o.sh.setPosition(Math.round(o.x), Math.round(o.y) - 1);
  }
  if (all && f[p.if] && !f[p.done]) {
    S.apply({ set: [p.done] });
    sfx.play('phase');
    S.dialog.say([{ name: 'Ponies', text: 'All four ponies are back in the pen. The crops are safe. Go and tell Lady Chabi.' }]);
  }
}

// ---------------------------------------------------------------- the countryside: bandits

function makeBandits(S) {
  const st = S.c4;
  for (const [x, y] of st.c.bandits) {
    const img = S.add.image(tx(x), ty(y), 'c4_bandit').setOrigin(0.5, 1);
    S.layer.add(img);
    st.bandits.push({ img, x: tx(x), y: ty(y), home: { x: tx(x), y: ty(y) }, t: 0, cool: 0, sh: S.shadow(tx(x), ty(y)) });
  }
  if (flags(S).ming) st.bandits.forEach(b => { b.img.setVisible(false); b.sh.setVisible(false); });
}

function bandits(S, time, dt) {
  const st = S.c4, f = flags(S);
  if (f.ming) return;
  for (const b of st.bandits) {
    b.cool -= dt;
    const dp = Math.hypot(b.x - S.px, b.y - S.py), dh = dist(b, b.home);
    let gx = b.home.x, gy = b.home.y, sp = 30;
    if (f.carrying && b.cool <= 0 && dp < 80 && dh < 130) { gx = S.px; gy = S.py; sp = 52; }
    const d = Math.hypot(gx - b.x, gy - b.y), step = sp * dt / 1000;
    const vx = d > 1 ? (gx - b.x) / d : 0, vy = d > 1 ? (gy - b.y) / d : 0;
    const moving = d > 1 && slide(S, b, vx * Math.min(step, d), vy * Math.min(step, d));
    b.t += dt;
    walkFrame(S, b.img, 'c4_bandit', moving, b.t, vx, vy);
    b.img.setPosition(Math.round(b.x), Math.round(b.y));
    b.sh.setPosition(Math.round(b.x), Math.round(b.y) - 1);
    if (f.carrying && b.cool <= 0 && Math.hypot(b.x - S.px, b.y - S.py) < 11) {
      b.cool = 5000;
      dropLoad(S);
      S.refresh();
      sfx.play('bad');
      S.cameras.main.shake(200, 0.004);
      S.dialog.say([{ name: 'Bandit', text: 'Rice! Thank you kindly. The government cannot stop us, and neither can you. Off with it!' }]);
      return;
    }
  }
}

function toMing(S, now) {
  const st = S.c4, m = st.c.ming, area = S.area;
  area.name = m.name; area.sub = m.sub; area.tint = m.tint;
  S.areaText.setText(m.name);
  S.tintRect.setFillStyle(m.tint[0], m.tint[1]);
  st.bandits.forEach(b => { b.img.setVisible(false); b.sh.setVisible(false); });
  if (now) S.time.delayedCall(500, () => S.showBanner(area));
}

// ---------------------------------------------------------------- the fort: supplies

function stations(S) {
  const st = S.c4, f = flags(S);
  for (const s of st.stations) {
    if (!held(f).includes(s.item) || Math.hypot(s.x - S.px, s.y - S.py) > 24) continue;
    // the granary (flag: false) is the one spot that takes every sack
    const n = s.flag === false ? Math.max(1, st.c.countOf - (f[st.c.count] || 0)) : 1;
    setDown(S, s.item);
    S.apply({ set: s.flag === false ? [] : ['got_' + s.item], add: { [st.c.count]: n } });
    S.refresh();
    sfx.play('pickup');
    burst(S, S.sx(s.x), S.sy(s.y - 10), 0xffd75e, 12, 26);
    floatText(S, S.sx(s.x), S.sy(s.y - 30), `Delivered to the ${s.name} (${Math.min(f[st.c.count], st.c.countOf || 5)}/${st.c.countOf || 5})`, '#ffd75e');
    return;
  }
}

// ---------------------------------------------------------------- the river: the Mongol column

function makeColumn(S) {
  const st = S.c4, col = st.c.column, f = flags(S);
  st.path = col.path.map(([x, y]) => ({ x: tx(x), y: ty(y) }));
  st.len = [0];
  for (let i = 1; i < st.path.length; i++) st.len.push(st.len[i - 1] + dist(st.path[i - 1], st.path[i]));
  st.colS = 0; st.used = new Set(); st.routing = false;
  if (f.c4stam == null) f.c4stam = col.stamina;
  for (let i = 0; i < col.n; i++) {
    const img = S.add.image(st.path[0].x, st.path[0].y, 'c4_soldier').setOrigin(0.5, 1);
    S.layer.add(img);
    st.soldiers.push({ img, x: st.path[0].x, y: st.path[0].y, t: i * 60, sh: S.shadow(st.path[0].x, st.path[0].y) });
  }
  // the paddies: ripe, burnt, or eaten bare
  st.c.paddies.forEach(([x, y, w, h], i) => {
    const imgs = [], world = WORLDS[st.id];
    if (world && world.paddy) { const img = S.add.image(x * TILE - 4, y * TILE - 4, world.paddy(S, i, w, h, 0)).setOrigin(0); S.shadows.addAt(img, 1); st.paddies.push({ i, x, y, w, h, imgs: [img], pic: s => world.paddy(S, i, w, h, s) }); return; }
    for (let j = 0; j < h; j++) for (let k = 0; k < w; k++) {
      const img = S.add.image((x + k) * TILE, (y + j) * TILE, 'c4_ripe').setOrigin(0);
      S.shadows.addAt(img, 0);
      imgs.push(img);
    }
    st.paddies.push({ i, x, y, w, h, imgs });
  });
  paintPaddies(S);
  // where the column stopped, if it already gave up
  if (f[col.done]) { st.colS = f.c4colS || st.len[st.len.length - 1] * 0.6; }
  showSoldiers(S, !!f[col.if] && !f.rout);
  placeSoldiers(S, 0);
}

function paddyState(S, i) { return flags(S)['paddy' + i] || 0; }

function paintPaddies(S) {
  for (const p of S.c4.paddies) {
    const s = paddyState(S, p.i);
    p.imgs.forEach(img => img.setTexture(p.pic ? p.pic(s) : ['c4_ripe', 'c4_burnt', 'c4_eaten'][s]));
  }
}

function showSoldiers(S, on) {
  for (const o of S.c4.soldiers) { o.img.setVisible(on); o.sh.setVisible(on); }
  const show = on && !flags(S).mongols_tired;
  S.c4.barBg.setVisible(show); S.c4.bar.setVisible(show); S.c4.barText.setVisible(show);
}

function pointAt(st, s) {
  const L = st.len;
  if (s <= 0) return { ...st.path[0], dx: -1, dy: 0 };
  for (let i = 1; i < L.length; i++) {
    if (s <= L[i]) {
      const a = st.path[i - 1], b = st.path[i], t = (s - L[i - 1]) / (L[i] - L[i - 1] || 1);
      return { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t, dx: Math.sign(b.x - a.x), dy: Math.sign(b.y - a.y) };
    }
  }
  return { ...st.path[st.path.length - 1], dx: -1, dy: 0 };
}

function placeSoldiers(S, dt) {
  const st = S.c4;
  st.soldiers.forEach((o, i) => {
    const p = pointAt(st, st.colS - i * 15);
    const moving = Math.hypot(p.x - o.x, p.y - o.y) > 0.01;
    o.x = p.x; o.y = p.y; o.t += dt;
    walkFrame(S, o.img, 'c4_soldier', moving, o.t, p.dx, p.dy);
    o.img.setPosition(Math.round(o.x), Math.round(o.y));
    o.sh.setPosition(Math.round(o.x), Math.round(o.y) - 1);
  });
}

function column(S, time, dt) {
  const st = S.c4, col = st.c.column, f = flags(S);
  if (st.routing) {   // they break and run back down the road
    st.soldiers.forEach(o => {
      o.x += 70 * dt / 1000; o.img.setFlipX(false).setAlpha(Math.max(0, o.img.alpha - dt / 2500));
      o.img.setPosition(Math.round(o.x), Math.round(o.y)); o.sh.setPosition(Math.round(o.x), Math.round(o.y) - 1).setAlpha(o.img.alpha);
    });
    if (st.soldiers[0].img.alpha <= 0) { showSoldiers(S, false); st.routing = false; }
    return;
  }
  if (!f[col.if] || f.rout) return;
  if (f[col.done]) {   // worn out: they sit in the mud
    st.soldiers.forEach((o, i) => o.img.setTexture('c4_soldier').setAngle(i % 2 ? 6 : -4));
    return;
  }
  // The march itself now plays side-on in FieldScene.js (the general sends you
  // there). Here the column only waits at the head of the road. The old map
  // version stays below, switched off, in case it is wanted back.
  if (FIELD_SCENE) { placeSoldiers(S, 0); st.bar.setSize(118 * f.c4stam / 100, 6); return; }

  st.colS += 18 * dt / 1000;
  placeSoldiers(S, dt);
  const head = st.soldiers[0];
  let stam = f.c4stam;
  stam -= 0.45 * dt / 1000;   // heat and rain

  // The head of the column strips any ripe paddy it passes.
  for (const p of st.paddies) {
    if (paddyState(S, p.i) !== 0) continue;
    const near = head.x > tx(p.x) - 24 && head.x < tx(p.x + p.w - 1) + 24 && head.y > ty(p.y) - 24 && head.y < ty(p.y + p.h - 1) + 24;
    if (!near) continue;
    f['paddy' + p.i] = 2; stam += 20; paintPaddies(S);
    sfx.play('bad');
    floatText(S, S.sx(head.x), S.sy(head.y - 34), 'Mongols fed! +20', '#ff8a8a');
  }

  // You burn ripe paddies with the torch.
  if (f.torch) {
    const ptx = Math.floor(S.px / TILE), pty = Math.floor((S.py - 3) / TILE);
    for (const p of st.paddies) {
      if (paddyState(S, p.i) !== 0) continue;
      if (ptx < p.x || ptx >= p.x + p.w || pty < p.y - 1 || pty >= p.y + p.h + 1) continue;
      f['paddy' + p.i] = 1; paintPaddies(S);
      sfx.play('crack');
      for (const img of p.imgs) if (Math.random() < 0.4) burst(S, S.sx(img.x + 8), S.sy(img.y + 8), 0xff8a2a, 4, 14);
      floatText(S, S.sx(S.px), S.sy(S.py - 34), 'Field burned. Nothing for them here.', '#ffb050');
    }
  }

  // Ambush from the bamboo as the column passes.
  st.c.ambush.forEach(([ax, ay], i) => {
    if (st.used.has(i)) return;
    const spot = { x: tx(ax), y: ty(ay) };
    if (Math.hypot(spot.x - S.px, spot.y - S.py) > 14) return;
    if (!st.soldiers.some(o => dist(o, spot) < 52)) return;
    st.used.add(i); stam -= 18;
    sfx.play('hit');
    S.cameras.main.shake(150, 0.004);
    burst(S, S.sx(spot.x), S.sy(spot.y - 10), 0x7ad65a, 14, 34);
    floatText(S, S.sx(spot.x), S.sy(spot.y - 30), 'Ambush from the bamboo! -18', '#7ad65a');
  });

  // Their spears: keep out of reach.
  if (!(S.invuln > 0)) {
    const hit = st.soldiers.find(o => dist(o, { x: S.px, y: S.py }) < 11);
    if (hit) {
      const d = Math.hypot(S.px - hit.x, S.py - hit.y) || 1, push = { x: S.px, y: S.py };
      slide(S, push, (S.px - hit.x) / d * 22, (S.py - hit.y) / d * 22);
      placePlayer(S, push.x, push.y);
      S.invuln = 1500;
      sfx.play('hit');
      if (f.torch) { delete f.torch; floatText(S, S.sx(S.px), S.sy(S.py - 34), 'Torch lost! Ask general', '#ff8a8a'); S.refresh(); }
    }
  }

  // The end of the road: they rest, regroup and march again.
  if (st.colS - (st.soldiers.length - 1) * 15 > st.len[st.len.length - 1]) {
    stam = Math.min(100, stam + 30);
    st.colS = 0; st.used.clear();
    floatText(S, W / 2, 50, 'Mongols regroup! +30', '#ff8a8a');
  }

  f.c4stam = Math.max(0, stam);
  st.bar.setSize(118 * f.c4stam / 100, 6);
  if (f.c4stam <= 0) {
    f.c4colS = st.colS;
    S.apply({ set: [col.done] });
    showSoldiers(S, true);
    sfx.play('phase');
    S.dialog.say([{ name: 'The Mongol column', text: 'Hungry, soaked and worn out, the Mongols stop in the mud. Tell the Tran general!' }]);
  }
}

// ---------------------------------------------------------------- minigames

// Three small games in an overlay. SPACE or a tap is the only control.
function minigame(S, kind) {
  const st = S.c4;
  const owner = { stars: 'astronomer', wrestle: 'kinswoman', shout: 'champion' }[kind];
  const title = { stars: 'Three sightings', wrestle: 'A wrestling bout', shout: 'Shout your lineage' }[kind];
  const root = S.panel(title);
  skipButton(S, root, () => finish(true));
  dressPanel(S, root);
  const g = { kind, root, t: 0, over: false };
  st.game = g;

  const finish = won => {
    if (g.over) return;
    g.over = true;
    S.input.keyboard.off('keydown-SPACE', press);
    S.time.delayedCall(g.quick ? 120 : (won ? 900 : 1300), () => {
      st.game = null;
      S.closeOverlay();
      if (won) {
        S.apply({ set: [{ stars: 'stars_won', wrestle: 'wrestle_won', shout: 'shout_won' }[kind]] });
        S.time.delayedCall(260, () => {
          const npc = S.npcs.find(n => n.def.id === owner && S.near(n, 60));
          if (npc && !S.busy()) S.talk(npc);
        });
      } else {
        S.dialog.say([{ name: 'Not this time', text: 'Talk to them again to have another go.' }]);
      }
    });
  };
  const press = () => { if (!g.over) g.press(); };
  const say = (x, y, str, col) => floatText(S, x, y, str, col).setDepth(450);
  S.input.keyboard.on('keydown-SPACE', press);
  root.list[0].on('pointerdown', press);
  // The learning version of this game (src/minigames/learn/ch4.js) replaces the old one.
  if (LEARN[kind]) { g.press = g.tick = g.key = () => {}; playLearn(S, root, LEARN[kind], won => { g.quick = true; finish(won); }); return; }
  root.add(button(S, W - 120, H - 48, 72, 18, 'Stop', () => { if (!g.over) finish(false); }));
  const msg = txt(S, W / 2, H - 64, '', { ox: 0.5, color: '#f3ecdc' });
  root.add(msg);

  if (kind === 'stars') {
    const x0 = 80, x1 = W - 80, y0 = 60, y1 = 180;
    backdrop(S, root, 'stars', x0, y0);   // the night sky over the observatory, painted once
    // the star to sight: a halo, a gold star with a white heart, a ring that breathes
    const halo = S.add.image(0, 0, 'glow').setTint(0xffd75e).setAlpha(0.55).setScale(0.9);
    const star = S.add.star(0, 0, 5, 4, 9, 0xffd75e).setStrokeStyle(1, 0x7a4a10);
    const core = S.add.star(0, 0, 4, 1.5, 4, 0xfffbe0);
    const ring = S.add.circle(0, 0, 12).setStrokeStyle(1, 0xffd75e);
    root.add([halo, star, core, ring]);
    const line = sweepLine(S, root, x0, y0, y1 - y0);
    const info = txt(S, W / 2, 190, '', { ox: 0.5, color: '#ffd75e' });
    root.add(info);
    let hits = 0, misses = 0, speed = 95, dir = 1, x = x0;
    const place = () => { const sx = rand(x0 + 30, x1 - 30), sy = rand(y0 + 20, y1 - 20); for (const o of [star, core, ring, halo]) o.setPosition(sx, sy); };
    const show = () => info.setText(`Sightings ${hits}/3     Misses ${misses}/4`);
    place(); show();
    msg.setText('Press SPACE (or tap) when the line crosses the gold star');
    g.tick = dt => {
      if (g.over) return;
      x += dir * speed * dt / 1000;
      if (x > x1) { x = x1; dir = -1; } else if (x < x0) { x = x0; dir = 1; }
      line.setX(x);
      ring.setScale(1 + 0.15 * Math.sin(S.time.now / 120));
      halo.setAlpha(0.45 + 0.15 * Math.sin(S.time.now / 180));
      core.setRotation(S.time.now / 900);
    };
    g.press = () => {
      if (Math.abs(x - star.x) <= 9) {
        hits++; sfx.play('ok'); 
        speed += 25; place();
        if (hits >= 3) { msg.setText('A perfect set of sightings!'); finish(true); }
      } else {
        misses++; sfx.play('bad'); S.cameras.main.shake(120, 0.003);
        if (misses >= 4) { msg.setText('The star has set. Try again later.'); finish(false); }
      }
      show();
    };
  } else {
    // a tug of war: your presses push the marker right, they push it back
    const push = kind === 'wrestle' ? 0.2 : 0.24, gain = 0.055;
    const bx = 100, bw = W - 200, by = 150;
    // the wrestling ground among the tents, or the bridge between the two houses
    backdrop(S, root, kind === 'wrestle' ? 'ring' : 'bridge', 60, 52);
    const bar = tugBar(S, root, bx, by, bw, kind === 'wrestle' ? 0xd6782e : 0x3f86b5);
    const opp = kind === 'wrestle' ? 'c4_wrestler' : 'c4_champion';
    const youSh = groundShadow(S, root, W / 2 - 40, 128), themSh = groundShadow(S, root, W / 2 + 40, 128);
    const you = S.add.image(W / 2 - 40, 128, S.player.texture.key, S.player.frame.name).setOrigin(0.5, 1).setScale(2);
    const them = S.add.image(W / 2 + 40, 128, opp).setOrigin(0.5, 1).setScale(2).setFlipX(true);
    root.add([you, them]);
    const words = kind === 'shout'
      ? ['Son of a hundred lords!', 'My grandfather held the river ford!', 'Our house served the shogun!', 'My line goes back ten generations!', 'We never lost a bridge!']
      : ['Hup!', 'Push!', 'Hold!', 'Ha!'];
    const theirs = kind === 'shout' ? ['MY line is older!', 'My father\'s father\'s father...', 'Louder!', 'Ha! Is that all?'] : ['Hmph!', 'Ha!', 'Not yet!'];
    let v = 0.5, said = 0;
    msg.setText('Mash SPACE (or tap fast) to push the bar to the green end');
    const timer = txt(S, W / 2, 170, '', { ox: 0.5, color: '#ffd75e' });
    root.add(timer);
    const draw = () => {
      bar.set(v);
      you.setX(W / 2 - 40 + (v - 0.5) * 30); them.setX(W / 2 + 40 + (v - 0.5) * 30);
      youSh.setX(you.x); themSh.setX(them.x);
    };
    g.tick = dt => {
      if (g.over) return;
      g.t += dt;
      v -= push * dt / 1000;
      timer.setText(`${Math.max(0, Math.ceil(20 - g.t / 1000))}s`);
      if (Math.random() < dt / 900) say(them.x, 70, theirs[Math.floor(Math.random() * theirs.length)], '#ff8a8a');
      if (v <= 0 || g.t > 20000) { v = Math.max(0, v); msg.setText(kind === 'shout' ? 'He out-shouted you!' : 'She threw you!'); sfx.play('bad'); finish(false); }
      draw();
    };
    g.press = () => {
      v += gain;
      if (++said % 4 === 0) { say(you.x, 70, words[(said / 4) % words.length | 0], '#ffd75e'); sfx.play(kind === 'shout' ? 'alert' : 'hit'); }
      if (v >= 1) { v = 1; msg.setText(kind === 'shout' ? 'He falls silent. You win!' : 'You threw her!'); sfx.play('phase'); finish(true); }
      draw();
    };
    draw();
  }
}

// ---------------------------------------------------------------- the goal arrow

// Where each quest step happens: [area, what to point at]. "what" is a
// person's id (or a list, nearest wins), a special target, or a function of
// the flags for steps that move around (carrying a load, a tug of war...).
// A third entry, (flags, state) => text, replaces the goal line while you are
// in that area, so it can say exactly where to go next.
const SUPPLY = [['rice', 'serf'], ['charcoal', 'burner'], ['hay', 'haycutter'], ['arrows', 'fletcher'], ['rope', 'roper']];
// Fort supplies not yet delivered and not yet in your arms.
const toFetch = f => SUPPLY.filter(([it]) => !f['got_' + it] && !held(f).includes(it));
const GOALS = {
  reg_met: ['dadu', 'registrar'],
  rank3: ['dadu', f => f.actors_start && !(f.actors >= 3) ? ['lost1', 'lost2', 'lost3'] : 'manager'],
  rank2: ['dadu', 'astronomer'],
  rank1: ['fields', 'chabi'],
  ponies_herded: ['fields', 'pony', (f, st) => `Drive the ponies into the pen (north-east)  ${st.ponies.filter(o => o.penned).length}/${st.ponies.length || 4}`],
  khan_met: ['dadu', 'khan'],
  zhu_met: ['country', 'zhu'],
  rice_done: ['country', f => f.carrying ? 'station' : f.rice >= 3 ? 'elder' : 'storeclerk',
    f => f.carrying ? 'Carry the rice to the village granary (south-west)'
      : f.rice >= 3 ? 'Tell the Village Elder the granary is full'
        : `Get rice from the Storehouse Clerk (north-east)  ${f.rice || 0}/3`],
  lotus_met: ['country', f => f.lotus_met ? 'rebel1' : 'lotus'],
  zhu_gone: ['country', 'zhu'],
  ming: ['country', 'ripple'],
  hw_done: ['country', f => !f.hw_start || (f.boards >= 4 && f.plots >= 4) ? 'hongwu'
    : [1, 2, 3, 4].flatMap(i => [f['board' + i] ? null : 'board' + i, f['wild' + i] ? null : 'wild' + i]).filter(Boolean)],
  stock_start: ['fort', 'steward'],
  stock_done: ['fort', f => {
    const left = toFetch(f).map(x => x[1]);
    return left.length ? left : f.carrying ? 'station' : 'steward';
  }, (f, st) => {
    const left = toFetch(f), have = held(f);
    if (left.length) return `Pick up every supply for the fort  ${SUPPLY.length - left.length}/${SUPPLY.length}`;
    const s = have.length === 1 && st.stations.find(x => x.item === have[0]);
    if (s) return `Carry the ${have[0]} to the ${s.name}, inside the fort`;
    return have.length ? 'Carry each load to its building, inside the fort' : 'Tell the Fort Steward the fort is stocked';
  }],
  lord_done: ['fort', f => f.shout_won ? 'lord' : 'champion'],
  war_start: ['river', 'general'],
  mongols_tired: ['river', f => f.torch ? 'paddy' : 'general'],
  rout: ['river', 'general'],
  'shards>=18': [null, 'shard'],
  never: ['dadu', 'gate'],
};

const stepKey = s => [].concat(s.done)[0];
const goalOf = s => GOALS[stepKey(s)] || s.door;   // a door: a step inside a house (core/indoor.js)

// The goal line and arrow follow the first unfinished step that happens in
// the area you are in, else the first unfinished step anywhere.
function pickGoal(S) {
  const st = S.c4;
  const steps = [];
  for (const q of S.world.quests || []) {
    if (q.start && !S.ok(q.start)) continue;
    const step = q.steps.find(x => !S.ok(x.done));
    if (step) steps.push(step);
  }
  const pick = steps.find(x => (goalOf(x) || [])[0] === st.id) || steps[0];
  if (pick) {
    st.goal = goalOf(pick) || null;
    const say = st.goal && st.goal[2] && st.goal[0] === st.id && st.goal[2](flags(S), st);
    S.goalText = say || pick.text;
  }
  else st.goal = S.state.shards >= S.need ? GOALS.never : GOALS['shards>=18'];
}

// Which exit of area "from" starts the shortest way to area "to".
function nextExit(S, from, to) {
  const A = S.world.areas, prev = { [from]: null }, queue = [from];
  while (queue.length) {
    const a = queue.shift();
    if (a === to) break;
    for (const [ch, e] of Object.entries(A[a].exits || {})) {
      if (!(e.to in prev)) { prev[e.to] = [a, ch]; queue.push(e.to); }
    }
  }
  if (!(to in prev)) return null;
  let a = to;
  while (prev[a] && prev[a][0] !== from) a = prev[a][0];
  return prev[a] ? prev[a][1] : null;
}

// The spot to point at, in world pixels: feet (x, y) and how tall it is (h).
export function goalTarget(S) {
  const st = S.c4, g = st.goal;
  if (!g) return null;
  const f = flags(S);
  const [area] = g;
  let what = g[1];
  if (typeof what === 'function') what = what(f);
  if (area && area !== st.id) {
    const ch = nextExit(S, st.id, area), spots = ch && S.exits[ch];
    if (!spots || !spots.length) return null;
    const e = spots[Math.floor(spots.length / 2)];
    return { x: e.x, y: e.y, h: 6 };
  }
  const me = { x: S.px, y: S.py };
  const near = list => list.sort((a, b) => dist(a, me) - dist(b, me))[0] || null;
  if (what === 'pony') {
    const t = near(st.ponies.filter(o => !o.penned).map(o => ({ x: o.x, y: o.y, h: 20 })));
    if (t && dist(t, me) < 60 && st.c.ponies) { const q = st.c.ponies.pen; return { x: (tx(q[0]) + tx(q[2])) / 2, y: ty(q[3] + 1), h: 4 }; }
    return t;
  }
  if (what === 'paddy') return near(st.paddies.filter(p => !paddyState(S, p.i)).map(p => ({ x: (p.x + p.w / 2) * TILE, y: (p.y + p.h / 2) * TILE, h: 4 })));
  if (what === 'station') return near(st.stations.filter(s => held(f).includes(s.item)).map(s => ({ x: s.x, y: s.y, h: 18 })));
  if (what === 'ripple') return near(S.items.filter(it => it.def.sprite === 'c4_ripple' && it.img.visible).map(it => ({ x: it.x, y: it.y, h: 16 })));
  if (what === 'shard') return near((S.shards || []).filter(s => !S.state.taken[s.eid] && s.img.active !== false).map(s => ({ x: s.x, y: s.y, h: 14 })));
  if (String(what).startsWith('door:')) return doorTarget(S, what);
  if (what === 'gate') return S.gate ? { x: S.gate.x, y: S.gate.y, h: 40 } : null;
  const names = [].concat(what);
  return near(S.npcs.filter(n => names.includes(n.def.id) && n.img.visible && n.x > -900).map(n => ({ x: n.x, y: n.y, h: 34 })));
}

function goalArrow(S, time) {
  const st = S.c4, a = st.goalArrow;
  if (!a) return;
  const t = S.busy() ? null : goalTarget(S);
  if (!t || Math.hypot(t.x - S.px, t.y - S.py) < 22) { a.setVisible(false); return; }
  const Z = S.Z, m = 12, top = st.barText.visible ? 58 : 46, bot = H - 26;   // below the HUD chips and bar
  const px = (S.px - S.camX) * Z, py = (S.py - 12 - S.camY) * Z;
  const sx = (t.x - S.camX) * Z, sy = (t.y - t.h - 10 - S.camY) * Z;
  if (sx > m && sx < W - m && sy > top && sy < bot) {
    // On screen: bob over it, pointing down.
    a.setPosition(Math.round(sx), Math.round(sy - 3 + 3 * Math.sin(time / 170))).setRotation(Math.PI / 2);
  } else {
    // Off screen: sit at the edge, on the line from you toward it.
    const ang = Math.atan2(sy - py, sx - px), dx = Math.cos(ang), dy = Math.sin(ang);
    let k = Infinity;
    if (dx > 0.001) k = Math.min(k, (W - m - px) / dx);
    if (dx < -0.001) k = Math.min(k, (m - px) / dx);
    if (dy > 0.001) k = Math.min(k, (bot - py) / dy);
    if (dy < -0.001) k = Math.min(k, (top - py) / dy);
    k = Math.max(0, k - 2 - 2 * Math.sin(time / 150));
    a.setPosition(Math.round(px + dx * k), Math.max(top, Math.round(py + dy * k))).setRotation(ang);
  }
  a.setVisible(true);
}

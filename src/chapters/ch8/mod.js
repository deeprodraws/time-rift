// Chapter 8: The Americas. The chapter's own gameplay.
//
// The world data (data/chapters/ch8-americas.json, made by
// tools/build_ch8_world.py) puts a "c8" block on each area. This module reads
// it and adds what makes each place play differently:
//   Tenochtitlan  paddle a canoe round the island to collect tribute, grind
//                 corn on a metate
//   gardens       build a chinampa layer by layer, then bring in the harvests
//   marsh         follow the eagle to the cactus on the island (1325)
//   Tula          push the fallen warrior columns back under the temple roof
//   Cuzco         knot a census on a quipu
//   the road      run the quipu from tambo to tambo against the clock
//
// launch.js imports this file (world.module) and calls boot. WorldScene calls
// create, enterArea, update and act (an "act" is {mod: "..."} in the data).

import { doorTarget } from '../../core/indoor.js';
import { skipButton } from '../../core/testmode.js';
import { paintArt, panelArt } from './art.js';
import { TILE } from '../../core/tiles.js';
import { lamp } from '../../core/light.js';
import { WORLDS } from './worlds.js';
import { buildWorld, tickWorld, paintWorlds } from '../../core/worldkit.js';
import { txt, burst, floatText, button } from '../../core/ui.js';
import { sfx } from '../../core/sfx.js';
import { rand } from '../../core/util.js';
import { W, H } from '../../config.js';
import { playLearn } from '../../minigames/learn.js';
import { LEARN } from '../../minigames/learn/ch8.js';

const ITEM_NAMES = { cane: 'a bundle of cane', weeds: 'a basket of lake weeds', mud: 'a basket of mud', willow: 'a willow sapling', quipu: 'the quipu' };
const ITEM_TEX = { cane: 'c8_cane', weeds: 'c8_weeds', mud: 'c8_mud', willow: 'c8_willow_item', quipu: 'c8_quipu_item' };
// Pictures that lie flat on the ground: they go under everything else.
const FLAT = new Set(['c8_ropebridge', 'c8_socket', 'c8_plot', 'c8_metate', 'c8_loom', 'c8_canoe_moored', 'c8_fire']);
const WATER = new Set(['~', 'v']);

// One trip: you can gather every chinampa layer before going to the plot.
// (f.carryItem alone covers a save made while carrying a single load.)
const LAYERS = ['cane', 'weeds', 'mud', 'willow'];
const held = f => LAYERS.filter(k => f['hold_' + k] || (f.carrying && f.carryItem === k));
const SHORT = { cane: 'cane', weeds: 'lake weeds', mud: 'mud', willow: 'a willow sapling' };
const listText = names => names.length < 2 ? names.join('') : names.slice(0, -1).join(', ') + ' and ' + names[names.length - 1];
function carryText(f) {
  const have = held(f);
  return 'Carrying ' + (have.length > 1 ? listText(have.map(k => SHORT[k])) : ITEM_NAMES[f.carryItem] || 'a load');
}

const tx = x => x * TILE + 8;
const ty = y => y * TILE + 14;
const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const flags = S => S.state.flags;
const at = p => ({ x: tx(p[0]), y: ty(p[1]) });

export function boot(scene) { paintWorlds(scene, WORLDS); paintArt(scene); }

// ---------------------------------------------------------------- set up

export function create(S) {
  paintArt(S);   // already painted at boot; this is a cheap safety net
  const st = S.c8 = { people: [] };

  st.hudBg = S.add.rectangle(2, 17, 10, 13, 0x000000, 0.55).setOrigin(0).setDepth(100).setVisible(false);
  st.hud = txt(S, 6, 16, '', { color: '#ffd75e' }).setDepth(101);
  st.barBg = S.add.rectangle(W / 2 - 61, 18, 122, 10, 0x000000, 0.65).setOrigin(0).setDepth(100).setStrokeStyle(1, 0xe8b84a).setVisible(false);
  st.bar = S.add.rectangle(W / 2 - 59, 20, 118, 6, 0x3fc2a8).setOrigin(0).setDepth(101).setVisible(false);
  st.barText = txt(S, W / 2, 33, '', { ox: 0.5, color: '#f3ecdc' }).setDepth(101).setVisible(false);
  st.goalArrow = S.add.image(0, 0, 'c8_goal').setDepth(102).setVisible(false);

  const orig = S.refresh.bind(S);
  S.refresh = () => { orig(); refresh(S); };

  // Never save the game with you sitting in a canoe out on the water: save
  // as if you stood on the dock instead.
  const origSave = S.save.bind(S);
  S.save = () => {
    if (!st.canoe) { origSave(); return; }
    const x = S.px, y = S.py, land = at(st.c.canoe.land);
    S.px = land.x; S.py = land.y;
    origSave();
    S.px = x; S.py = y;
  };
}

function setHud(S, str) {
  const st = S.c8;
  st.hud.setText(str || '');
  st.hudBg.setVisible(!!str).setSize(st.hud.width + 9, 13);
}

function showBar(S, on, frac = 0, label = '') {
  const st = S.c8;
  st.barBg.setVisible(on); st.bar.setVisible(on); st.barText.setVisible(on);
  if (!on) return;
  st.bar.setSize(Math.max(1, 118 * Math.max(0, Math.min(1, frac))), 6).setFillStyle(frac < 0.3 ? 0xd6432e : 0x3fc2a8);
  st.barText.setText(label);
}

function visible(S, def) {
  if (def.showIf && !S.ok(def.showIf)) return false;
  if (def.hideIf && S.ok(def.hideIf)) return false;
  return true;
}

function plotStage(f) { let n = 0; while (n < 4 && f['plot' + (n + 1)]) n++; return n; }

function refresh(S) {
  const st = S.c8;
  if (!st || !st.c) return;
  const f = flags(S);
  for (const n of st.people) {
    const on = visible(S, n.def);
    if (!on) { n.x = n.y = -999; n.mark.setVisible(false); }
    else if (n.x === -999) { n.x = n.home.x; n.y = n.home.y; }
    n.img.setVisible(on).setPosition(Math.round(n.x), Math.round(n.y));
    if (n.sh) n.sh.setVisible(on).setPosition(Math.round(n.x), Math.round(n.y) - 1);
  }
  for (const d of st.decor) {
    if (d.key === 'c8_plot') { const s = plotStage(f); d.img.setTexture(s ? 'c8_plot' + s : 'c8_plot'); continue; }
    const alt = d.opt && d.opt.if && S.ok(d.opt.if);
    d.img.setTexture(alt ? d.opt.sprite : d.key);
  }
  for (const c of st.crops) c.img.setTexture(f.harvest_won ? 'c8_corn_ripe' : 'c8_corn');

  if (st.canoe) setHud(S, `Tribute mantles: ${Math.min(3, f.mantles || 0)}/3`);
  else if (f.carrying) setHud(S, carryText(f));
  else setHud(S, '');
  if (st.carryImg) st.carryImg.setVisible(!!f.carrying).setTexture(ITEM_TEX[f.carryItem] || 'c8_cane');
  if (st.canoeImg) st.canoeImg.setTexture('c8_canoe' + (Math.min(3, f.mantles || 0) || ''));
  if (st.roof) st.roof.setVisible(!!f.columns_done);
  pickGoal(S);
}

// ---------------------------------------------------------------- areas

export function enterArea(S, id) {
  const st = S.c8;
  const area = S.area || S.world.areas[id];
  const c = area.c8;
  if (st.canoe) leaveCanoe(S, false);
  Object.assign(st, { id, c, people: [], decor: [], crops: [], tears: [], columns: [], marks: [], eagle: null, relay: null, carryImg: null, canoeImg: null, roof: null, push: null });
  showBar(S, false);
  if (!c) { setHud(S, ''); return; }
  const f = flags(S);

  // A load does not travel between times and places, and a relay ends when
  // you leave the road.
  if (f.carrying && f.carryArea !== id) dropLoad(S);
  if (f.relay_on && id !== 'road') delete f.relay_on;

  const world = WORLDS[id], swap = (world && world.swap) || {};
  for (const [key0, x, y, opt] of c.decor || []) {
    if (((WORLDS[id] || {}).drop || []).includes(key0 + '@' + x)) continue;
    const key = swap[key0 + '@' + x + ',' + y] || swap[key0 + '@' + x] || key0;
    const img = S.add.image(tx(x) + ((opt && opt.dx) || 0), y * TILE + 16, key).setOrigin(0.5, 1);
    if (FLAT.has(key)) S.shadows.add(img); else S.layer.add(img);
    st.decor.push({ img, key, opt });
    if (key === 'c8_brazier' || key === 'c8_fire') {
      if (key === 'c8_fire') lamp(S, tx(x), y * TILE + 8, { r: 46, drop: 6 }); else lamp(S, tx(x), y * TILE - 2);
    }
  }

  for (const def of c.people || []) {
    const x = tx(def.at[0]), y = ty(def.at[1]);
    const img = S.add.image(x, y, S.textures.exists(def.sprite) ? def.sprite : 'healer').setOrigin(0.5, 1);
    const mark = txt(S, x, y - 34, '!', { ox: 0.5, color: '#ffd75e', title: true });
    const npc = { def, img, mark, x, y, home: { x, y }, wait: rand(500, 2500), goal: null, t: 0, sh: S.shadow(x, y) };
    img.setInteractive({ useHandCursor: true }).on('pointerdown', () => { if (S.near(npc, 34)) S.talk(npc); });
    S.npcs.push(npc);
    st.people.push(npc);
    S.layer.add(img);
    S.topLayer.add(mark);
  }

  // corn on the chinampas
  for (const [x, y, w, h] of c.crops || []) {
    for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) {
      if ((S.rows[j] || '')[i] !== '.') continue;
      const img = S.add.image(i * TILE, j * TILE, 'c8_corn').setOrigin(0);
      S.shadows.addAt(img, 0);
      st.crops.push({ img });
    }
  }

  // tears in time stand on the "u" and "2" exits
  for (const ch of ['u', '2']) for (const e of (S.exits && S.exits[ch]) || []) {
    const img = S.add.image(e.x, e.y + 2, 'c8_tear').setOrigin(0.5, 1).setAlpha(0.9);
    S.layer.add(img);
    const glow = S.add.image(e.x, e.y - 12, 'glow').setTint(0xb06bff).setAlpha(0.5);
    S.shadows.add(glow);
    st.tears.push(img);
  }

  if (c.columns) makeColumns(S);
  if (c.eagle) makeEagle(S);

  st.carryImg = S.add.image(S.px, S.py - 30, ITEM_TEX[f.carryItem] || 'c8_cane').setVisible(!!f.carrying);
  S.topLayer.add(st.carryImg);
  st.scene = world ? buildWorld(S, world) : null;
}

// ---------------------------------------------------------------- acts

export function act(S, str) {
  const st = S.c8, f = flags(S);
  const [what, arg] = str.split(':');
  if (what === 'carry') {
    const items = held(f).concat(arg);   // keep what is already in your arms
    f.carrying = 1; f.carryItem = arg; f.carryArea = st.id;
    for (const k of items) f['hold_' + k] = 1;
    sfx.play('pickup');
    floatText(S, S.sx(S.px), S.sy(S.py - 34), 'Picked up ' + (ITEM_NAMES[arg] || arg), '#ffd75e');
  } else if (what === 'game') {
    S.time.delayedCall(120, () => minigame(S, arg));
  } else if (what === 'canoe') {
    S.time.delayedCall(150, () => boardCanoe(S));
  } else if (what === 'cols') {
    resetColumns(S);
  } else if (what === 'relay') {
    startRelay(S);
  }
}

function dropLoad(S) {
  const f = flags(S);
  delete f.carrying; delete f.carryItem; delete f.carryArea;
  for (const k of LAYERS) delete f['hold_' + k];
  if (S.c8.carryImg) S.c8.carryImg.setVisible(false);
  S.speedMul = 1;
}

// ---------------------------------------------------------------- the frame

export function update(S, time, dt) {
  const st = S.c8;
  if (!st || !st.c) return;
  if (st.scene) tickWorld(S, st.scene, time);
  if (st.game) { st.game.tick(dt); return; }
  for (const t of st.tears) t.setTexture(Math.floor(time / 220) % 2 ? 'c8_tear2' : 'c8_tear');

  const f = flags(S);
  if (st.carryImg && f.carrying) st.carryImg.setPosition(S.snap(S.px), S.snap(S.py - 30 + Math.sin(time / 200)));
  for (const m of st.marks) {      // landings still to visit glow; the storehouse glows once the canoe is full
    const on = m.store ? (f.mantles || 0) >= 3 && !f.tribute_done : !f[m.key];
    m.img.setVisible(on);
    if (on) m.img.setAlpha(0.5 + 0.3 * Math.sin(time / 220));
  }
  if (st.canoeImg) {
    // y sits just above the paddler's feet so the canoe sorts under them,
    // while its origin puts the hull a few pixels lower, round their legs
    st.canoeImg.setPosition(S.snap(S.px), S.snap(S.py) - 0.5 + Math.sin(time / 300) * 0.4);
  }
  // the eagle and the columns appear as soon as their quest starts
  if (st.c.eagle && !st.eagle && S.ok(st.c.eagle.if) && !S.ok(st.c.eagle.done)) makeEagle(S);
  if (st.c.columns && !st.columns.length && S.ok(st.c.columns.if)) makeColumns(S);
  if (st.eagle) eagleTick(S, time, dt);
  goalArrow(S, time);
  if (S.busy()) return;

  if (st.canoe) canoeTick(S, dt);
  if (st.c.plot && f.carrying) plotTick(S);
  if (st.columns.length && !f.columns_done) pushTick(S, dt);
  if (st.relay) relayTick(S, dt);
}

// Which way the player is trying to go, from the keys or a held pointer.
function intent(S) {
  const k = S.keys;
  let dx = (k.RIGHT.isDown || k.D.isDown ? 1 : 0) - (k.LEFT.isDown || k.A.isDown ? 1 : 0);
  let dy = (k.DOWN.isDown || k.S.isDown ? 1 : 0) - (k.UP.isDown || k.W.isDown ? 1 : 0);
  if (!dx && !dy) {
    const p = S.input.activePointer;
    if (p.primaryDown && p.worldY > 16 && p.worldY < H - 15) {
      const ax = p.worldX / S.Z + S.camX - S.px, ay = p.worldY / S.Z + S.camY - (S.py - 6);
      if (Math.abs(ax) > 6 || Math.abs(ay) > 6) { if (Math.abs(ax) > Math.abs(ay)) dx = Math.sign(ax); else dy = Math.sign(ay); }
    }
  }
  return { dx, dy };
}

function placePlayer(S, x, y) {
  S.px = x; S.py = y;
  S.player.setPosition(Math.round(x), Math.round(y));
  S.playerSh.setPosition(Math.round(x), Math.round(y) - 1);
  S.moveCamera();
}

// ---------------------------------------------------------------- Tenochtitlan: the tribute canoe

function onWater(S, x, y) {
  const ok = (px, py) => WATER.has((S.rows[Math.floor(py / TILE)] || '')[Math.floor(px / TILE)]);
  // a narrow hull, so slipping under a one-tile bridge does not take perfect aim
  return ok(x - 4, y - 5) && ok(x + 4, y - 5) && ok(x - 4, y - 1) && ok(x + 4, y - 1);
}

function boardCanoe(S) {
  const st = S.c8, cn = st.c.canoe;
  if (!cn || st.canoe) return;
  st.canoe = { t: 0, away: false };
  S.canStep = (x, y) => onWater(S, x, y);
  const b = at(cn.board);
  placePlayer(S, b.x, b.y);
  for (const d of st.decor) if (d.key === 'c8_canoe_moored') d.img.setVisible(false);
  st.canoeImg = S.add.image(S.px, S.py - 0.5, 'c8_canoe').setOrigin(0.5, 1 - 4.5 / 14);
  S.layer.add(st.canoeImg);
  S.playerSh.setVisible(false);
  // a ring of light on the water at each landing and at the storehouse, so
  // the places to paddle to can be seen from far off
  for (const m of st.marks) m.img.destroy();
  st.marks = cn.landings.map((l, i) => ({ key: 'land' + (i + 1), p: at(l.at) })).concat([{ store: true, p: at(cn.store) }]);
  for (const m of st.marks) { m.img = S.add.image(m.p.x, m.p.y - 3, 'glow').setTint(m.store ? 0x7df0ff : 0xffd75e).setScale(0.9, 0.55); S.shadows.add(m.img); }
  sfx.play('whoosh');
  floatText(S, S.sx(S.px), S.sy(S.py - 34), 'Paddle to the piles of mantles. You can pass under bridges', '#ffd75e');
  S.refresh();
}

function leaveCanoe(S, toDock = true) {
  const st = S.c8;
  delete S.canStep;   // back to the scene's own walking rules
  st.canoe = null;
  if (st.canoeImg) st.canoeImg.destroy();
  st.canoeImg = null;
  for (const m of st.marks) m.img.destroy();
  st.marks = [];
  for (const d of st.decor) if (d.key === 'c8_canoe_moored') d.img.setVisible(true);
  S.playerSh.setVisible(true);
  if (toDock) { const l = at(st.c.canoe.land); placePlayer(S, l.x, l.y); sfx.play('ok'); S.refresh(); }
}

function canoeTick(S, dt) {
  const st = S.c8, cn = st.c.canoe, f = flags(S), me = { x: S.px, y: S.py };
  st.canoe.t += dt;
  cn.landings.forEach((l, i) => {
    const key = 'land' + (i + 1);
    if (f[key] || dist(me, at(l.at)) > 22) return;
    S.apply({ set: [key], add: { mantles: 1 } });
    burst(S, S.sx(S.px), S.sy(S.py - 16), 0xf1ece0, 12, 26);
    S.dialog.say([{ name: 'Tribute landing', text: 'You load a bundle of cotton mantles from ' + l.from }]);
  });
  if (!f.tribute_done && (f.mantles || 0) >= 3 && dist(me, at(cn.store)) < 24) {
    S.apply({ set: ['tribute_done'] });
    sfx.play('phase');
    floatText(S, S.sx(S.px), S.sy(S.py - 36), 'Tribute delivered to the palace storehouse!', '#7df0ff');
    S.dialog.say([{ name: 'Storekeeper', text: 'Three bundles of mantles. Into the storehouse they go. Take the canoe back to the dock, then come and see it all on foot.' }]);
  }
  const b = at(cn.board);
  if (dist(me, b) > 30) st.canoe.away = true;
  if (st.canoe.away && dist(me, b) < 14) leaveCanoe(S);
}

// ---------------------------------------------------------------- the gardens: building a chinampa

function plotTick(S) {
  const st = S.c8, f = flags(S), p = st.c.plot;
  if (dist({ x: S.px, y: S.py }, at(p.at)) > 34) return;
  // lay down, in order, every layer you hold that the plot is ready for
  const first = plotStage(f), have = held(f);
  let end = first;
  while (end < p.stages.length && have.includes(p.stages[end])) end++;
  if (end === first) return;
  const used = p.stages.slice(first, end), rest = have.filter(k => !used.includes(k));
  for (const k of used) delete f['hold_' + k];
  if (rest.length) f.carryItem = rest[rest.length - 1];
  else dropLoad(S);
  S.apply({ set: used.map((k, j) => 'plot' + (first + j + 1)) });
  burst(S, S.sx(tx(p.at[0] + 1)), S.sy(ty(p.at[1] + 1)), [0xc9a85a, 0x5a8a4a, 0x6b4a30, 0x4e8a4a][end - 1], 14, 30);
  const said = ['The cane frame is staked to the lake floor.', 'A layer of lake weeds goes in.', 'Mud from the canal bottom on top.', 'Willows at the corners, to hold it all. Done!'];
  S.dialog.say(said.slice(first, end).map(text => ({ name: 'The chinampa', text })));
}

// ---------------------------------------------------------------- the marsh: following the eagle

function makeEagle(S) {
  const st = S.c8, e = st.c.eagle, f = flags(S);
  if (!S.ok(e.if) || S.ok(e.done)) return;
  const i = Math.min(f.eagleAt || 0, e.perches.length - 1);
  const p = at(e.perches[i]);
  const img = S.add.image(p.x, p.y - 2, 'c8_eagle').setOrigin(0.5, 1);
  S.topLayer.add(img);
  st.eagle = { img, i, x: p.x, y: p.y, fly: null, t: 0 };
}

function eagleTick(S, time, dt) {
  const st = S.c8, eg = st.eagle, e = st.c.eagle, f = flags(S);
  if (!S.ok(e.if) || S.ok(e.done)) { eg.img.destroy(); st.eagle = null; return; }
  eg.t += dt;
  if (eg.fly) {
    const fl = eg.fly;
    fl.t += dt;
    const k = Math.min(1, fl.t / fl.d);
    eg.x = fl.a.x + (fl.b.x - fl.a.x) * k;
    eg.y = fl.a.y + (fl.b.y - fl.a.y) * k - Math.sin(k * Math.PI) * 28;
    eg.img.setTexture(Math.floor(eg.t / 140) % 2 ? 'c8_eagle_w' : 'c8_eagle').setFlipX(fl.b.x < fl.a.x);
    if (k >= 1) {
      eg.fly = null;
      if (eg.i >= e.perches.length - 1) {
        S.apply({ set: [e.done], fx: true });
        S.dialog.say([{ name: 'The eagle', text: 'The eagle lands on a cactus on the little island, a serpent in its beak. This is the sign the Mexica were told to look for.' }]);
        return;
      }
    }
  } else {
    eg.img.setTexture(Math.floor(eg.t / 600) % 4 === 0 ? 'c8_eagle_w' : 'c8_eagle');
    if (!S.busy() && Math.hypot(S.px - eg.x, S.py - eg.y) < 46 && eg.i < e.perches.length - 1) {
      eg.i++; f.eagleAt = eg.i;
      const b = at(e.perches[eg.i]);
      eg.fly = { a: { x: eg.x, y: eg.y }, b, t: 0, d: Math.max(700, Math.hypot(b.x - eg.x, b.y - eg.y) / 110 * 1000) };
      sfx.play('whoosh');
    }
  }
  eg.img.setPosition(Math.round(eg.x), Math.round(eg.y) - 2);
}

// ---------------------------------------------------------------- Tula: the warrior columns

const colKey = i => 'col' + i;
function colPos(S, i) {
  const v = flags(S)[colKey(i)], c = S.c8.c.columns;
  return v ? [Math.floor((v - 1) / 100), (v - 1) % 100] : c.start[i].slice();
}

function makeColumns(S) {
  const st = S.c8, c = st.c.columns;
  if (!S.ok(c.if)) return;
  for (let i = 0; i < c.start.length; i++) {
    const [x, y] = colPos(S, i);
    const img = S.add.image(tx(x), y * TILE + 16, 'c8_column').setOrigin(0.5, 1);
    S.layer.add(img);
    st.columns.push({ img, x, y });
    S.solid.add(x + ',' + y);
  }
  // the beams laid over the four columns once they stand again
  const sk = c.sockets, mid = (sk[0][0] + sk[sk.length - 1][0]) / 2;
  st.roof = S.add.image(tx(mid), (sk[0][1] + 1) * TILE + 1, 'c8_porchroof').setVisible(!!flags(S).columns_done);
  st.roof.setOrigin(0.5, ((sk[0][1] + 1) * TILE + 1 - ((sk[0][1] + 1) * TILE - 52 - 6)) / 14);
  S.layer.add(st.roof);
}

function onSocket(S, col) { return S.c8.c.columns.sockets.some(([x, y]) => x === col.x && y === col.y); }

function pushTick(S, dt) {
  const st = S.c8;
  if (!S.ok(st.c.columns.if)) return;
  const { dx, dy } = intent(S);
  if (!dx === !dy) { st.push = null; return; }   // only straight pushes
  // the tile just ahead of your feet (both rows your feet touch, going sideways)
  const cx = Math.floor((S.px + dx * 7) / TILE);
  const rowsAhead = dy ? [Math.floor((S.py - 3 + dy * 6) / TILE)] : [Math.floor((S.py - 1) / TILE), Math.floor((S.py - 6) / TILE)];
  const col = st.columns.find(o => o.x === cx && rowsAhead.includes(o.y) && !o.moving);
  if (!col) { st.push = null; return; }
  if (!st.push || st.push.col !== col || st.push.dx !== dx || st.push.dy !== dy) st.push = { col, dx, dy, t: 0 };
  st.push.t += dt;
  if (st.push.t < 220) return;
  st.push = null;
  const nx = col.x + dx, ny = col.y + dy;
  const ch = (S.rows[ny] || '')[nx];
  const blocked = ch === undefined || S.tiles.blocked(ch) || S.solid.has(nx + ',' + ny) || (S.area.exits || {})[ch]
    || S.npcs.some(n => Math.floor(n.x / TILE) === nx && Math.floor((n.y - 3) / TILE) === ny);
  if (blocked) { sfx.play('bad'); return; }
  S.solid.delete(col.x + ',' + col.y);
  col.x = nx; col.y = ny; col.moving = true;
  S.solid.add(nx + ',' + ny);
  flags(S)[colKey(st.columns.indexOf(col))] = nx * 100 + ny + 1;
  sfx.play('hit');
  S.tweens.add({ targets: col.img, x: tx(nx), y: ny * TILE + 16, duration: 200, onComplete: () => {
    col.moving = false;
    if (onSocket(S, col)) { burst(S, S.sx(tx(nx)), S.sy(ny * TILE), 0xffd75e, 10, 24); sfx.play('ok'); }
    if (st.columns.every(o => onSocket(S, o))) {
      S.apply({ set: [st.c.columns.done], fx: true });
      S.dialog.say([{ name: 'Tula', text: 'The four stone warriors stand in a row again, and the great roof rests on their heads.' }]);
    } else S.save();
  } });
}

function resetColumns(S) {
  const st = S.c8, f = flags(S);
  st.columns.forEach((o, i) => {
    S.solid.delete(o.x + ',' + o.y);
    const [x, y] = st.c.columns.start[i];
    o.x = x; o.y = y;
    S.solid.add(x + ',' + y);
    o.img.setPosition(tx(x), y * TILE + 16);
    delete f[colKey(i)];
  });
  delete f.reset_ok;
  // step off a column that just landed under your feet
  if (!S.free(S.px, S.py)) { const p = at(st.c.columns.sockets[0]); placePlayer(S, p.x, p.y + 32); }
  sfx.play('whoosh');
}

// ---------------------------------------------------------------- the road: the relay

function startRelay(S) {
  const st = S.c8, r = st.c.relay, f = flags(S);
  if (!r) return;
  f.relay_on = 1; f.carrying = 1; f.carryItem = 'quipu'; f.carryArea = st.id;
  st.relay = { leg: 0, left: r.legs[0] * 1000, max: r.legs[0] * 1000 };
  sfx.play('drum');
}

function relayTick(S, dt) {
  const st = S.c8, r = st.c.relay, f = flags(S), rl = st.relay;
  if (!f.relay_on) { st.relay = null; showBar(S, false); return; }
  rl.left -= dt;
  showBar(S, true, rl.left / rl.max, `Run to tambo ${rl.leg + 2} of ${r.tambos.length}: ${Math.max(0, Math.ceil(rl.left / 1000))}s`);
  const next = at(r.tambos[rl.leg + 1]);
  if (Math.hypot(S.px - next.x, S.py - next.y) < 16) {
    rl.leg++;
    burst(S, S.sx(S.px), S.sy(S.py - 14), 0x7df0ff, 12, 28);
    if (rl.leg >= r.tambos.length - 1) {
      st.relay = null; showBar(S, false);
      delete f.relay_on; dropLoad(S);
      S.apply({ set: [r.done] });
      sfx.play('phase');
      S.dialog.say([{ name: 'Tambo Keeper', text: 'The quipu made it down the road in good time! Every runner did his part.' }]);
      return;
    }
    sfx.play('ok');
    floatText(S, S.sx(S.px), S.sy(S.py - 36), 'Handed on! Run to the next tambo', '#ffd75e');
    rl.left = rl.max = r.legs[rl.leg] * 1000;
  } else if (rl.left <= 0) {
    st.relay = null; showBar(S, false);
    delete f.relay_on; dropLoad(S);
    sfx.play('bad');
    S.refresh();
    S.dialog.say([{ name: 'Too slow', text: 'The message is late. Talk to the first tambo keeper to try the run again.' }]);
  }
}

// ---------------------------------------------------------------- minigames

// Three small games in an overlay: grinding corn, the harvest, the quipu.
function minigame(S, kind) {
  const st = S.c8;
  const owner = { metate: 'mother', harvest: 'farmer', quipu: 'quipu' }[kind];
  const title = { metate: 'Grind the corn', harvest: 'Four harvests', quipu: 'Knot the census' }[kind];
  const root = S.panel(title);
  skipButton(S, root, () => finish(true));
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
        S.apply({ set: [kind + '_won'] });
        S.time.delayedCall(260, () => {
          const npc = S.npcs.find(n => n.def.id === owner && S.near(n, 60));
          if (npc && !S.busy()) S.talk(npc);
        });
      } else {
        S.dialog.say([{ name: 'Not this time', text: 'Talk to them again to have another go.' }]);
      }
    });
  };
  const press = () => { if (!g.over && g.press) g.press(); };
  S.input.keyboard.on('keydown-SPACE', press);
  if (kind !== 'quipu') root.list[0].on('pointerdown', press);
  // The learning version of this game (src/minigames/learn/ch8.js) replaces the old one.
  if (LEARN[kind]) { g.press = g.tick = g.key = () => {}; playLearn(S, root, LEARN[kind], won => { g.quick = true; finish(won); }); return; }
  root.add(button(S, W - 120, H - 48, 72, 18, 'Stop', () => { if (!g.over) finish(false); }));
  const msg = txt(S, W / 2, H - 64, '', { ox: 0.5, color: '#f3ecdc' });
  root.add(msg);
  const info = txt(S, W / 2, 52, '', { ox: 0.5, color: '#ffd75e' });
  root.add(info);
  // the painted backdrop goes in just above the panel's own plain rectangle
  root.addAt(S.add.image(42, 26, panelArt(S, kind)).setOrigin(0), 2);

  if (kind === 'metate') {
    // The hand stone slides along the metate. Press as it reaches the glowing
    // end: push away, pull back, again and again.
    const x0 = 110, x1 = W - 110, y = 130;
    // The stone slab, the corn on it and the bowl are on the backdrop. Live:
    // the two glowing ends, the hand stone, and the meal heaping up in the bowl.
    const zones = [S.add.rectangle(x0, y, 34, 18, 0xffd75e, 0.35).setOrigin(0).setStrokeStyle(1, 0xfff2b0, 0.8), S.add.rectangle(x1 - 34, y, 34, 18, 0xffd75e, 0.35).setOrigin(0).setStrokeStyle(1, 0xfff2b0, 0.8)];
    const mano = S.add.image(x0, y - 12, 'c8_mg_mano').setOrigin(0.5, 0);
    const meal = S.add.image(W / 2, y + 54, 'c8_mg_meal').setOrigin(0.5, 1);
    root.add([...zones, meal, mano]);
    let x = x0 + 40, dir = 1, speed = 120, hits = 0, misses = 0, want = 1;
    const show = () => {
      info.setText(`Strokes ${hits}/8     Misses ${misses}/4`);
      zones[0].setFillStyle(0xffd75e, want === 0 ? 0.55 : 0.12); zones[1].setFillStyle(0xffd75e, want === 1 ? 0.55 : 0.12);
      meal.setScale(0.12 + hits * 0.11).setVisible(hits > 0);
    };
    msg.setText('Press SPACE (or tap) when the stone is in the glowing end');
    show();
    g.tick = dt => {
      if (g.over) return;
      x += dir * speed * dt / 1000;
      if (x > x1) { x = x1; dir = -1; } else if (x < x0) { x = x0; dir = 1; }
      mano.setX(x);
    };
    g.press = () => {
      const z = zones[want];
      if (x >= z.x - 2 && x <= z.x + 36) {
        hits++; want = 1 - want; speed += 14; sfx.play('hit');
        if (hits >= 8) { msg.setText('Fine cornmeal. Well ground!'); sfx.play('ok'); finish(true); }
      } else {
        misses++; sfx.play('bad'); S.cameras.main.shake(120, 0.003);
        if (misses >= 4) { msg.setText('Your arms are tired. Rest and try again.'); finish(false); }
      }
      show();
    };
  } else if (kind === 'harvest') {
    // Eight garden beds. A marker hops from bed to bed. Press when it sits on
    // ripe corn. Clear the ripe beds to finish a harvest. Four harvests a year.
    const beds = [];
    for (let i = 0; i < 8; i++) {
      const bx = 96 + (i % 4) * 66, by = 82 + Math.floor(i / 4) * 54;
      const r = S.add.rectangle(bx, by, 50, 40, 0x6b4a30, 0).setOrigin(0);   // the bed itself is painted on the backdrop: this is the part you tap
      const c = S.add.image(bx + 25, by + 38, 'c8_corn').setOrigin(0.5, 1).setScale(2);
      root.add([r, c]);
      const b = { r, c, ripe: false, i };
      r.setInteractive({ useHandCursor: true }).on('pointerdown', () => { if (!g.over) pick(b); });
      beds.push(b);
    }
    const cursor = S.add.rectangle(0, 0, 54, 44).setOrigin(0).setStrokeStyle(2, 0xffd75e);
    root.add(cursor);
    let season = 0, misses = 0, cur = 0, hop = 0, every = 520;
    const show = () => info.setText(`Harvest ${Math.min(4, season + 1)}/4     Misses ${misses}/5`);
    const grow = () => {
      beds.forEach(b => { b.ripe = false; b.c.setTexture('c8_corn').setAlpha(1); });
      const pickRipe = beds.slice().sort(() => Math.random() - 0.5).slice(0, 3);
      pickRipe.forEach(b => { b.ripe = true; b.c.setTexture('c8_corn_ripe'); });
    };
    const pick = b => {
      if (b.ripe) {
        b.ripe = false; b.c.setAlpha(0.35); sfx.play('pickup');
        if (!beds.some(x => x.ripe)) {
          season++;
          if (season >= 4) { msg.setText('Four harvests in one year. The garden fed the city!'); sfx.play('phase'); finish(true); return; }
          sfx.play('ok'); every = Math.max(300, every - 60); grow();
        }
      } else {
        misses++; sfx.play('bad'); S.cameras.main.shake(120, 0.003);
        if (misses >= 5) { msg.setText('Too much green corn picked. Try again.'); finish(false); }
      }
      show();
    };
    grow(); show();
    msg.setText('SPACE (or tap) when the gold frame is on ripe corn');
    g.tick = dt => {
      if (g.over) return;
      hop += dt;
      if (hop >= every) { hop = 0; cur = (cur + 1) % 8; }
      cursor.setPosition(beds[cur].r.x - 2, beds[cur].r.y - 2);
    };
    g.press = () => pick(beds[cur]);
  } else {
    // The quipu: four cords hang from a main cord, for thousands, hundreds,
    // tens and ones. Tie the right number of knots on each, then tie it off.
    const targets = [['Households in this valley', rand(1100, 4999)], ['Bales of cloth in the storehouse', rand(1200, 6999)], ['Workers owed for the mita', rand(2100, 8999)]].map(([a, n]) => [a, Math.round(n)]);
    const names = ['1000s', '100s', '10s', '1s'], colours = [0xd6432e, 0xe8b84a, 0xf1ece0, 0x3f7ab8];
    let round = 0, wrong = 0, knots = [0, 0, 0, 0];
    const top = 70;
    msg.setY(H - 62).setFontSize(12);   // below the knot buttons, not under them
    root.add(S.add.rectangle(112, top + 2, W - 220, 4, 0x000000, 0.4).setOrigin(0));
    root.add(S.add.rectangle(110, top, W - 220, 4, 0xc9a870).setOrigin(0));
    root.add(S.add.rectangle(110, top, W - 220, 1, 0xf4e2b0).setOrigin(0));
    const cordGfx = S.add.graphics();
    root.add(cordGfx);
    const xs = [150, 210, 270, 330].map(v => v * (W / 480));
    names.forEach((n, i) => {
      root.add(txt(S, xs[i], top + 105, n, { size: 12, ox: 0.5, color: '#f3ecdc' }).setStroke('#120a18', 4));
      root.add(button(S, xs[i] - 26, top + 119, 24, 16, '+', () => { if (!g.over && knots[i] < 9) { knots[i]++; sfx.play('select'); draw(); } }));
      root.add(button(S, xs[i] + 2, top + 119, 24, 16, '-', () => { if (!g.over && knots[i] > 0) { knots[i]--; sfx.play('select'); draw(); } }));
    });
    root.add(button(S, W / 2 - 50, top + 156, 100, 17, 'Tie it off', () => { if (!g.over) check(); }));
    const draw = () => {
      cordGfx.clear();
      names.forEach((n, i) => {
        // each cord with its shadow on the cloth and a lit edge; each knot a
        // fat bead of the cord's own colour, outlined, with a glint
        cordGfx.fillStyle(0x000000, 0.4).fillRect(xs[i] + 2, top + 6, 4, 100);
        cordGfx.fillStyle(colours[i], 1).fillRect(xs[i] - 2, top + 4, 5, 100);
        cordGfx.fillStyle(0xffffff, 0.4).fillRect(xs[i] - 2, top + 4, 1, 100);
        cordGfx.fillStyle(0x000000, 0.3).fillRect(xs[i] + 2, top + 4, 1, 100);
        for (let k = 0; k < knots[i]; k++) {
          const kx = xs[i] + 0.5, ky = top + 16 + k * 10;
          cordGfx.fillStyle(0x000000, 0.4).fillCircle(kx + 2, ky + 2, 5);
          cordGfx.fillStyle(0x120a18, 1).fillCircle(kx, ky, 5);
          cordGfx.fillStyle(colours[i], 1).fillCircle(kx, ky, 4);
          cordGfx.fillStyle(0xffffff, 0.7).fillCircle(kx - 1.5, ky - 1.5, 1.2);
        }
      });
      const [label, n] = targets[round] || targets[2];
      info.setText(`${label}: ${n.toLocaleString('en-US')}     Cord ${round + 1}/3`);
    };
    const check = () => {
      const n = targets[round][1];
      const want = [Math.floor(n / 1000) % 10, Math.floor(n / 100) % 10, Math.floor(n / 10) % 10, n % 10];
      if (want.every((v, i) => v === knots[i])) {
        round++; knots = [0, 0, 0, 0]; sfx.play('ok');
        if (round >= 3) { msg.setText('Three records knotted. The census is done!'); sfx.play('phase'); finish(true); return; }
        msg.setText('Right! Next record.');
      } else {
        wrong++; sfx.play('bad'); S.cameras.main.shake(120, 0.003);
        msg.setText(`Not quite. Count each cord again. (${wrong}/3)`);
        if (wrong >= 3) { msg.setText('The knots are a tangle. Try again later.'); finish(false); return; }
      }
      draw();
    };
    msg.setText('Use + and - to tie knots, then press Tie it off');
    g.press = null;
    g.tick = () => {};
    draw();
  }
}

// ---------------------------------------------------------------- the goal arrow

// Where each quest step happens: [area, what to point at]. "what" is a
// person's id (or a list, nearest wins), a special target starting with "@",
// or a function of the flags.
const PLOT_GIVERS = ['caner', 'weeder', 'mudder', 'nursery'];
const GOALS = {
  steward_met: ['tenoch', 'steward'],
  'mantles>=3': ['tenoch', (f, st) => st.canoe ? '@landing' : 'steward'],
  tribute_done: ['tenoch', (f, st) => st.canoe ? '@store' : 'steward'],
  steward_paid: ['tenoch', (f, st) => st.canoe ? '@dock' : 'steward'],
  metate_paid: ['tenoch', 'mother'],
  knights_done: ['tenoch', 'jaguar'],
  humble: ['tenoch', 'courtier'],
  speaker_met: ['tenoch', 'speaker'],
  garden_met: ['gardens', 'farmer'],
  plot4: ['gardens', f => {
    const left = PLOT_GIVERS.filter((who, i) => !f['plot' + (i + 1)] && !held(f).includes(LAYERS[i]));
    return left.length ? left : f.carrying ? '@plot' : 'farmer';
  }],
  garden_paid: ['gardens', 'farmer'],
  priest_met: ['tenoch', 'tlaloc'],
  marsh_met: ['marsh', 'mexica'],
  eagle_done: ['marsh', '@eagle'],
  marsh_paid: ['marsh', 'mexica'],
  tula_met: ['tula', 'priest'],
  columns_done: ['tula', '@column'],
  tula_done: ['tula', 'lookout'],
  cuzco_met: ['cuzco', null],
  quipu_done: ['cuzco', 'quipu'],
  relay_done: ['road', f => f.relay_on ? '@tambo' : 'keeper1'],
  inca_met: ['cuzco', 'inca'],
  'shards>=18': [null, '@shard'],
  never: ['tenoch', '@gate'],
};

const stepKey = s => [].concat(s.done)[0];
const goalOf = s => s && (GOALS[stepKey(s)] || s.door);   // a step inside a building brings its own door

function pickGoal(S) {
  const st = S.c8;
  const steps = [];
  for (const q of S.world.quests || []) {
    if (q.start && !S.ok(q.start)) continue;
    const step = q.steps.find(x => !S.ok(x.done));
    if (step) steps.push(step);
  }
  const pick = steps.find(x => (goalOf(x) || [])[0] === st.id) || steps[0];
  if (pick) { st.goal = goalOf(pick) || null; S.goalText = goalLine(S, pick); }
  else st.goal = S.state.shards >= S.need ? GOALS.never : GOALS['shards>=18'];
}

// The goal line for a step. The canoe steps say what to do next: ask for the
// canoe when you are on foot, and where to paddle when you are in it.
function goalLine(S, step) {
  const st = S.c8, f = flags(S), k = stepKey(step);
  if (st.id !== 'tenoch' || !st.c || !st.c.canoe) return step.text;
  if (k === 'mantles>=3') return st.canoe ? `Paddle to the glowing landings: mantles ${Math.min(3, f.mantles || 0)}/3` : step.text + ': ask the steward for the canoe';
  if (k === 'tribute_done') return st.canoe ? 'Paddle to the blue glow by the palace storehouse' : step.text + ': ask the steward for the canoe';
  if (k === 'steward_paid' && st.canoe) return 'Paddle back to the dock, then report to the steward';
  if (step.door && st.canoe) return 'Paddle back to the dock, then walk to the storehouse';
  return step.text;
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

export function goalTarget(S) {
  const st = S.c8, g = st.goal;
  if (!g) return null;
  const f = flags(S);
  const [area] = g;
  let what = g[1];
  if (typeof what === 'function') what = what(f, st);
  if (st.canoe && String(what).startsWith('door:')) what = '@dock';   // land first, then walk there
  if (area && area !== st.id) {
    const ch = nextExit(S, st.id, area), spots = ch && S.exits[ch];
    if (!spots || !spots.length) return null;
    const e = spots[Math.floor(spots.length / 2)];
    return { x: e.x, y: e.y, h: 6 };
  }
  if (!what) return null;
  const me = { x: S.px, y: S.py };
  const near = list => list.sort((a, b) => dist(a, me) - dist(b, me))[0] || null;
  const c = st.c;
  if (what === '@landing') return near(c.canoe.landings.filter((l, i) => !f['land' + (i + 1)]).map(l => ({ ...at(l.at), h: 10 })));
  if (what === '@store') return { ...at(c.canoe.store), h: 10 };
  if (what === '@dock') return { ...at(c.canoe.board), h: 10 };
  if (what === '@plot') return { ...at(c.plot.at), h: 6 };
  if (what === '@eagle') return st.eagle ? { x: st.eagle.x, y: st.eagle.y, h: 20 } : null;
  if (what === '@column') return near(st.columns.filter(o => !onSocket(S, o)).map(o => ({ x: tx(o.x), y: o.y * TILE + 16, h: 52 })));
  if (what === '@tambo') return st.relay ? { ...at(c.relay.tambos[st.relay.leg + 1]), h: 8 } : null;
  if (what === '@shard') return near((S.shards || []).filter(s => !S.state.taken[s.eid] && s.img.active !== false).map(s => ({ x: s.x, y: s.y, h: 14 })));
  if (String(what).startsWith('door:')) return doorTarget(S, what);
  if (what === '@gate') return S.gate ? { x: S.gate.x, y: S.gate.y, h: 40 } : null;
  const names = [].concat(what);
  return near(S.npcs.filter(n => names.includes(n.def.id) && n.img.visible && n.x > -900).map(n => ({ x: n.x, y: n.y, h: 34 })));
}

function goalArrow(S, time) {
  const st = S.c8, a = st.goalArrow;
  if (!a) return;
  const t = S.busy() ? null : goalTarget(S);
  if (!t || Math.hypot(t.x - S.px, t.y - S.py) < 22) { a.setVisible(false); return; }
  const Z = S.Z, m = 12, top = st.barText.visible ? 58 : 46, bot = H - 26;   // below the HUD chips and bar
  const px = (S.px - S.camX) * Z, py = (S.py - 12 - S.camY) * Z;
  const sx = (t.x - S.camX) * Z, sy = (t.y - t.h - 10 - S.camY) * Z;
  if (sx > m && sx < W - m && sy > top && sy < bot) {
    a.setPosition(Math.round(sx), Math.round(sy - 3 + 3 * Math.sin(time / 170))).setRotation(Math.PI / 2);
  } else {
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

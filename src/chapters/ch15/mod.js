// Chapter 15: The Gunpowder Empires. The chapter's own gameplay.
//
// The world data (data/chapters/ch15-gunpowder-empires.json, made by
// tools/build_ch15_gunpowder.py) puts a "c15" block on each area. This module
// reads it and adds what makes each place play differently:
//   panipat   Babur's camp, 1526: lash the cannon together with leather
//             strips, then fire on the Lodi war elephants as they charge
//   istanbul  the Ottoman bazaar: check the merchants with the market
//             inspector, then weigh their goods (honest weights or false)
//   isfahan   Shah Abbas's square: carry silk to the carpet workshop and knot
//             a carpet from memory
//   mughal    Shah Jahan's garden: run ices from the mountain cart to the
//             pavilion before they melt, then play pachis on the life-sized
//             board with the palace dancers as pieces
//
// launch.js imports this file (world.module) and calls boot. WorldScene calls
// create, enterArea, update and act (an "act" is {mod: "..."} in the data).

import { doorTarget } from '../../core/indoor.js';
import { skipButton } from '../../core/testmode.js';
import { paintArt } from './art.js';
import { WORLDS } from './worlds.js';
import { buildWorld, tickWorld, paintWorlds } from '../../core/worldkit.js';
import { TILE } from '../../core/tiles.js';
import { txt, burst, floatText, button } from '../../core/ui.js';
import { sfx } from '../../core/sfx.js';
import { rand } from '../../core/util.js';
import { W, H } from '../../config.js';
import { playLearn } from '../../minigames/learn.js';
import { LEARN } from '../../minigames/learn/ch15.js';

const ITEM_NAMES = { strips: 'leather strips', silk: 'a bale of silk', ice: 'a pot of ice' };
const GUNS = 4, SILK = 3, ICES = 3;

// One trip: a single pickup holds every load the job still needs.
function loadName(S, item) {
  const f = S.state.flags;
  if (item === 'strips') return `leather strips for ${Math.max(1, GUNS - (f.lashed || 0))} cannons`;
  const n = item === 'silk' ? SILK - (f.silk || 0) : ICES - (f.ice || 0);
  if (n <= 1) return ITEM_NAMES[item] || item;
  return `${n} ${item === 'silk' ? 'bales of silk' : 'pots of ice'}`;
}

const tx = x => x * TILE + 8;
const ty = y => y * TILE + 14;
const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const flags = S => S.state.flags;

export function boot(scene) { paintWorlds(scene, WORLDS); paintArt(scene); }   // worlds.js first: its pictures stand in for the older ones

// ---------------------------------------------------------------- set up

export function create(S) {
  paintArt(S);   // already painted at boot; this is a cheap safety net
  const st = S.c15 = { people: [], decor: [], stations: [] };

  // A small HUD line under the top bar: what you carry and how the job goes.
  st.hudBg = S.add.rectangle(2, 17, 10, 13, 0x000000, 0.55).setOrigin(0).setDepth(100).setVisible(false);
  st.hud = txt(S, 6, 16, '', { color: '#ffd75e' }).setDepth(101);

  // The goal arrow: bobs over the next person or place, or sits at the screen
  // edge pointing the way (to the right exit when the goal is in another area).
  st.goalArrow = S.add.image(0, 0, 'c15_goal').setDepth(102).setVisible(false);

  const orig = S.refresh.bind(S);
  S.refresh = () => { orig(); refresh(S); };
}

function setHud(S, str) {
  const st = S.c15;
  st.hud.setText(str || '');
  st.hudBg.setVisible(!!str).setSize(st.hud.width + 9, 13);
}

function visible(S, def) {
  if (def.showIf && !S.ok(def.showIf)) return false;
  if (def.hideIf && S.ok(def.hideIf)) return false;
  return true;
}

function hudText(S) {
  const st = S.c15, f = flags(S);
  if (f.carrying && f.carryItem === 'ice') return `Carrying ${loadName(S, 'ice')}: melts in ${Math.max(0, Math.ceil(st.iceLeft / 1000))}s   Ices served ${Math.min(ICES, f.ice || 0)}/${ICES}`;
  if (f.carrying) return 'Carrying ' + loadName(S, f.carryItem);
  if (f.babur_met && !f.lash_done) return `Cannon lashed: ${f.lashed || 0}/${GUNS}`;
  if (f.insp_met && !f.scales_played) return `Merchants checked: ${Math.min(4, f.rounds || 0)}/4`;
  if (f.abbas_met && !f.silk_done) return `Silk at the loom: ${f.silk || 0}/${SILK}`;
  if (f.ice_start && !f.ice_done) return `Ices served: ${Math.min(ICES, f.ice || 0)}/${ICES}`;
  return '';
}

function refresh(S) {
  const st = S.c15;
  if (!st || !st.c) return;
  for (const n of st.people) {
    const on = visible(S, n.def);
    if (!on) { n.x = n.y = -999; n.mark.setVisible(false); }
    else if (n.x === -999) { n.x = n.home.x; n.y = n.home.y; }
    n.img.setVisible(on).setPosition(Math.round(n.x), Math.round(n.y));
    if (n.sh) n.sh.setVisible(on).setPosition(Math.round(n.x), Math.round(n.y) - 1);
  }
  const f = flags(S);
  setHud(S, hudText(S));
  if (st.carryImg) st.carryImg.setVisible(!!f.carrying);
  lashGuns(S);
  pickGoal(S);
}

// ---------------------------------------------------------------- areas

export function enterArea(S, id) {
  const st = S.c15;
  const area = S.area || S.world.areas[id];
  const c = area.c15;
  Object.assign(st, { id, c, people: [], decor: [], stations: [], carryImg: null, game: null, iceLeft: 0, scene: null });
  if (!c) { setHud(S, ''); return; }
  const f = flags(S);

  // A load does not travel between times and places.
  if (f.carrying && f.carryArea !== id) dropLoad(S);

  // Tents, guns, buildings and props, each with its own shading and shadow.
  for (const [key, x, y, opt] of c.decor || []) {
    const img = S.add.image(tx(x) + ((opt && opt.dx) || 0), y * TILE + 16, key).setOrigin(0.5, 1);
    if (opt && opt.flat) img.zy = -5e7;   // laid on the ground: everyone walks over it
    S.layer.add(img);
    st.decor.push({ img, key, x, y, opt });
    if (key === 'c15_elephant') {
      img.setFlipX(x > 20);
      S.tweens.add({ targets: img, y: img.y - 1, duration: 900 + x * 23, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
    }
  }

  st.scene = WORLDS[id] ? buildWorld(S, WORLDS[id]) : null;   // the painted place, see worlds.js

  // People, made exactly like the ones WorldScene makes from the map.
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

  if (c.stations) st.stations = c.stations.map(s => ({ ...s, x: tx(s.at[0]), y: ty(s.at[1]) }));
  lashGuns(S);

  // what you carry floats over your head
  st.carryImg = S.add.image(S.px, S.py - 30, 'c15_' + (f.carryItem || 'strips')).setVisible(!!f.carrying);
  S.topLayer.add(st.carryImg);
}

// Show leather straps on every gun that has been lashed to the next.
function lashGuns(S) {
  const st = S.c15, f = flags(S);
  if (!st.stations || !st.decor) return;
  st.stations.forEach(s => {
    if (!s.id.startsWith('gun')) return;
    const d = st.decor.find(o => o.key.startsWith('c15_cannon') && o.x === s.at[0]);
    if (d) d.img.setTexture(f['lashed_' + s.id] ? 'c15_cannon_lashed' : 'c15_cannon');
  });
}

// ---------------------------------------------------------------- acts

export function act(S, str) {
  const st = S.c15, f = flags(S);
  const [what, arg] = str.split(':');
  if (what === 'carry') {
    f.carrying = 1; f.carryItem = arg; f.carryArea = st.id;
    if (arg === 'ice') st.iceLeft = ((st.c && st.c.iceTime) || 18) * 1000;
    if (st.carryImg) st.carryImg.setTexture('c15_' + arg).setVisible(true);
    sfx.play('pickup');
    floatText(S, S.sx(S.px), S.sy(S.py - 34), 'Picked up ' + loadName(S, arg), '#ffd75e');
    setHud(S, hudText(S));
    pickGoal(S);
  } else if (what === 'game') {
    S.time.delayedCall(120, () => minigame(S, arg));
  }
}

function dropLoad(S) {
  const f = flags(S);
  delete f.carrying; delete f.carryItem; delete f.carryArea;
  if (S.c15.carryImg) S.c15.carryImg.setVisible(false);
  S.speedMul = 1;
}

// ---------------------------------------------------------------- the frame

export function update(S, time, dt) {
  const st = S.c15;
  if (!st || !st.c) return;
  if (st.scene) tickWorld(S, st.scene, time);
  depthSort(S);
  if (st.game && S.overlay !== st.game.root) st.game = null;   // closed some other way
  if (st.game) { st.game.tick(dt); return; }
  if (st.doors !== S.doors) { st.doors = S.doors; S.refresh(); }   // an old save is brought up to date when the doors are placed

  const f = flags(S);
  if (st.carryImg && f.carrying) st.carryImg.setPosition(S.snap(S.px), S.snap(S.py - 30 + Math.sin(time / 200)));
  goalArrow(S, time);
  if (S.busy()) return;
  if (f.carrying && f.carryItem === 'ice') melt(S, dt);
  if (st.stations.length && f.carrying) stations(S);
}

// Draw things lower on the screen in front of things higher up, so you can
// walk behind a tent or a pavilion and in front of it.
function depthSort(S) {
  const L = S.layer;
  if (!L || !L.list) return;
  const key = o => o === S.ground ? -1e9 : o === S.shadows ? -1e8 : (o.zy ?? o.y);
  const list = L.list;
  for (let i = 1; i < list.length; i++) {    // insertion sort: the list is nearly sorted every frame
    const o = list[i], k = key(o);
    let j = i - 1;
    while (j >= 0 && key(list[j]) > k) { list[j + 1] = list[j]; j--; }
    list[j + 1] = o;
  }
}

// The ices were rushed from the cool mountains to the sweltering plains.
function melt(S, dt) {
  const st = S.c15;
  const before = Math.ceil(st.iceLeft / 1000);
  st.iceLeft -= dt;
  if (Math.ceil(st.iceLeft / 1000) !== before) setHud(S, hudText(S));
  if (st.iceLeft > 0) return;
  dropLoad(S);
  sfx.play('bad');
  setHud(S, hudText(S));
  pickGoal(S);
  S.dialog.say([{ name: 'Melted', text: 'The plains are too hot. Your ice has turned to water. Fetch more from the cart, and run!' }]);
}

function stations(S) {
  const st = S.c15, f = flags(S);
  for (const s of st.stations) {
    if (Math.hypot(s.x - S.px, s.y - S.py) > 24) continue;
    const item = f.carryItem;
    if (item === 'strips' && s.id.startsWith('gun')) {
      if (f['lashed_' + s.id]) continue;
      const done = (f.lashed || 0) + 1 >= GUNS;
      if (done) dropLoad(S);
      S.apply({ set: ['lashed_' + s.id].concat(done ? ['lash_done'] : []), add: { lashed: 1 } });
      sfx.play(done ? 'phase' : 'pickup');
      burst(S, S.sx(s.x), S.sy(s.y - 4), 0xc08a5a, 12, 26);
      floatText(S, S.sx(s.x), S.sy(s.y - 30), `Lashed to the next gun (${f.lashed}/${GUNS})`, '#ffd75e');
      if (done) S.time.delayedCall(500, () => S.dialog.say([{ name: 'Gunner', text: 'All four guns are tied together. The Lodi elephants will not break through our line. Tell Babur we are ready.' }]));
      return;
    }
    if (item === 'silk' && s.id === 'loom') {
      dropLoad(S);
      S.apply({ set: ['silk_done'], add: { silk: Math.max(1, SILK - (f.silk || 0)) } });
      sfx.play('phase');
      burst(S, S.sx(s.x), S.sy(s.y - 10), 0x3fb5a8, 12, 26);
      floatText(S, S.sx(s.x), S.sy(s.y - 30), `Silk for the carpet (${SILK}/${SILK})`, '#ffd75e');
      S.time.delayedCall(500, () => S.dialog.say([{ name: 'Master Weaver', text: 'Enough silk for a carpet fit for the shah. Come, I will show you how we tie the knots.' }]));
      return;
    }
    if (item === 'ice' && s.id === 'pavilion') {
      dropLoad(S);
      S.apply({ add: { ice: Math.max(1, ICES - (f.ice || 0)) } });
      sfx.play('phase');
      burst(S, S.sx(s.x), S.sy(s.y - 10), 0xe8f4ff, 14, 26);
      floatText(S, S.sx(s.x), S.sy(s.y - 30), `Scented ices for the court (${ICES}/${ICES})`, '#ffd75e');
      S.time.delayedCall(500, () => S.dialog.say([{ name: 'Steward', text: 'Three ices, still cold. Come and tell me, and I will tell the emperor.' }]));
      return;
    }
  }
}

// ---------------------------------------------------------------- minigames

function minigame(S, kind) {
  const st = S.c15;
  const owner = { panipat: 'babur', scales: 'inspector', loom: 'master', pachisi: 'host' }[kind];
  const title = { panipat: 'Panipat, 1526: the guns', scales: 'Honest weights', loom: 'Knot the shah\'s carpet', pachisi: 'Pachis on the palace board' }[kind];
  const root = S.panel(title);
  skipButton(S, root, () => finish(true));
  const g = { kind, root, t: 0, over: false, keys: [] };
  st.game = g;

  const on = (ev, fn) => { S.input.keyboard.on(ev, fn); g.keys.push([ev, fn]); };
  const finish = won => {
    if (g.over) return;
    g.over = true;
    for (const [ev, fn] of g.keys) S.input.keyboard.off(ev, fn);
    S.time.delayedCall(g.quick ? 120 : (won ? 1400 : 1500), () => {
      st.game = null;
      S.closeOverlay();
      if (won) {
        S.apply({ set: [kind + '_played'] });
        S.time.delayedCall(260, () => {
          const npc = S.npcs.find(n => n.def.id === owner && S.near(n, 70));
          if (npc && !S.busy()) S.talk(npc);
        });
      } else {
        S.dialog.say([{ name: 'Not this time', text: 'Talk to them again to have another go.' }]);
      }
    });
  };
  g.finish = finish;
  g.on = on;
  g.say = (x, y, str, col) => floatText(S, x, y, str, col).setDepth(450);
  // The learning version of this game (src/minigames/learn/ch15.js) replaces the old one.
  if (LEARN[kind]) { g.press = g.tick = g.key = () => {}; playLearn(S, root, LEARN[kind], won => { g.quick = true; finish(won); }); return; }
  root.add(button(S, W - 120, H - 46, 72, 18, 'Stop', () => { if (!g.over) finish(false); }));
  g.msg = txt(S, W / 2, H - 66, '', { ox: 0.5, color: '#f3ecdc', wrap: 380, align: 'center' });
  root.add(g.msg);
  if (kind === 'panipat') panipatGame(S, g);
  else if (kind === 'scales') scalesGame(S, g);
  else if (kind === 'loom') loomGame(S, g);
  else pachisGame(S, g);
}

// ---- 1. Panipat, 1526: the Lodi elephants charge.
//
// Four lanes, one gun at the end of each. Elephants come down the lanes. When
// one walks into the gold band, fire that lane's gun (keys 1 to 4, or tap the
// lane) and the elephant panics and flees back the way it came. Fire too soon
// and the gun must be reloaded. Three elephants reaching the guns and the line
// breaks. Turn back ten to win.
function panipatGame(S, g) {
  const { root } = g;
  const X0 = 60, X1 = 420, Y0 = 62, LANE = 30, GUNX = 82, BAND = [118, 158];
  const field = S.add.graphics();
  field.fillStyle(0x8a7a4a, 1).fillRect(X0, Y0, X1 - X0, LANE * 4);
  for (let i = 0; i < 4; i++) field.fillStyle(i % 2 ? 0x958452 : 0x84744a, 1).fillRect(X0, Y0 + i * LANE, X1 - X0, LANE);
  field.fillStyle(0xe8b84a, 0.25).fillRect(BAND[0], Y0, BAND[1] - BAND[0], LANE * 4);
  field.lineStyle(1, 0xe8b84a, 0.9).strokeRect(BAND[0], Y0, BAND[1] - BAND[0], LANE * 4);
  field.lineStyle(1, 0xe8b84a, 1).strokeRect(X0, Y0, X1 - X0, LANE * 4);
  root.add(field);
  root.add(txt(S, (BAND[0] + BAND[1]) / 2, Y0 - 10, 'in range', { ox: 0.5, size: 8, color: '#ffd75e' }));
  const guns = [];
  for (let i = 0; i < 4; i++) {
    const y = Y0 + i * LANE + LANE - 4;
    const img = S.add.image(GUNX, y, 'c15_cannon_lashed').setOrigin(0.5, 1).setScale(0.75);
    const key = txt(S, X0 - 10, y - 12, String(i + 1), { ox: 0.5, color: '#ffd75e', title: true });
    const zone = S.add.rectangle(X0, Y0 + i * LANE, X1 - X0, LANE, 0xffffff, 0.001).setOrigin(0).setInteractive({ useHandCursor: true });
    zone.on('pointerdown', () => fire(i));
    root.add([zone, img, key]);
    guns.push({ img, y, reload: 0 });
  }
  const info = txt(S, W / 2, Y0 + LANE * 4 + 8, '', { ox: 0.5, color: '#f3ecdc' });
  root.add(info);

  const NEED = 10;
  const ele = [];
  let turned = 0, broke = 0, spawn = 900, made = 0;
  const show = () => info.setText(`Elephants turned back ${turned}/${NEED}    Line ${'*'.repeat(3 - broke)}${'.'.repeat(broke)}`);
  const smokeAt = (x, y) => {
    for (let k = 0; k < 6; k++) {
      const p = S.add.circle(x + rand(-4, 4), y + rand(-4, 4), rand(3, 6), 0xd8d0e0, 0.8);
      root.add(p);
      S.tweens.add({ targets: p, x: p.x + rand(4, 20), y: p.y - rand(4, 14), alpha: 0, scale: 2, duration: 700, onComplete: () => p.destroy() });
    }
  };
  function fire(i) {
    if (g.over) return;
    const gun = guns[i];
    if (gun.reload > 0) { g.say(GUNX, gun.y - 30, 'Reloading!', '#ff8a8a'); return; }
    gun.reload = 1400;
    gun.img.setAlpha(0.55);
    sfx.play('boom');
    smokeAt(GUNX + 20, gun.y - 10);
    S.tweens.add({ targets: gun.img, x: GUNX - 4, duration: 60, yoyo: true });
    const target = ele.filter(e => e.lane === i && !e.flee).sort((a, b) => a.x - b.x)[0];
    if (target && target.x >= BAND[0] && target.x <= BAND[1] + 10) {
      target.flee = true;
      target.img.setFlipX(true);
      turned++;
      g.say(target.x, gun.y - 32, 'It panics!', '#7ad65a');
      show();
      if (turned >= NEED) { g.msg.setText('The elephants flee, trampling the Lodi soldiers behind them. The day is Babur\'s!'); sfx.play('phase'); finish(true); }
    } else {
      g.say(GUNX + 40, gun.y - 30, target ? 'Too far!' : 'Nothing there', '#ff8a8a');
    }
  }
  const finish = won => { ele.forEach(e => { e.flee = true; }); g.finish(won); };
  g.tick = dt => {
    if (g.over) { ele.forEach(e => { e.x += dt * 0.12; e.img.setX(e.x); }); return; }
    for (const gun of guns) if (gun.reload > 0) { gun.reload -= dt; if (gun.reload <= 0) gun.img.setAlpha(1); }
    spawn -= dt;
    if (spawn <= 0 && ele.filter(e => !e.flee).length < 3) {
      made++;
      const lane = Math.floor(rand(0, 4));
      const img = S.add.image(X1 - 10, Y0 + lane * LANE + LANE - 2, 'c15_elephant').setOrigin(0.5, 1).setScale(0.5);
      root.add(img);
      ele.push({ lane, img, x: X1 - 10, sp: 0.028 + Math.min(0.03, made * 0.0022) + rand(0, 0.01), flee: false });
      spawn = Math.max(900, 2300 - made * 90) + rand(0, 500);
    }
    for (const e of ele) {
      if (e.flee) { e.x += dt * 0.09; if (e.x > X1 + 30) e.dead = true; }
      else {
        e.x -= dt * e.sp;
        if (e.x <= GUNX + 16) {
          e.dead = true; broke++;
          sfx.play('hit'); S.cameras.main.shake(140, 0.004);
          g.say(GUNX + 20, guns[e.lane].y - 30, 'They break through!', '#ff8a8a');
          show();
          if (broke >= 3) { g.msg.setText('The elephants break the line of guns.'); g.finish(false); }
        }
      }
      e.img.setPosition(Math.round(e.x), e.img.y + (e.flee ? 0 : Math.sin(e.x / 6) * 0.15));
      if (e.dead) e.img.destroy();
    }
    for (let i = ele.length - 1; i >= 0; i--) if (ele[i].dead) ele.splice(i, 1);
  };
  g.peek = () => ({ ele: ele.map(e => ({ lane: e.lane, x: e.x, flee: e.flee })), guns: guns.map(x => x.reload), turned, broke, band: BAND });
  g.fire = fire;
  for (let i = 0; i < 4; i++) g.on('keydown-' + ['ONE', 'TWO', 'THREE', 'FOUR'][i], () => fire(i));
  g.msg.setText('The Lodis outnumber Babur ten to one. Fire a lane\'s gun (1 to 4, or tap the lane) when its elephant is in range.');
  show();
}

// ---- 2. Honest weights in the Ottoman bazaar.
//
// Government inspectors made sure standard weights and measures were used.
// Each merchant names how much he is selling. The inspector's own weights go
// on the other pan. If the pans balance, the merchant is honest (LEFT). If
// they tip, his measure is false (RIGHT). Judge 8 of 10 rightly to win.
const GOODS = [
  ['spice', 'measures of spice from the East Indies'], ['ivory', 'pieces of ivory from Africa'],
  ['coffee', 'measures of coffee'], ['tobacco', 'bundles of tobacco from America'], ['carpets', 'carpets from Persia'],
];

function scalesGame(S, g) {
  const { root } = g;
  const cx = W / 2, beamY = 104;
  const gfx = S.add.graphics(); root.add(gfx);
  const claim = txt(S, cx, 58, '', { ox: 0.5, color: '#ffd75e', wrap: 360, align: 'center' }); root.add(claim);
  const leftT = txt(S, cx - 70, 158, '', { ox: 0.5, size: 8, color: '#f3ecdc' }); root.add(leftT);
  const rightT = txt(S, cx + 70, 158, '', { ox: 0.5, size: 8, color: '#f3ecdc' }); root.add(rightT);
  const info = txt(S, cx, 178, '', { ox: 0.5, color: '#f3ecdc' }); root.add(info);
  root.add(button(S, 70, H - 46, 110, 18, 'Honest (LEFT)', () => judge(true)));
  root.add(button(S, 196, H - 46, 110, 18, 'False (RIGHT)', () => judge(false)));

  let n = 0, right = 0, wrong = 0, cur = null, tilt = 0, want = 0, open = false;
  const ROUNDS = 10, NEED = 8;
  const show = () => info.setText(`Merchant ${Math.min(n + 1, ROUNDS)}/${ROUNDS}    Judged rightly ${right}    Wrong ${wrong}/3`);
  const draw = () => {
    gfx.clear();
    gfx.fillStyle(0xe8b84a, 1).fillRect(cx - 2, beamY, 4, 56);
    gfx.fillStyle(0x6b4a2a, 1).fillRect(cx - 24, beamY + 56, 48, 6);
    const a = tilt * 0.16, dx = Math.cos(a) * 70, dy = Math.sin(a) * 70;
    gfx.lineStyle(3, 0xe8b84a, 1).lineBetween(cx - dx, beamY - dy, cx + dx, beamY + dy);
    for (const [px, py, col] of [[cx - dx, beamY - dy, 0xc9a870], [cx + dx, beamY + dy, 0x5a5a6a]]) {
      gfx.lineStyle(1, 0xe8b84a, 1).lineBetween(px, py, px - 14, py + 24).lineBetween(px, py, px + 14, py + 24);
      gfx.fillStyle(0xe8b84a, 1).fillEllipse(px, py + 26, 34, 6);
      gfx.fillStyle(col, 1).fillEllipse(px, py + 21, 20, 8);
    }
  };
  const next = () => {
    if (n >= ROUNDS) return;
    const [, unit] = GOODS[Math.floor(rand(0, GOODS.length))];
    const amount = 2 + Math.floor(rand(0, 6));
    const honest = Math.random() < 0.5;
    const real = honest ? amount : amount + (Math.random() < 0.5 ? -1 : 1) * (1 + Math.floor(rand(0, 2)));
    cur = { amount, real: Math.max(1, real), honest: Math.max(1, real) === amount };
    claim.setText(`"${amount} ${unit}, weighed out fair and true!"`);
    leftT.setText('His goods');
    rightT.setText(`Your weights: ${amount}`);
    want = Math.max(-1, Math.min(1, (amount - cur.real) / 2));
    tilt = 0; open = false;
    S.time.delayedCall(500, () => { open = true; });
  };
  function judge(saysHonest) {
    if (g.over || !open || !cur) return;
    open = false;
    if (saysHonest === cur.honest) { right++; sfx.play('ok'); g.say(cx, 130, cur.honest ? 'Honest. A fair trader.' : 'Caught! A false measure.', '#7ad65a'); }
    else { wrong++; sfx.play('bad'); g.say(cx, 130, cur.honest ? 'It was fair!' : 'He cheated you!', '#ff8a8a'); }
    n++;
    show();
    if (wrong >= 3) { g.msg.setText('Too many mistakes. The merchants laugh at the inspector.'); g.finish(false); return; }
    if (n >= ROUNDS) {
      if (right >= NEED) { g.msg.setText('Every weight checked. The bazaar trades fairly today.'); sfx.play('phase'); g.finish(true); }
      else { g.msg.setText(`Only ${right} judged rightly. You need ${NEED}.`); g.finish(false); }
      return;
    }
    S.time.delayedCall(700, next);
  }
  g.tick = dt => { tilt += (want - tilt) * Math.min(1, dt / 220); draw(); };
  g.peek = () => ({ cur, open, right, wrong, n });
  g.judge = judge;
  g.on('keydown-LEFT', () => judge(true));
  g.on('keydown-RIGHT', () => judge(false));
  g.msg.setText('Watch the pans. If they balance, the weight is honest.');
  show();
  draw();
  next();
}

// ---- 3. Knot the shah's carpet.
//
// Abbas set up workshops to make silk textiles and splendid Persian carpets.
// The master shows a row of colored knots. Remember it, then tie the same
// colors in order (keys 1 to 4, or tap a color). Four rows, two slips allowed.
const SILKS = [['red', 0xc8262c], ['gold', 0xe8b84a], ['blue', 0x2f5fa8], ['green', 0x2f8a5a]];

function loomGame(S, g) {
  const { root } = g;
  const cx = W / 2;
  const frame = S.add.graphics();
  frame.fillStyle(0x7a5232, 1).fillRect(cx - 104, 56, 208, 6).fillRect(cx - 104, 150, 208, 6).fillRect(cx - 106, 56, 4, 100).fillRect(cx + 102, 56, 4, 100);
  frame.fillStyle(0xe8dcc0, 0.5);
  for (let x = cx - 98; x < cx + 100; x += 6) frame.fillRect(x, 62, 1, 88);
  root.add(frame);
  const woven = S.add.graphics(); root.add(woven);
  const shownG = S.add.graphics(); root.add(shownG);
  const info = txt(S, cx, 166, '', { ox: 0.5, color: '#f3ecdc' }); root.add(info);
  SILKS.forEach(([name, col], i) => {
    const x = 92 + i * 76;
    const b = button(S, x, H - 72, 64, 18, `${i + 1} ${name}`, () => tie(i), { fill: col, color: '#ffffff' });
    root.add(b);
  });

  const LENS = [3, 4, 5, 5];
  let row = 0, want = [], got = [], slips = 0, open = false, rows = [];
  const show = () => info.setText(`Row ${Math.min(row + 1, LENS.length)}/${LENS.length}    Slips ${slips}/2`);
  const knotRow = (gfx, seq, y, size) => {
    const w = seq.length * (size + 4) - 4, x0 = cx - w / 2;
    seq.forEach((c, i) => {
      gfx.fillStyle(SILKS[c][1], 1).fillRect(x0 + i * (size + 4), y, size, size);
      gfx.fillStyle(0xffffff, 0.25).fillRect(x0 + i * (size + 4), y, size, 2);
      gfx.fillStyle(0x000000, 0.25).fillRect(x0 + i * (size + 4), y + size - 2, size, 2);
    });
  };
  const drawWoven = () => {
    woven.clear();
    // finished rows build up from the bottom of the loom like a carpet
    rows.forEach((seq, r) => {
      const y = 140 - r * 12;
      woven.fillStyle(0x8f1a22, 1).fillRect(cx - 98, y, 196, 10);
      knotRow(woven, seq, y + 1, 8);
    });
    if (open) knotRow(woven, got, 140 - rows.length * 12 + 1, 8);
  };
  const deal = () => {
    want = Array.from({ length: LENS[row] }, () => Math.floor(rand(0, 4)));
    got = []; open = false;
    shownG.clear();
    knotRow(shownG, want, 74, 16);
    g.msg.setText('Remember this row of knots...');
    drawWoven();
    S.time.delayedCall(1300 + LENS[row] * 350, () => {
      if (g.over) return;
      shownG.clear();
      open = true;
      g.msg.setText('Now tie the same colors in order: keys 1 to 4, or tap a color.');
      drawWoven();
    });
  };
  function tie(c) {
    if (g.over || !open) return;
    if (c === want[got.length]) {
      got.push(c); sfx.play('select'); drawWoven();
      if (got.length === want.length) {
        open = false; rows.push(want); row++; sfx.play('ok');
        g.say(cx, 100, 'A fine row!', '#7ad65a');
        drawWoven(); show();
        if (row >= LENS.length) { g.msg.setText('The carpet is finished. It is fit for the shah.'); sfx.play('phase'); g.finish(true); }
        else S.time.delayedCall(800, deal);
      }
    } else {
      slips++; sfx.play('bad'); open = false;
      g.say(cx, 100, 'Wrong knot! Redo row', '#ff8a8a');
      show();
      if (slips > 2) { g.msg.setText('Too many wrong knots. The master sighs.'); g.finish(false); }
      else S.time.delayedCall(900, () => { if (!g.over) { got = []; open = false; deal(); } });
    }
  }
  g.tick = () => {};
  g.peek = () => ({ want, got, open, row, slips });
  g.tie = tie;
  ['ONE', 'TWO', 'THREE', 'FOUR'].forEach((k, i) => g.on('keydown-' + k, () => tie(i)));
  show();
  deal();
}

// ---- 4. Pachis on the life-sized board, with palace dancers as the pieces.
//
// A simple race: throw, and the number says how far a dancer moves. You have two dancers (gold), the court has two (blue).
// Land on a rival and they go back to the start. First to bring both dancers
// home wins. Press SPACE (or tap Throw) to throw, then 1 or 2 to pick a dancer.
const TRACK = 20;

function pachisGame(S, g) {
  const { root } = g;
  const cx = W / 2;
  // the track: a ring of squares
  const sq = [];
  for (let i = 0; i < TRACK; i++) {
    const t = i / TRACK, a = -Math.PI / 2 + t * Math.PI * 2;
    sq.push({ x: Math.round(cx + Math.cos(a) * 120), y: Math.round(112 + Math.sin(a) * 50) });
  }
  const board = S.add.graphics();
  sq.forEach((p, i) => {
    board.fillStyle(i === 0 ? 0xe8b84a : i % 5 === 0 ? 0x2f5fa8 : (i % 2 ? 0xd8b060 : 0xb8312a), 1).fillRect(p.x - 8, p.y - 6, 16, 12);
    board.fillStyle(0x000000, 0.3).fillRect(p.x - 8, p.y + 5, 16, 1);
  });
  board.fillStyle(0x8f1a22, 1).fillRect(cx - 22, 100, 44, 24);
  board.lineStyle(1, 0xe8b84a, 1).strokeRect(cx - 22, 100, 44, 24);
  root.add(board);
  root.add(txt(S, cx, 112, 'home', { ox: 0.5, oy: 0.5, size: 8, color: '#ffd75e' }));
  const safe = i => i === 0 || i % 5 === 0;   // the blue squares: nobody can be sent back from them

  const mk = (sprite, tint, n) => {
    const img = S.add.image(0, 0, sprite).setOrigin(0.5, 1).setScale(0.6);
    const tag = txt(S, 0, 0, n, { ox: 0.5, size: 8, color: tint });
    root.add([img, tag]);
    return { img, tag, pos: -1, home: false };
  };
  const mine = [mk('c15_dancer1', '#ffd75e', '1'), mk('c15_dancer1', '#ffd75e', '2')];
  const theirs = [mk('c15_dancer2', '#8ab8ff', ''), mk('c15_dancer2', '#8ab8ff', '')];
  const startSpot = (side, i) => ({ x: side ? cx + 150 + i * 14 : cx - 164 + i * 14, y: 160 });
  const place = () => {
    [[mine, 0], [theirs, 1]].forEach(([team, side]) => team.forEach((d, i) => {
      let p;
      if (d.home) p = { x: cx - 10 + i * 10 + side * 20, y: 122 };
      else if (d.pos < 0) p = startSpot(side, i);
      else p = { x: sq[(d.pos + (side ? TRACK / 2 : 0)) % TRACK].x + (side ? 4 : -4), y: sq[(d.pos + (side ? TRACK / 2 : 0)) % TRACK].y + 4 };
      d.img.setPosition(p.x, p.y);
      d.tag.setPosition(p.x, p.y - 30);
    }));
  };
  const square = (d, side) => (d.pos + (side ? TRACK / 2 : 0)) % TRACK;

  const roll = txt(S, cx, 176, '', { ox: 0.5, color: '#ffd75e' }); root.add(roll);
  root.add(button(S, 70, H - 46, 110, 18, 'Throw (SPACE)', () => doThrow()));
  let turn = 'me', thrown = 0, busy = false;
  const throwIt = () => 1 + Math.floor(rand(0, 6));
  const canMove = (d, n) => !d.home && d.pos + n <= TRACK;
  const move = (d, side, n, rivals) => {
    d.pos += n;
    if (d.pos >= TRACK) { d.home = true; sfx.play('ok'); }
    else {
      const at = square(d, side);
      if (!safe(at)) for (const r of rivals) if (!r.home && r.pos >= 0 && square(r, 1 - side) === at) {
        r.pos = -1; sfx.play('hit');
        g.say(sq[at].x, sq[at].y - 30, side ? 'Sent back!' : 'Captured!', side ? '#ff8a8a' : '#7ad65a');
      }
    }
    place();
  };
  const won = team => team.every(d => d.home);
  const end = () => {
    if (won(mine)) { g.msg.setText('Both your dancers are home. The court applauds!'); sfx.play('phase'); g.finish(true); return true; }
    if (won(theirs)) { g.msg.setText('The court\'s dancers are home first.'); g.finish(false); return true; }
    return false;
  };
  function courtTurn() {
    if (g.over) return;
    const n = throwIt();
    roll.setText(`The court throws ${n}`);
    const opts = theirs.filter(d => canMove(d, n));
    if (opts.length) {
      // the court likes a capture, else moves the dancer furthest behind
      const hits = opts.find(d => { const to = (d.pos + n + TRACK / 2) % TRACK; return d.pos + n < TRACK && !safe(to) && mine.some(m => !m.home && m.pos >= 0 && square(m, 0) === to); });
      move(hits || opts.sort((a, b) => a.pos - b.pos)[0], 1, n, mine);
    }
    if (end()) return;
    S.time.delayedCall(700, () => { turn = 'me'; busy = false; g.msg.setText('Your turn: throw.'); });
  }
  function doThrow() {
    if (g.over || turn !== 'me' || busy || thrown) return;
    thrown = throwIt();
    sfx.play('select');
    roll.setText(`You throw ${thrown}`);
    const opts = mine.filter(d => canMove(d, thrown));
    if (!opts.length) { g.msg.setText('Neither dancer can move.'); pass(); return; }
    if (opts.length === 1) { pick(mine.indexOf(opts[0])); return; }
    g.msg.setText('Move dancer 1 or 2? Press 1 or 2, or tap a dancer.');
  }
  function pick(i) {
    if (g.over || turn !== 'me' || !thrown) return;
    const d = mine[i];
    if (!d || !canMove(d, thrown)) { g.say(d.img.x, d.img.y - 34, 'Cannot move', '#ff8a8a'); return; }
    move(d, 0, thrown, theirs);
    if (end()) return;
    pass();
  }
  function pass() {
    thrown = 0; turn = 'court'; busy = true;
    S.time.delayedCall(800, courtTurn);
  }
  mine.forEach((d, i) => d.img.setInteractive({ useHandCursor: true }).on('pointerdown', () => pick(i)));
  g.tick = () => {};
  g.peek = () => ({ turn, thrown, mine: mine.map(d => ({ pos: d.pos, home: d.home })), theirs: theirs.map(d => ({ pos: d.pos, home: d.home })) });
  g.doThrow = doThrow; g.pick = pick;
  g.on('keydown-SPACE', doThrow);
  g.on('keydown-ONE', () => pick(0));
  g.on('keydown-TWO', () => pick(1));
  g.msg.setText('Throw (SPACE). Bring both your gold dancers all the way round and home.');
  place();
}

// ---------------------------------------------------------------- the goal arrow

// Where each quest step happens: [area, what to point at]. "what" is a
// person's id (or a list, nearest wins), a special target, or a function of
// the flags for steps that move around.
const MERCHANTS = ['spice', 'ivory', 'fur', 'carpet'];
const GOALS = {
  babur_met: ['panipat', 'babur'],
  lash_done: ['panipat', f => f.carrying ? 'station' : 'leather'],
  panipat_played: ['panipat', 'babur'],
  panipat_won: ['panipat', 'babur'],
  insp_met: ['istanbul', 'inspector'],
  'rounds>=4': ['istanbul', f => { const left = MERCHANTS.filter(k => !f['seen_' + k]); return left.length ? left : 'inspector'; }],
  scales_played: ['istanbul', 'inspector'],
  scales_won: ['istanbul', 'inspector'],
  abbas_met: ['isfahan', 'abbas'],
  silk_done: ['isfahan', f => f.carrying ? 'station' : 'weaver'],
  loom_won: ['isfahan', 'master'],
  abbas_gift: ['isfahan', 'abbas'],
  sj_met: ['mughal', 'shahjahan'],
  ice_done: ['mughal', f => !f.ice_start || (f.ice || 0) >= ICES ? 'steward' : f.carrying ? 'station' : 'iceman'],
  pachisi_won: ['mughal', f => f.sj_gift ? 'host' : (f.ice_done ? 'host' : 'shahjahan')],
  'shards>=15': [null, 'shard'],
  never: ['mughal', 'gate'],
};

const stepKey = s => [].concat(s.done)[0];
const goalOf = s => s && (GOALS[stepKey(s)] || s.door);

// The goal line and arrow follow the first unfinished step that happens in
// the area you are in, else the first unfinished step anywhere.
function pickGoal(S) {
  const st = S.c15;
  const steps = [];
  for (const q of S.world.quests || []) {
    if (q.start && !S.ok(q.start)) continue;
    const step = q.steps.find(x => !S.ok(x.done));
    if (step) steps.push(step);
  }
  const here = steps.find(x => (goalOf(x) || [])[0] === st.id);
  // shards are everywhere: chase them only when nothing else is left
  const pick = here || steps.find(x => stepKey(x) !== 'shards>=15' && stepKey(x) !== 'never') || steps[0];
  if (pick) { st.goal = goalOf(pick) || null; S.goalText = pick.text; }
  else st.goal = S.state.shards >= S.need ? GOALS.never : GOALS['shards>=15'];
  if (st.goal === GOALS['shards>=15'] && S.state.shards >= S.need) st.goal = GOALS.never;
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
  const st = S.c15, g = st.goal;
  if (!g) return null;
  const f = flags(S);
  const [area] = g;
  let what = g[1];
  if (typeof what === 'function') what = what(f);
  const me = { x: S.px, y: S.py };
  const near = list => list.sort((a, b) => dist(a, me) - dist(b, me))[0] || null;
  if (what === 'shard') {
    const here = near((S.shards || []).filter(s => !S.state.taken[s.eid] && s.img.active !== false).map(s => ({ x: s.x, y: s.y, h: 14 })));
    if (here) return here;
    // none left here: point to the nearest area that still has one
    const left = Object.entries(S.world.areas).filter(([id, a]) => id !== st.id && a.map.some((row, y) => [...row].some((c, x) => c === '*' && !S.state.taken[`${id}:${x},${y}`])));
    if (!left.length) return null;
    const ch = nextExit(S, st.id, left[0][0]), spots = ch && S.exits[ch];
    return spots && spots.length ? { x: spots[Math.floor(spots.length / 2)].x, y: spots[Math.floor(spots.length / 2)].y, h: 6 } : null;
  }
  if (area && area !== st.id) {
    const ch = nextExit(S, st.id, area), spots = ch && S.exits[ch];
    if (!spots || !spots.length) return null;
    const e = spots[Math.floor(spots.length / 2)];
    return { x: e.x, y: e.y, h: 6 };
  }
  if (what === 'station') {
    const open = st.stations.filter(s => !(s.id.startsWith('gun') && f['lashed_' + s.id]));
    return near(open.map(s => ({ x: s.x, y: s.y, h: 18 })));
  }
  if (String(what).startsWith('door:')) return doorTarget(S, what);
  if (what === 'gate') return S.gate ? { x: S.gate.x, y: S.gate.y, h: 40 } : null;
  const names = [].concat(what);
  return near(S.npcs.filter(n => names.includes(n.def.id) && n.img.visible && n.x > -900).map(n => ({ x: n.x, y: n.y, h: 34 })));
}

function goalArrow(S, time) {
  const st = S.c15, a = st.goalArrow;
  if (!a) return;
  const t = S.busy() ? null : goalTarget(S);
  if (!t || Math.hypot(t.x - S.px, t.y - S.py) < 22) { a.setVisible(false); return; }
  const Z = S.Z, m = 12, top = 46, bot = H - 26;   // below the HUD chips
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

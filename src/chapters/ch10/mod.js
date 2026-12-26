// Chapter 10: The World Economy. The chapter's own gameplay.
//
// The world data (data/chapters/ch10-world-economy.json, made by
// tools/build_ch10_world.py) puts a "c10" block on each area. This module reads
// it and adds what makes each place play differently:
//   harbor      carry ship fittings to the jetty, hire a crew of bachelors,
//               then sail down the African coast (a wind-and-sails game)
//   hispaniola  corn fields, sheep grazing the pasture bare, and the
//               Columbian Exchange (sort the cargo east or west)
//   potosi      the silver town, and the road on to Macao
//   mine        dark tunnels: your torch burns down, relight it at the wall
//               torches, dig 5 loads of ore
//   macao       fill porcelain orders for silver
//
// launch.js imports this file (world.module) and calls boot. WorldScene calls
// create, enterArea, update and act (an "act" is {mod: "..."} in the data).

import { doorTarget } from '../../core/indoor.js';
import { skipButton } from '../../core/testmode.js';
import { paintArt, paintFloor, panelArt } from './art.js';
import { TILE } from '../../core/tiles.js';
import { WORLDS } from './worlds.js';
import { buildWorld, tickWorld, paintWorlds } from '../../core/worldkit.js';
import { lamp, softKey } from '../../core/light.js';
import { txt, burst, floatText, button } from '../../core/ui.js';
import { sfx } from '../../core/sfx.js';
import { rand, shuffle } from '../../core/util.js';
import { W, H } from '../../config.js';
import { playLearn } from '../../minigames/learn.js';
import { LEARN } from '../../minigames/learn/ch10.js';

const ITEM_NAMES = { hull: 'hull timbers', sails: 'a bundle of sails', compass: 'a compass and maps', guns: 'two guns' };
// One trip: every fitting can be in your arms at once.
// (f.carryItem alone covers a save made while carrying a single load.)
const held = f => Object.keys(ITEM_NAMES).filter(k => f['hold_' + k] || (f.carrying && f.carryItem === k));
const SHORT = { hull: 'timbers', sails: 'sails', compass: 'a compass', guns: 'guns' };
const listText = names => names.length < 2 ? names.join('') : names.slice(0, -1).join(', ') + ' and ' + names[names.length - 1];
function carryText(f) {
  const have = held(f);
  return 'Carrying ' + (have.length > 1 ? listText(have.map(k => SHORT[k])) : ITEM_NAMES[have[0]] || 'a load');
}
const makersLeft = f => MAKERS.filter(([it]) => !f['got_' + it] && !held(f).includes(it)).map(([, who]) => who);
const DROP_R = 28;   // how near the jetty mark a load is stowed
const PARTS = 4;
const TORCH_MS = 45000;

const tx = x => x * TILE + 8;
const ty = y => y * TILE + 14;
const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const flags = S => S.state.flags;

export function boot(scene) { paintWorlds(scene, WORLDS); paintArt(scene); }

// ---------------------------------------------------------------- set up

export function create(S) {
  paintArt(S);   // already painted at boot; this is a cheap safety net
  const st = S.c10 = { people: [], decor: [], sheep: [], sconces: [], glints: [] };

  // A small HUD line under the top bar: what you carry, your silver, your torch.
  st.hudBg = S.add.rectangle(2, 17, 10, 13, 0x000000, 0.55).setOrigin(0).setDepth(100).setVisible(false);
  st.hud = txt(S, 6, 16, '', { color: '#ffd75e' }).setDepth(101);

  // The goal arrow: bobs over the next person or place, or sits at the screen
  // edge pointing the way (to the right exit when the goal is in another area).
  st.goalArrow = S.add.image(0, 0, 'c10_goal').setDepth(102).setVisible(false);

  const orig = S.refresh.bind(S);
  S.refresh = () => { orig(); refresh(S); };
}

function setHud(S, str) {
  const st = S.c10;
  st.hud.setText(str || '');
  st.hudBg.setVisible(!!str).setSize(st.hud.width + 9, 13);
}

function visible(S, def) {
  if (def.showIf && !S.ok(def.showIf)) return false;
  if (def.hideIf && S.ok(def.hideIf)) return false;
  return true;
}

function torchBar(fuel) {
  const n = Math.max(0, Math.ceil(fuel * 8));
  return '|'.repeat(n) + '.'.repeat(8 - n);
}

function hudText(S) {
  const st = S.c10, f = flags(S);
  if (st.c && st.c.dark) return `Torch [${torchBar(st.fuel)}]   Ore ${Math.min(5, f.ore || 0)}/5`;
  if (f.carrying) return carryText(f) + (st.stations.length ? ': take it to the caravel' : '');
  if (f.silver && !f.silver_sold) return `Silver bars: ${f.silver}`;
  if (f.crew_start && !f.crew_done) return `Crew hired: ${Math.min(3, f.crew || 0)}/3`;
  if (f.henry_met && !f.outfit_done && st.id === 'harbor') return `Fittings aboard: ${f.parts || 0}/${PARTS}`;
  return '';
}

function refresh(S) {
  const st = S.c10;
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
  // the mark on the jetty shows while the caravel is being fitted out
  const marking = !!f.henry_met && !f.outfit_done;
  for (const m of st.marks) m.setVisible(marking);
  pickGoal(S);
}

// ---------------------------------------------------------------- areas

export function enterArea(S, id) {
  const st = S.c10;
  if (st.dark) { st.dark.destroy(); st.dark = null; }
  if (st.light) { st.light.destroy(true); st.light = null; }
  const area = S.area || S.world.areas[id];
  const c = area.c10;
  Object.assign(st, { id, c, people: [], decor: [], sheep: [], sconces: [], glints: [], stations: [], marks: [], dropMark: null, carryImg: null, game: null });
  st.scene = null;
  if (!c) { setHud(S, ''); return; }
  const f = flags(S), world = WORLDS[id], swap = (world && world.swap) || {};

  // A load does not travel between times and places.
  if (f.carrying && f.carryArea !== id) dropLoad(S);

  // Wear on the paving: shade under the buildings, damp by the water, cracks, puddles.
  if (!world && !c.dark && S.rows.some(r => r.includes('_'))) S.shadows.addAt(S.add.image(0, 0, paintFloor(S, 'c10_floorfx', S.rows)).setOrigin(0), 0);

  // Buildings, ships and props, each with its own shading and cast shadow.
  for (const [key0, x, y, opt] of c.decor || []) {
    const key = swap[key0 + '@' + x] || swap[key0] || key0;
    const img = S.add.image(tx(x) + ((opt && opt.dx) || 0), y * TILE + 16, key).setOrigin(0.5, 1);
    S.layer.add(img);
    st.decor.push({ img, key, opt });
    if (key === 'c10_lantern') {
      lamp(S, tx(x), y * TILE - 8, { drop: 20 });
    }
    if (key === 'c10_caravel' || key === 'c10_junk' || key === 'c10_dutchship') {
      S.tweens.add({ targets: img, y: img.y + 1, angle: key === 'c10_junk' ? -0.6 : 0.6, duration: 1600 + x * 20, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
    }
  }

  st.scene = world ? buildWorld(S, world) : null;   // the painted place, see worlds.js

  // Corn rows laid over the grass (the painted island grows its own).
  for (const [x, y, w, h] of world ? [] : c.corn || []) {
    for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) {
      if ((S.rows[j] || '')[i] !== '.') continue;
      S.shadows.addAt(S.add.image(i * TILE, j * TILE, 'c10_corn').setOrigin(0), 0);
    }
  }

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

  // Sheep in the pasture, cropping the grass to the roots.
  if (c.sheep) {
    const [x0, y0, x1, y1] = c.sheep.roam;
    for (let i = 0; i < c.sheep.n; i++) {
      const x = tx(x0 + (i * 2) % (x1 - x0 + 1)), y = ty(y0 + i % (y1 - y0 + 1));
      const img = S.add.image(x, y, 'c10_sheep').setOrigin(0.5, 1);
      S.layer.add(img);
      st.sheep.push({ img, x, y, box: [tx(x0) - 6, ty(y0) - 4, tx(x1) + 6, ty(y1)], to: null, wait: rand(0, 3000), t: 0, sh: S.shadow(x, y, 'shadow_s') });
    }
  }

  // A station takes every kind of load, once each. (One entry per load, so
  // anything that asks "which station takes this?" finds an answer.)
  if (c.stations) {
    st.stations = c.stations.flatMap(s => {
      const p = { ...s, x: tx(s.at[0]), y: ty(s.at[1]) };
      return s.item ? [p] : Object.keys(ITEM_NAMES).map(item => ({ ...p, item, once: true, key: 'got_' + item }));
    });
    // a painted ring on the planks and a signpost, so the spot is easy to find
    for (const s of c.stations) {
      const ring = S.add.image(tx(s.at[0]), ty(s.at[1]) - 3, 'c10_dropspot');
      S.shadows.add(ring);
      const sign = S.add.image(tx(s.at[0]) + 30, s.at[1] * TILE + 12, 'c10_dropsign').setOrigin(0.5, 1);
      S.layer.add(sign);
      st.marks.push(ring, sign);
      st.dropMark = ring;
    }
    const marking = !!f.henry_met && !f.outfit_done;
    for (const m of st.marks) m.setVisible(marking);
  }
  if (c.dark) makeDark(S);

  // what you carry floats over your head
  st.carryImg = S.add.image(S.px, S.py - 30, 'c10_' + (f.carryItem || 'hull')).setVisible(!!f.carrying);
  S.topLayer.add(st.carryImg);
}

// ---------------------------------------------------------------- acts

export function act(S, str) {
  const st = S.c10, f = flags(S);
  const [what, arg] = str.split(':');
  if (what === 'carry') {
    const items = held(f).concat(arg);   // keep what is already in your arms
    f.carrying = 1; f.carryItem = arg; f.carryArea = st.id;
    for (const k of items) f['hold_' + k] = 1;
    if (st.carryImg) st.carryImg.setTexture('c10_' + arg).setVisible(true);
    sfx.play('pickup');
    floatText(S, S.sx(S.px), S.sy(S.py - 34), 'Picked up ' + (ITEM_NAMES[arg] || arg), '#ffd75e');
  } else if (what === 'game') {
    S.time.delayedCall(120, () => minigame(S, arg));
  }
}

function dropLoad(S) {
  const f = flags(S);
  delete f.carrying; delete f.carryItem; delete f.carryArea;
  for (const k of Object.keys(ITEM_NAMES)) delete f['hold_' + k];
  if (S.c10.carryImg) S.c10.carryImg.setVisible(false);
  S.speedMul = 1;
}

// ---------------------------------------------------------------- the frame

export function update(S, time, dt) {
  const st = S.c10;
  if (!st || !st.c) return;
  depthSort(S);
  if (st.scene) tickWorld(S, st.scene, time);
  if (st.game && S.overlay !== st.game.root) st.game = null;   // closed some other way
  if (st.game) { st.game.tick(dt); return; }

  const f = flags(S);
  if (st.carryImg && f.carrying) st.carryImg.setPosition(S.snap(S.px), S.snap(S.py - 30 + Math.sin(time / 200)));
  if (st.dropMark) st.dropMark.setAlpha(f.carrying ? 0.75 + 0.25 * Math.sin(time / 160) : 0.5);
  if (st.sheep.length) sheep(S, time, dt);
  if (st.c.dark) darkness(S, time, dt);
  goalArrow(S, time);
  if (S.busy()) return;
  if (st.stations.length && f.carrying) stations(S);
}

// Draw things lower on the screen in front of things higher up, so you can
// walk behind a building or a ship and in front of it.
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

function stations(S) {
  const st = S.c10, f = flags(S);
  for (const s of st.stations) {
    if (Math.hypot(s.x - S.px, s.y - S.py) > DROP_R) continue;
    const items = held(f);
    dropLoad(S);
    const done = (f.parts || 0) + items.length >= PARTS;
    S.apply({ set: items.map(k => 'got_' + k).concat(done ? ['outfit_done'] : []), add: { parts: items.length } });
    sfx.play(done ? 'phase' : 'pickup');
    burst(S, S.sx(s.x), S.sy(s.y - 10), 0xffd75e, 12, 26);
    floatText(S, S.sx(s.x), S.sy(s.y - 30), `Stowed aboard the caravel (${f.parts}/${PARTS})`, '#ffd75e');
    if (done) S.time.delayedCall(500, () => S.dialog.say([{ name: 'Quartermaster', text: 'Hull, sails, compass and guns. She is fitted out. Now find a crew.' }]));
    return;
  }
}

// ---------------------------------------------------------------- Hispaniola: sheep

function sheep(S, time, dt) {
  for (const s of S.c10.sheep) {
    s.t += dt;
    if (s.wait > 0) {
      s.wait -= dt;
      s.img.setTexture('c10_sheep').setPosition(Math.round(s.x), Math.round(s.y + (Math.floor(time / 400 + s.x) % 6 === 0 ? 1 : 0)));
    } else {
      if (!s.to) s.to = { x: rand(s.box[0], s.box[2]), y: rand(s.box[1], s.box[3]) };
      const d = dist(s, s.to), sp = 10 * dt / 1000;
      if (d <= sp) { s.to = null; s.wait = rand(1500, 4500); }
      else {
        s.x += (s.to.x - s.x) / d * sp; s.y += (s.to.y - s.y) / d * sp;
        s.img.setFlipX(s.to.x < s.x).setTexture(Math.floor(s.t / 220) % 2 ? 'c10_sheep_w' : 'c10_sheep');
      }
      s.img.setPosition(Math.round(s.x), Math.round(s.y));
    }
    s.sh.setPosition(Math.round(s.x), Math.round(s.y) - 1);
  }
}

// ---------------------------------------------------------------- the mine: torchlight

function makeDark(S) {
  const st = S.c10;
  st.fuel = 1;
  st.dark = S.add.image(0, 0, 'c10_dark').setDepth(65);
  st.light = S.add.container(0, 0).setDepth(66).setScale(S.Z);
  // a torch on the wall at every bend
  st.sconces = st.c.sconces.map(([x, y]) => {
    const sx = tx(x), sy = ty(y) - 14;
    const base = S.add.image(sx, sy, 'c10_sconce').setOrigin(0.5, 1);
    const glow = S.add.image(sx, sy - 14, softKey(S)).setScale(0.5).setTint(0xffa040).setAlpha(0.6);
    const flame = S.add.image(sx, sy - 12, 'c10_flame0').setOrigin(0.5, 1);
    st.light.add([glow, base, flame]);
    return { x: sx, y: ty(y), flame, glow };
  });
  // ore and shards glint in the dark, so you can spot them from afar
  for (const it of S.items) {
    const g = S.add.image(it.x, it.y - 8, 'glow').setScale(0.45).setTint(0xc8d0ff).setAlpha(0.6);
    st.light.add(g);
    st.glints.push({ g, it });
  }
  for (const s of S.shards) {
    const g = S.add.image(s.x, s.y - 10, 'glow').setScale(0.6).setTint(0x7df0ff).setAlpha(0.7);
    st.light.add(g);
    st.glints.push({ g, it: s });
  }
  // the torch in your hand
  st.handTorch = S.add.image(S.px, S.py, 'c10_torch').setOrigin(0.5, 1);
  st.light.add(st.handTorch);
}

function darkness(S, time, dt) {
  const st = S.c10;
  if (!st.dark) return;
  const busy = S.busy();
  if (!busy) st.fuel = Math.max(0, st.fuel - dt / TORCH_MS);

  // relight at a wall torch
  for (const s of st.sconces) {
    s.flame.setTexture(Math.floor(time / 160 + s.x) % 2 ? 'c10_flame1' : 'c10_flame0');
    s.glow.setAlpha(0.55 + 0.15 * Math.sin(time / 150 + s.x));
    if (Math.hypot(s.x - S.px, s.y - S.py) < 22 && st.fuel < 0.97) {
      if (st.fuel < 0.85) { sfx.play('heal'); floatText(S, S.sx(S.px), S.sy(S.py - 34), 'Torch relit', '#ffb060'); }
      st.fuel = 1;
    }
  }
  for (const gl of st.glints) {
    const on = gl.it.img && gl.it.img.active !== false && gl.it.img.visible && !(gl.it.eid && S.state.taken[gl.it.eid]);
    gl.g.setVisible(!!on).setAlpha(0.35 + 0.35 * Math.abs(Math.sin(time / 300 + gl.it.x)));
  }

  const flick = 1 + 0.035 * Math.sin(time / 90) + 0.02 * Math.sin(time / 37);
  const scale = (1 + st.fuel * 1.15) * flick;
  st.dark.setPosition(Math.round(S.sx(S.px)), Math.round(S.sy(S.py - 12))).setScale(scale);
  st.light.setPosition(-S.camX * S.Z, -S.camY * S.Z);
  st.handTorch.setPosition(Math.round(S.px + 7), Math.round(S.py - 3)).setVisible(st.fuel > 0);
  setHud(S, hudText(S));

  if (st.fuel <= 0 && !busy) {
    st.fuel = 1;
    sfx.play('bad');
    const [x, y] = st.c.start;
    S.px = tx(x); S.py = ty(y);
    S.player.setPosition(S.px, S.py); S.playerSh.setPosition(S.px, S.py - 1);
    S.moveCamera();
    S.dialog.say([{ name: 'Darkness', text: 'Your torch burns out. You feel your way back along the wall to the shaft, where a miner lights it again. Relight it at the wall torches.' }]);
  }
}

// ---------------------------------------------------------------- minigames

function minigame(S, kind) {
  const st = S.c10;
  const owner = { voyage: 'henry', exchange: 'dockmaster', porcelain: 'merchant' }[kind];
  const title = { voyage: 'Down the coast of Africa', exchange: 'Sort the cargo', porcelain: 'Porcelain to order' }[kind];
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
  // The learning version of this game (src/minigames/learn/ch10.js) replaces the old one.
  if (LEARN[kind]) { g.press = g.tick = g.key = () => {}; playLearn(S, root, LEARN[kind], won => { g.quick = true; finish(won); }); return; }
  root.add(button(S, W - 120, H - 46, 72, 18, 'Stop', () => { if (!g.over) finish(false); }));
  // the painted backdrop goes in just above the panel's own plain rectangle
  root.addAt(S.add.image(42, 26, panelArt(S, kind)).setOrigin(0), 2);
  g.msg = txt(S, W / 2, H - 76, '', { ox: 0.5, color: '#f3ecdc', wrap: 380, align: 'center' });
  root.add(g.msg);
  if (kind === 'voyage') voyageGame(S, g);
  else if (kind === 'exchange') exchangeGame(S, g);
  else porcelainGame(S, g);
}

// ---- 1. Down the African coast: catch the wind in the sails.
//
// A wind arrow sweeps round the dial. Press when it points into the green part
// (the winds your sails can use) and the ship moves on. A miss costs morale.
// Three voyages: 1434 (past the old markers), 1488 (round the Cape, until the
// weary crew turns back) and 1498 (da Gama, with a Hindu pilot, to India).
const ROUTE = [[292, 64], [276, 92], [266, 114], [276, 132], [298, 148], [312, 172], [318, 198], [334, 190], [346, 168], [356, 148], [386, 128], [420, 112]];
const LEGS = [
  { year: '1434', title: 'Each voyage a little farther down the coast', from: 0, to: 3, catches: 4, speed: 2.4, zone: 0.75 },
  { year: '1488', title: 'Round the Cape of Good Hope', from: 3, to: 7, catches: 5, speed: 3.0, zone: 0.62, turnBack: 6 },
  { year: '1498', title: 'Vasco da Gama sails for India', from: 6, to: 11, catches: 6, speed: 3.3, zone: 0.95, pilot: true },
];

function routePoint(p) {
  const i = Math.max(0, Math.min(ROUTE.length - 1.001, p)), a = Math.floor(i), t = i - a, b = Math.min(ROUTE.length - 1, a + 1);
  return [ROUTE[a][0] + (ROUTE[b][0] - ROUTE[a][0]) * t, ROUTE[a][1] + (ROUTE[b][1] - ROUTE[a][1]) * t];
}

function voyageGame(S, g) {
  const { root } = g;
  // the map (sea, Iberia, Africa, Arabia and India) is painted on the backdrop:
  // a chart on the cabin table. Only the names, the course and the ship are live.
  const lbl = (x, y, s, col = '#3a2414') => root.add(txt(S, x, y, s, { size: 12, color: col, ox: 0.5 }));
  lbl(306, 53, 'Portugal'); lbl(322, 108, 'Africa'); lbl(425, 86, 'India'); lbl(330, 200, 'Cape of Good Hope', '#f3ecdc');
  const path = S.add.graphics(); root.add(path);
  const ship = S.add.image(ROUTE[0][0], ROUTE[0][1], 'c10_mg_ship').setOrigin(0.5, 0.7); root.add(ship);

  // the dial: a brass ring on its wooden seat
  const cx = 140, cy = 142, r = 38;
  const dial = S.add.graphics(); root.add(dial);
  const needle = S.add.graphics(); root.add(needle);
  const head = txt(S, 140, 47, '', { ox: 0.5, color: '#ffd75e' }); root.add(head);
  const sub = txt(S, 140, 62, '', { ox: 0.5, size: 12, color: '#d8ccff', wrap: 164, align: 'center' }); root.add(sub);
  const info = txt(S, 140, 187, '', { ox: 0.5, color: '#f3ecdc' }); root.add(info);

  let leg = -1, caught = 0, morale = 4, ang = 0, zoneAt = 0, zoneW = 0.7, speed = 2.4, p = 0, pause = 0, after = null;
  const show = () => info.setText(`Wind caught ${caught}/${LEGS[leg].catches}    Morale ${'*'.repeat(morale)}${'.'.repeat(4 - morale)}`);
  const newZone = () => { zoneAt = rand(0, Math.PI * 2); };
  const drawDial = () => {
    dial.clear();
    dial.fillStyle(0x000000, 0.35).fillCircle(cx + 2, cy + 4, r + 6);                 // its shadow on the wood
    dial.fillStyle(0x8a6a2a, 1).fillCircle(cx, cy, r + 6);                            // brass ring: dark rim,
    dial.fillStyle(0xe8b84a, 1).fillCircle(cx, cy, r + 5);                            // bright face,
    dial.fillStyle(0xfff2b0, 1).slice(cx, cy, r + 5, Math.PI * 1.05, Math.PI * 1.5, false).fillPath();   // a glint top left
    dial.fillStyle(0x8a6a2a, 1).slice(cx, cy, r + 5, Math.PI * 0.05, Math.PI * 0.5, false).fillPath();   // shade bottom right
    dial.fillStyle(0x0a1622, 1).fillCircle(cx, cy, r + 2);                            // the well of the dial
    dial.fillStyle(0x14304c, 1).fillCircle(cx, cy + 1, r);
    dial.fillStyle(0x1c4268, 1).fillCircle(cx - 3, cy - 3, r - 10);
    dial.fillStyle(0x2a8a4a, 1).slice(cx, cy, r, zoneAt - zoneW / 2, zoneAt + zoneW / 2, false).fillPath();
    dial.fillStyle(0x4fd67a, 1).slice(cx, cy, r - 3, zoneAt - zoneW / 2 + 0.04, zoneAt + zoneW / 2 - 0.04, false).fillPath();
    dial.fillStyle(0xf3ecdc, 1);
    for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, k = i % 2 ? 2 : 3; dial.fillRect(cx + Math.cos(a) * (r + 3.5) - k / 2, cy + Math.sin(a) * (r + 3.5) - k / 2, k, k); }
  };
  const drawPath = () => {
    path.clear();
    for (const [w, col, a, o] of [[3, 0x0a1830, 0.5, 1], [1, 0xffd75e, 1, 0]]) {      // the course, with a shadow under it
      path.lineStyle(w, col, a).beginPath();
      path.moveTo(ROUTE[0][0], ROUTE[0][1] + o);
      for (let q = 0.25; q <= p; q += 0.25) { const [x, y] = routePoint(q); path.lineTo(x, y + o); }
      path.strokePath();
    }
    const [x, y] = routePoint(p); ship.setPosition(x, y);
  };
  const startLeg = i => {
    leg = i; caught = 0;
    const L = LEGS[i];
    speed = L.speed; zoneW = L.zone; p = L.from; morale = Math.min(4, morale + 1);
    head.setText(L.year);
    sub.setText(L.title + (L.pilot ? '. A Hindu pilot from East Africa knows these winds.' : ''));
    g.msg.setText('Press SPACE (or tap) when the wind arrow points into the green');
    newZone(); drawDial(); drawPath(); show();
  };
  startLeg(0);

  g.tick = dt => {
    if (g.over) return;
    if (pause > 0) { pause -= dt; if (pause <= 0 && after) { const f = after; after = null; f(); } return; }
    ang = (ang + speed * dt / 1000) % (Math.PI * 2);
    const nx = Math.cos(ang) * (r - 2), ny = Math.sin(ang) * (r - 2);
    needle.clear().lineStyle(3, 0x000000, 0.4).lineBetween(cx + 1, cy + 3, cx + nx + 1, cy + ny + 3);
    needle.lineStyle(3, 0xffffff, 1).lineBetween(cx, cy, cx + nx, cy + ny);
    needle.fillStyle(0xd6432e, 1).fillCircle(cx + nx, cy + ny, 2.5);
    needle.fillStyle(0x8a6a2a, 1).fillCircle(cx, cy, 4).fillStyle(0xffd75e, 1).fillCircle(cx, cy, 3).fillStyle(0xfff2b0, 1).fillCircle(cx - 1, cy - 1, 1);
  };
  g.press = () => {
    if (g.over || pause > 0) return;
    const L = LEGS[leg];
    let d = Math.atan2(Math.sin(ang - zoneAt), Math.cos(ang - zoneAt));
    if (Math.abs(d) <= zoneW / 2) {
      caught++; sfx.play('ok');
      g.say(cx, cy - r - 10, 'The sails fill!', '#7ad65a');
      S.tweens.add({ targets: { v: p }, v: L.from + (L.to - L.from) * caught / L.catches, duration: 400, onUpdate: tw => { p = tw.getValue(); drawPath(); } });
      speed += 0.15; newZone(); drawDial(); show();
      if (caught < L.catches) return;
      if (L.turnBack) {
        pause = 2600;
        g.msg.setText('1488: the ships round the Cape! But the weary sailors force the captain to turn back.');
        sfx.play('alert');
        after = () => { S.tweens.add({ targets: { v: p }, v: L.turnBack, duration: 700, onUpdate: tw => { p = tw.getValue(); drawPath(); } }); pause = 900; after = () => startLeg(leg + 1); };
      } else if (leg < LEGS.length - 1) {
        pause = 1400; g.msg.setText('Farther than anyone before. Next year, farther still.'); after = () => startLeg(leg + 1);
      } else {
        sfx.play('phase');
        g.msg.setText('1498: India! But the Muslim merchants are hostile, and nobody wants iron pots. Some gold buys a small load of spices.');
        pause = 99999;
        S.time.delayedCall(2600, () => finish());
      }
    } else {
      morale--; sfx.play('bad'); S.cameras.main.shake(120, 0.003);
      g.say(cx, cy - r - 10, morale > 1 ? 'Becalmed. Scurvy spreads.' : 'Crew is worn out', '#ff8a8a');
      show();
      if (morale <= 0) { g.msg.setText('The crew has had enough. The ship turns for home.'); g.finish(false); }
    }
  };
  const finish = () => { g.over = false; g.finish(true); };
  g.peek = () => ({ ang, zoneAt, zoneW, pause, leg, caught, morale });   // for the test robot
  g.on('keydown-SPACE', g.press);
  root.list[0].on('pointerdown', g.press);
}

// ---- 2. The Columbian Exchange: sort each crate onto the right ship.
const CARGO = [
  { k: 'corn', name: 'Corn', west: false, why: 'Corn is American. It sails east to Europe, Africa and Asia.' },
  { k: 'horse', name: 'Horses', west: true, why: 'Horses came to the Americas from Europe.' },
  { k: 'sweet', name: 'Sweet potatoes', west: false, why: 'Sweet potatoes are American. They spread as far as China.' },
  { k: 'cattle', name: 'Cattle', west: true, why: 'Cattle crossed from the Old World to the Americas.' },
  { k: 'grain', name: 'Old World grains', west: true, why: 'Old World grains were planted in the Americas.' },
  { k: 'potato', name: 'Potatoes', west: false, why: 'The potato is American. It later spread to Europe.' },
  { k: 'yam', name: 'African yams', west: true, why: 'African yams were brought to the Americas.' },
  { k: 'sheep', name: 'Sheep', west: true, why: 'Sheep came to the Americas, and grazed the land bare.' },
  { k: 'apple', name: 'Apple trees', west: true, why: 'Apple trees were brought over from Europe.' },
];
const SICK = { k: 'sick', name: 'Smallpox and measles', sick: true };

function exchangeGame(S, g) {
  const { root } = g;
  const cards = shuffle(CARGO.slice());
  cards.splice(4, 0, SICK);
  // two ships at the sides
  const zone = (x, label, col) => {
    root.add(S.add.rectangle(x, 60, 150, 130, col, 0.18).setOrigin(0).setStrokeStyle(1, col));
    root.add(txt(S, x + 75, 188, label, { ox: 0.5, oy: 1, size: 12, color: '#f3ecdc', wrap: 140, align: 'center' }));
  };
  zone(48, '< LEFT\nShip to the Americas', 0x3fbf6a);
  zone(W - 198, 'RIGHT >\nShip to Europe, Africa and Asia', 0x3f86b5);
  const card = S.add.container(W / 2, 92); root.add(card);
  const box = S.add.rectangle(0, 0, 112, 54, 0x2a2030).setStrokeStyle(1, 0xe8b84a); card.add(box);
  const icon = S.add.image(0, -8, 'c10_i_corn').setScale(1.4); card.add(icon);
  const name = txt(S, 0, 10, '', { ox: 0.5, size: 10, color: '#ffd75e' }); card.add(name);
  const score = txt(S, W / 2, 43, '', { ox: 0.5, color: '#f3ecdc' }).setStroke('#120a18', 3); root.add(score);
  let i = -1, right = 0, wrong = 0, y = 92, busy = 0, fall = 8.6;   // about 9 s per crate, time to read it
  const show = () => score.setText(`Right ${right}    Wrong ${wrong}    (need 7 of 9)`);
  const next = () => {
    i++;
    if (i >= cards.length) {
      const won = right >= 7;
      g.msg.setText(won ? 'Every ship loaded. Plants and animals now cross the ocean both ways.' : 'Too many crates on the wrong ship. Try again.');
      sfx.play(won ? 'phase' : 'bad');
      g.finish(won);
      return;
    }
    const c = cards[i];
    y = 92; card.setPosition(W / 2, y).setAlpha(1);
    icon.setTexture('c10_i_' + c.k); name.setText(c.name);
    box.setStrokeStyle(1, c.sick ? 0xb06bd8 : 0xe8b84a);
    g.msg.setText(c.sick ? 'No one loads this one...' : 'LEFT or RIGHT (or tap a side). Where does it go?');
    if (c.sick) {
      busy = 1;
      S.tweens.add({ targets: card, x: 123, duration: 1600, delay: 600, onComplete: () => {
        g.msg.setText('Smallpox and measles sail west anyway. Native Americans had no immunity to them.');
        sfx.play('alert');
        S.time.delayedCall(2400, () => { busy = 0; next(); });
      } });
    }
    show();
  };
  const choose = west => {
    if (g.over || busy || i >= cards.length) return;
    const c = cards[i];
    if (c.sick) return;
    busy = 1;
    const ok = c.west === west;
    if (ok) { right++; sfx.play('ok'); } else { wrong++; sfx.play('bad'); g.msg.setText(c.why); }
    g.say(west ? 123 : W - 123, 140, ok ? 'Right ship!' : 'Wrong ship', ok ? '#7ad65a' : '#ff8a8a');
    S.tweens.add({ targets: card, x: west ? 123 : W - 123, alpha: 0.3, duration: 300, onComplete: () => S.time.delayedCall(ok ? 250 : 3000, () => { busy = 0; next(); }) });
    show();
  };
  g.tick = dt => {
    if (g.over || busy || i >= cards.length) return;
    y += fall * dt / 1000;
    card.setY(y);
    if (y > 170) { wrong++; sfx.play('bad'); busy = 1; g.msg.setText('It sat on the dock. ' + cards[i].why); show(); S.time.delayedCall(3000, () => { busy = 0; next(); }); }
  };
  g.on('keydown-LEFT', () => choose(true)); g.on('keydown-A', () => choose(true));
  g.on('keydown-RIGHT', () => choose(false)); g.on('keydown-D', () => choose(false));
  root.list[0].on('pointerdown', ptr => choose(ptr.x < W / 2));
  g.peek = () => ({ card: cards[i], busy, right, wrong });   // for the test robot
  g.choose = choose;
  next();
}

// ---- 3. Porcelain to order: remember the design on the slip, pick the match.
const SHAPES = ['bowl', 'vase', 'plate'], PATTERNS = ['band', 'rings', 'dots'];

function porcelainGame(S, g) {
  const { root } = g;
  // the order slip: paper with a shadow, turned face down when it is time to choose
  const slip = S.add.container(W / 2, 86); root.add(slip);
  slip.add(S.add.image(0, 0, 'c10_mg_slip').setOrigin(75 / 158, 36 / 80));
  const slipT = txt(S, 0, -33, '', { ox: 0.5, size: 12, color: '#3a2418' }); slip.add(slipT);
  const slipImg = S.add.image(0, 7, 'c10_pc_bowl_band').setScale(2); slip.add(slipImg);
  const hide = S.add.image(W / 2, 86, 'c10_mg_slipback').setOrigin(75 / 158, 36 / 80); root.add(hide);
  const hideT = txt(S, W / 2, 86, 'order slip', { ox: 0.5, oy: 0.5, color: '#f4ead0' }); root.add(hideT);
  // The shelf is painted on the backdrop. Each piece is drawn twice: the small
  // one is what you tap (the same size as ever, and all but invisible), the
  // large one standing on the shelf is what you see.
  const pieces = [];
  for (let i = 0; i < 6; i++) {
    const x = 84 + i * 62;
    const img = S.add.image(x, 162, 'c10_pc_bowl_band').setScale(1.3).setAlpha(0.01).setInteractive({ useHandCursor: true });
    img.on('pointerdown', () => { sel = i; drawSel(); pickIt(); });
    const big = S.add.image(x, 180, 'c10_pc_bowl_band').setOrigin(0.5, 27 / 28).setScale(2);
    root.add([img, big]); pieces.push({ img, big, x });
  }
  const cursor = S.add.rectangle(0, 152, 58, 60).setStrokeStyle(2, 0xffd75e); root.add(cursor);
  const score = txt(S, W / 2, 189, '', { ox: 0.5, color: '#f3ecdc' }); root.add(score);
  let order = 0, mistakes = 0, sel = 0, want = null, open = false, done = 0;
  const show = () => score.setText(`Orders filled ${done}/3    Mistakes ${mistakes}/2`);
  const drawSel = () => cursor.setX(pieces[sel].x);
  const deal = () => {
    order++;
    want = { s: SHAPES[Math.floor(Math.random() * 3)], p: PATTERNS[Math.floor(Math.random() * 3)] };
    slipT.setText(`Order ${order}, taken in Indonesia`);
    slipImg.setTexture(`c10_pc_${want.s}_${want.p}`);
    hide.setVisible(false); hideT.setVisible(false); open = false;
    g.msg.setText('Remember the design on the order slip...');
    // the shelf: the right piece and five that differ in shape or pattern
    const all = [];
    for (const s of SHAPES) for (const p of PATTERNS) if (s !== want.s || p !== want.p) all.push({ s, p });
    const opts = shuffle(all).slice(0, 5).concat([want]);
    shuffle(opts).forEach((o, i) => { pieces[i].o = o; pieces[i].img.setTexture(`c10_pc_${o.s}_${o.p}`).setVisible(false); pieces[i].big.setTexture(`c10_pc_${o.s}_${o.p}`).setVisible(false); });
    S.time.delayedCall(Math.max(1400, 2600 - order * 300), () => {
      if (g.over) return;
      hide.setVisible(true); hideT.setVisible(true);
      pieces.forEach(p => { p.img.setVisible(true); p.big.setVisible(true); });
      open = true;
      g.msg.setText('Which piece matches the order? LEFT/RIGHT and SPACE, or tap it');
    });
    show();
  };
  const pickIt = () => {
    if (g.over || !open) return;
    const o = pieces[sel].o;
    if (o.s === want.s && o.p === want.p) {
      done++; sfx.play('ok'); g.say(pieces[sel].x, 130, 'Just as ordered!', '#7ad65a');
      open = false; show();
      if (done >= 3) { g.msg.setText('Three orders filled. The buyers will pay in silver.'); sfx.play('phase'); g.finish(true); }
      else S.time.delayedCall(800, deal);
    } else {
      mistakes++; sfx.play('bad'); g.say(pieces[sel].x, 130, 'Not this one', '#ff8a8a'); show();
      if (mistakes > 2) { g.msg.setText('The buyers send the order back.'); g.finish(false); }
    }
  };
  g.tick = () => {};
  g.peek = () => ({ want, open, pieces, sel, done, mistakes });   // for the test robot
  g.pick = i => { sel = i; drawSel(); pickIt(); };
  g.on('keydown-LEFT', () => { sel = (sel + 5) % 6; drawSel(); });
  g.on('keydown-RIGHT', () => { sel = (sel + 1) % 6; drawSel(); });
  g.on('keydown-SPACE', pickIt);
  drawSel();
  deal();
}

// ---------------------------------------------------------------- the goal arrow

// Where each quest step happens: [area, what to point at]. "what" is a
// person's id (or a list, nearest wins), a special target, or a function of
// the flags for steps that move around.
const MAKERS = [['hull', 'shipwright'], ['sails', 'sailmaker'], ['compass', 'chartmaker'], ['guns', 'gunsmith']];
const GOALS = {
  henry_met: ['harbor', 'henry'],
  outfit_done: ['harbor', f => makersLeft(f).length ? makersLeft(f) : f.carrying ? 'station' : 'quartermaster'],
  crew_done: ['harbor', f => !f.crew_start || f.crew >= 3 ? 'boatswain'
    : ['b1', 'b2', 'b3'].filter(k => !f['hired_' + k]).concat(['m1', 'm2'].filter(k => !f['asked_' + k] && !(f.crew >= 2)))],
  voyage_played: ['harbor', 'henry'],
  voyage_won: ['harbor', 'henry'],
  col_met: ['hispaniola', 'columbus'],
  exchange_won: ['hispaniola', 'dockmaster'],
  sick_met: ['hispaniola', 'islander'],
  piz_met: ['hispaniola', 'pizarro'],
  mine_start: ['potosi', 'overseer'],
  'ore>=5': ['mine', 'ore'],
  fifth_paid: ['potosi', 'assayer'],
  silver_sold: ['macao', 'merchant'],
  porcelain_won: ['macao', 'merchant'],
  'shards>=15': [null, 'shard'],
  never: ['macao', 'gate'],
};

const stepKey = s => [].concat(s.done)[0];
const goalOf = s => s && (GOALS[stepKey(s)] || s.door);

// The goal line and arrow follow the first unfinished step that happens in
// the area you are in, else the first unfinished step anywhere.
function pickGoal(S) {
  const st = S.c10;
  const steps = [];
  for (const q of S.world.quests || []) {
    if (q.start && !S.ok(q.start)) continue;
    const step = q.steps.find(x => !S.ok(x.done));
    if (step) steps.push(step);
  }
  const here = steps.find(x => (goalOf(x) || [])[0] === st.id);
  // shards are everywhere: chase them only when nothing else is left
  const pick = here || steps.find(x => stepKey(x) !== 'shards>=15' && stepKey(x) !== 'never') || steps[0];
  if (pick) { st.goal = goalOf(pick) || null; S.goalText = goalLine(S, pick); }
  else st.goal = S.state.shards >= S.need ? GOALS.never : GOALS['shards>=15'];
  if (st.goal === GOALS['shards>=15'] && S.state.shards >= S.need) st.goal = GOALS.never;
}

// The goal line for a step. While the caravel is fitted out it says where the
// next load is, and where to take the one in your hands.
function goalLine(S, step) {
  const f = flags(S), st = S.c10;
  if (stepKey(step) !== 'outfit_done' || st.id !== 'harbor') return step.text;
  const left = makersLeft(f);
  if (!left.length) return f.carrying ? 'Take the fittings south to the gold ring on the jetty' : step.text;
  return `Collect all the fittings from the makers (${PARTS - left.length}/${PARTS})`;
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
  const st = S.c10, g = st.goal;
  if (!g) return null;
  const f = flags(S);
  const [area] = g;
  let what = g[1];
  if (typeof what === 'function') what = what(f);
  const me = { x: S.px, y: S.py };
  const near = list => list.sort((a, b) => dist(a, me) - dist(b, me))[0] || null;
  const shard = () => near((S.shards || []).filter(s => !S.state.taken[s.eid] && s.img.active !== false).map(s => ({ x: s.x, y: s.y, h: 14 })));
  if (what === 'shard') {
    const here = shard();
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
  if (what === 'station') { const s = st.stations[0]; return s ? { x: s.x, y: s.y, h: 18 } : null; }
  if (what === 'ore') return near(S.items.filter(it => it.def.sprite === 'c10_ore' && it.img.visible && !S.state.taken[it.eid]).map(it => ({ x: it.x, y: it.y, h: 14 })));
  if (String(what).startsWith('door:')) return doorTarget(S, what);
  if (what === 'gate') return S.gate ? { x: S.gate.x, y: S.gate.y, h: 40 } : null;
  const names = [].concat(what);
  return near(S.npcs.filter(n => names.includes(n.def.id) && n.img.visible && n.x > -900).map(n => ({ x: n.x, y: n.y, h: 34 })));
}

function goalArrow(S, time) {
  const st = S.c10, a = st.goalArrow;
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

// Chapter 9: The World in 1450. The chapter's own gameplay.
//
// The world data (data/chapters/ch9-world-in-1450.json, made by
// tools/build_ch9_world.py) puts a "c9" block on each area. This module reads
// it and adds what makes each place play differently:
//   Genoa     the mapmaker's chart fills in as you bring news, a crate-sorting
//             game (Asian imports, European exports), tears in time
//   fleet     herd a giraffe, ostriches and zebras into the pen for Zheng He,
//             then a ripple jumps to 1433 when the voyages are halted
//   plague    carry broth to the beds of the Hotel-Dieu, and tell Ibn al-Wardi's
//             words from Jean de Venette's
//   Florence  raise Brunelleschi's dome rib by rib, find Giotto's painted fly
//   Portugal  steer by the stars to the Azores
//   Hawaii    gifts from coast, slopes and highlands, the priests' reserved
//             lands, a genealogy chant
//
// c9 block fields:
//   decor     [sprite, x, y, {if, sprite, dx, dy}?]   ('' as the alt sprite hides it)
//   people    NPC defs with "at", "showIf", "hideIf"
//   tears     exit chars that get a shimmering tear in time
//   chart     the c9_chart0 board shows c9_chart0..5 as the "chart" counter grows
//   carry     {item: hud line} for things carried overhead (act "carry:item")
//   stations  [{id, item, at, name}] places that take a carried item, with "count"
//   checks    [{at, unless, back, who, line}] tiles you are turned back from
//   herd      {kinds: [[sprite, n, speed]], roam, pen, gate, if, done}
//   shift     {flag, name, sub, tint}   the area renamed when time jumps (act "shift")
//
// launch.js imports this file (world.module) and calls boot. WorldScene calls
// create, enterArea, update and act (an "act" is {mod: "..."} in the data).

import { doorTarget } from '../../core/indoor.js';
import { skipButton } from '../../core/testmode.js';
import { paintArt, paintFloor, panelArt } from './art.js';
import { WORLDS } from './worlds.js';
import { buildWorld, tickWorld, paintWorlds } from '../../core/worldkit.js';
import { TILE } from '../../core/tiles.js';
import { txt, burst, floatText, button } from '../../core/ui.js';
import { sfx } from '../../core/sfx.js';
import { rand } from '../../core/util.js';
import { W, H } from '../../config.js';
import { playLearn } from '../../minigames/learn.js';
import { LEARN } from '../../minigames/learn/ch9.js';

// One trip: every gift in your arms at once, and one tray of broth for all the
// beds. (f.carryItem alone covers a save made while carrying a single load.)
const LOADS = ['broth', 'fish', 'crops', 'game'];
const held = f => LOADS.filter(k => f['hold_' + k] || (f.carrying && f.carryItem === k));
const listText = names => names.length < 2 ? names.join('') : names.slice(0, -1).join(', ') + ' and ' + names[names.length - 1];
function carryText(S) {
  const st = S.c9, f = S.state.flags, lines = (st.c && st.c.carry) || {}, have = held(f);
  if (have.length === 1 && have[0] === 'broth') {
    const n = st.stations.filter(s => s.item === 'broth' && !f['got_' + s.id]).length;
    if (n > 1) return `Carrying ${n} bowls of broth`;
  }
  if (have.length < 2) return lines[have[0]] || 'Carrying something';
  return 'Carrying ' + listText(have.map(k => (lines[k] || k).replace('Carrying ', '')));
}
const GIFTS = [['fish', 'fisher'], ['crops', 'farmer'], ['game', 'hunter']];
const giftsLeft = f => GIFTS.filter(([k]) => !f['got_' + k] && !held(f).includes(k)).map(([, who]) => who);

const tx = x => x * TILE + 8;
const ty = y => y * TILE + 14;
const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const flags = S => S.state.flags;

export function boot(scene) { paintWorlds(scene, WORLDS); paintArt(scene); }

// ---------------------------------------------------------------- set up

export function create(S) {
  paintArt(S);
  const st = S.c9 = { people: [] };
  st.hudBg = S.add.rectangle(2, 17, 10, 13, 0x000000, 0.55).setOrigin(0).setDepth(100).setVisible(false);
  st.hud = txt(S, 6, 16, '', { color: '#ffd75e' }).setDepth(101);
  // The goal arrow: bobs over the next person or place, or sits at the screen
  // edge pointing the way (to the right exit when the goal is in another area).
  st.goalArrow = S.add.image(0, 0, 'c9_goal').setDepth(102).setVisible(false);
  const orig = S.refresh.bind(S);
  S.refresh = () => { orig(); refresh(S); };
}

function setHud(S, str) {
  const st = S.c9;
  st.hud.setText(str || '');
  st.hudBg.setVisible(!!str).setSize(st.hud.width + 9, 13);
}

function visible(S, def) {
  if (def.showIf && !S.ok(def.showIf)) return false;
  if (def.hideIf && S.ok(def.hideIf)) return false;
  return true;
}

function refresh(S) {
  const st = S.c9;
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
    let key = d.key;
    if (key === 'c9_chart0') key = 'c9_chart' + Math.min(5, f.chart || 0);
    if (d.opt && d.opt.if && S.ok(d.opt.if)) key = d.opt.sprite;
    d.img.setVisible(!!key);
    if (key) d.img.setTexture(key);
    if (d.sh) d.sh.setVisible(!!key);
  }
  setHud(S, f.carrying ? carryText(S) : '');
  if (st.carryImg) st.carryImg.setVisible(!!f.carrying);
  pickGoal(S);
}

// ---------------------------------------------------------------- areas

export function enterArea(S, id) {
  const st = S.c9;
  const area = S.area || S.world.areas[id];
  const c = area.c9;
  st.scene = WORLDS[id] ? buildWorld(S, WORLDS[id]) : null;   // places painted as a whole
  Object.assign(st, { id, c, people: [], decor: [], tears: [], herd: [], stations: [], carryImg: null });
  if (!c) { setHud(S, ''); return; }
  const f = flags(S);

  // A load does not travel between times and places.
  if (f.carrying && f.carryArea !== id) dropLoad(S);

  // Wear on the paving: shade under the buildings, damp at the foot of walls, cracks, puddles.
  if (!st.scene && S.rows.some(r => r.includes('_'))) S.shadows.addAt(S.add.image(0, 0, paintFloor(S, 'c9_floorfx', S.rows)).setOrigin(0), 0);

  // Buildings and props, each painted with its own shading and cast shadow.
  for (const [key0, x, y, opt] of c.decor || []) {
    if (((WORLDS[id] || {}).drop || []).includes(key0 + '@' + x)) continue;
    const key = (st.scene && st.scene.swap[key0 + '@' + x]) || key0;
    const img = S.add.image(tx(x) + ((opt && opt.dx) || 0), y * TILE + 16 + ((opt && opt.dy) || 0), key).setOrigin(0.5, 1);
    S.layer.add(img);
    st.decor.push({ img, key, opt });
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

  // Tears in time stand on their exits.
  for (const ch of c.tears || []) {
    for (const e of (S.exits && S.exits[ch]) || []) {
      const img = S.add.image(e.x, e.y + 2, 'c9_tear').setOrigin(0.5, 1).setAlpha(0.9);
      S.layer.add(img);
      const glow = S.add.image(e.x, e.y - 12, 'glow').setTint(0xb06bff).setAlpha(0.5);
      S.shadows.add(glow);
      st.tears.push(img);
    }
  }

  // each station takes its load once: "got_<id>" says it has been served
  if (c.stations) st.stations = c.stations.map(s => ({ ...s, x: tx(s.at[0]), y: ty(s.at[1]), once: true, key: 'got_' + s.id }));
  st.hinted = 0;
  if (c.herd) makeHerd(S);
  if (c.shift && f[c.shift.flag]) shift(S, false);

  // what you carry floats over your head
  st.carryImg = S.add.image(S.px, S.py - 30, 'c9_' + (f.carryItem || 'broth')).setVisible(!!f.carrying);
  S.topLayer.add(st.carryImg);
}

// ---------------------------------------------------------------- acts

export function act(S, str) {
  const st = S.c9, f = flags(S);
  const [what, arg] = str.split(':');
  if (what === 'carry') {
    const items = held(f).concat(arg);   // keep what is already in your arms
    f.carrying = 1; f.carryItem = arg; f.carryArea = st.id;
    for (const k of items) f['hold_' + k] = 1;
    if (st.carryImg) st.carryImg.setTexture('c9_' + arg).setVisible(true);
    sfx.play('pickup');
    floatText(S, S.sx(S.px), S.sy(S.py - 34), carryText(S), '#ffd75e');
  } else if (what === 'drop') {
    dropLoad(S);
  } else if (what === 'game') {
    S.time.delayedCall(120, () => minigame(S, arg));
  } else if (what === 'shift') {
    shift(S, true);
  }
}

function dropLoad(S) {
  const f = flags(S);
  delete f.carrying; delete f.carryItem; delete f.carryArea;
  for (const k of LOADS) delete f['hold_' + k];
  if (S.c9.carryImg) S.c9.carryImg.setVisible(false);
  S.speedMul = 1;
}

// Time jumps forward in this place: a new name, a new light.
function shift(S, now) {
  const st = S.c9, m = st.c.shift, area = S.area;
  if (!m) return;
  area.name = m.name; area.sub = m.sub; area.tint = m.tint;
  if (S.areaText) S.areaText.setText(m.name);
  if (S.tintRect) S.tintRect.setFillStyle(m.tint[0], m.tint[1]);
  if (now) S.time.delayedCall(500, () => S.showBanner(area));
}

// ---------------------------------------------------------------- the frame

export function update(S, time, dt) {
  const st = S.c9;
  if (!st || !st.c) return;
  if (st.game) { st.game.tick(dt); return; }
  if (st.scene) tickWorld(S, st.scene, time);
  for (const t of st.tears) t.setTexture(Math.floor(time / 220) % 2 ? 'c9_tear2' : 'c9_tear');
  const f = flags(S);
  if (st.carryImg && f.carrying) st.carryImg.setPosition(S.snap(S.px), S.snap(S.py - 30 + Math.sin(time / 200)));
  goalArrow(S, time);
  if (st.herd.length) herd(S, time, dt);
  if (S.busy()) return;
  if (st.c.checks) checkpoints(S);
  if (st.stations.length && f.carrying) stations(S);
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

// ---------------------------------------------------------------- tiles you may not enter

function checkpoints(S) {
  const ptx = Math.floor(S.px / TILE), pty = Math.floor((S.py - 3) / TILE);
  for (const ch of S.c9.c.checks) {
    if (ch.at[0] !== ptx || ch.at[1] !== pty || S.ok(ch.unless)) continue;
    placePlayer(S, tx(ch.back[0]), ty(ch.back[1]));
    sfx.play('alert');
    S.dialog.say([{ name: ch.who, text: ch.line }]);
    return;
  }
}

// ---------------------------------------------------------------- deliveries

function stations(S) {
  const st = S.c9, f = flags(S);
  let served = null;
  const have = held(f);
  for (const s of st.stations) {
    if (!have.includes(s.item) || Math.hypot(s.x - S.px, s.y - S.py) > 26) continue;
    if (f['got_' + s.id]) { served = s; continue; }
    st.hinted = S.time.now;   // you are still standing here with the rest
    // the broth stays with you until the last bed is fed
    if (!st.stations.some(o => o !== s && o.item === s.item && !f['got_' + o.id])) {
      const rest = have.filter(k => k !== s.item);
      delete f['hold_' + s.item];
      if (!rest.length) dropLoad(S);
      else { f.carryItem = rest[rest.length - 1]; if (st.carryImg) st.carryImg.setTexture('c9_' + f.carryItem); }
    }
    S.apply({ set: ['got_' + s.id], add: { [st.c.count]: 1 } });
    S.refresh();
    sfx.play('pickup');
    burst(S, S.sx(s.x), S.sy(s.y - 10), 0xffd75e, 12, 26);
    floatText(S, S.sx(s.x), S.sy(s.y - 30), `${f[st.c.count]}/${st.stations.length}`, '#ffd75e');
    return;
  }
  // Standing at one that has had its share already: say so (now and then), so
  // it is plain why the load is still in your hands.
  if (served && S.time.now - (st.hinted || 0) > 2600) {
    st.hinted = S.time.now;
    floatText(S, S.sx(served.x), S.sy(served.y - 30), 'This one is done. Follow the arrow to the next', '#ffd75e');
  }
}

// ---------------------------------------------------------------- the fleet: animals for the emperor's zoo

function makeHerd(S) {
  const st = S.c9, h = st.c.herd, f = flags(S);
  const [x0, y0, x1, y1] = h.roam, [qx0, qy0, qx1, qy1] = h.pen;
  for (const [key, n, speed] of h.kinds) {
    for (let i = 0; i < n; i++) {
      let x, y, tries = 0;
      do {
        x = f[h.done] ? rand(tx(qx0), tx(qx1)) : rand(tx(x0), tx(x1));
        y = f[h.done] ? rand(ty(qy0), ty(qy1)) : rand(ty(y0), ty(y1));
      } while (!S.free(x, y) && ++tries < 60);
      const img = S.add.image(x, y, key).setOrigin(0.5, 1);
      S.layer.add(img);
      st.herd.push({ img, key, speed, x, y, vx: 0, vy: 0, think: rand(0, 1500), t: rand(0, 400), penned: !!f[h.done], sh: S.shadow(x, y, 'shadow') });
    }
  }
  if (f.halted) st.herd.forEach(o => { o.img.setVisible(false); o.sh.setVisible(false); o.gone = true; });
}

function inPen(S, o) {
  const [x0, y0, x1, y1] = S.c9.c.herd.pen;
  const cx = Math.floor(o.x / TILE), cy = Math.floor((o.y - 3) / TILE);
  return cx >= x0 && cx <= x1 && cy >= y0 && cy <= y1;
}

// Where an animal heads for the pen: straight in once it is lined up with the
// gate, otherwise to a spot just below the gate.
export function penAim(gate, o) {
  return Math.abs(o.x - gate.x) < 9 && o.y < gate.y + 24 ? { x: gate.x, y: gate.y - 40 } : { x: gate.x, y: gate.y + 20 };
}

function herd(S, time, dt) {
  const st = S.c9, h = st.c.herd, f = flags(S);
  const gate = { x: tx(h.gate[0]), y: ty(h.gate[1]) };
  const busy = S.busy();
  let all = true;
  for (const o of st.herd) {
    if (o.gone) continue;
    const d = Math.hypot(o.x - S.px, o.y - S.py);
    let sp = 12 * o.speed, fleeing = false;
    o.think -= dt;
    if (!busy && f[h.if] && !o.penned && d < 48) {
      // run from you, drifting toward the pen
      const ax = (o.x - S.px) / (d || 1), ay = (o.y - S.py) / (d || 1);
      const aim = penAim(gate, o);
      const gx = aim.x - o.x, gy = aim.y - o.y, gd = Math.hypot(gx, gy) || 1;
      const pull = Math.hypot(o.x - gate.x, o.y - gate.y) < 72 ? 1 : 0.3;
      // ostriches zigzag
      const wob = o.speed > 1.1 ? Math.sin(time / 160 + o.t) * 0.7 : 0;
      const vx = ax + gx / gd * pull - ay * wob, vy = ay + gy / gd * pull + ax * wob;
      const vd = Math.hypot(vx, vy) || 1;
      o.vx = vx / vd; o.vy = vy / vd; sp = 40 * o.speed; fleeing = true;
    } else if (o.think <= 0) {
      o.think = rand(900, 2600);
      const a = Math.random() * Math.PI * 2, idle = Math.random() < 0.45;
      o.vx = idle ? 0 : Math.cos(a); o.vy = idle ? 0 : Math.sin(a);
    }
    if (busy && !fleeing) sp = 0;
    const step = sp * dt / 1000;
    const before = { x: o.x, y: o.y };
    let moved = (o.vx || o.vy) && step && slide(S, o, o.vx * step, o.vy * step);
    if (o.penned && !inPen(S, o)) { o.x = before.x; o.y = before.y; o.think = 0; moved = false; }
    if (fleeing && !moved) {   // cornered: dodge sideways
      const s = Math.random() < 0.5 ? 1 : -1;
      slide(S, o, -o.vy * s * step * 1.5, o.vx * s * step * 1.5);
    }
    if (!o.penned && f[h.if] && inPen(S, o)) {
      o.penned = true;
      burst(S, S.sx(o.x), S.sy(o.y - 8), 0xffd75e, 8, 20);
      sfx.play('ok');
      const left = st.herd.filter(q => !q.penned).length;
      if (left) floatText(S, S.sx(o.x), S.sy(o.y - 30), `Penned! ${left} to go`, '#ffd75e');
    }
    if (!o.penned) all = false;
    o.t += dt;
    const moving = Math.hypot(o.x - before.x, o.y - before.y) > 0.01;
    o.img.setTexture(moving && Math.floor(o.t / (fleeing ? 110 : 220)) % 2 ? o.key + '_w' : o.key);
    if (Math.abs(o.x - before.x) > 0.05) o.img.setFlipX(o.x < before.x);
    o.img.setPosition(Math.round(o.x), Math.round(o.y));
    o.sh.setPosition(Math.round(o.x), Math.round(o.y) - 1);
  }
  if (all && f[h.if] && !f[h.done]) {
    S.apply({ set: [h.done] });
    sfx.play('phase');
    S.dialog.say([{ name: 'The pen', text: 'The giraffe, the ostriches and the zebras are all in the pen. Go and tell Zheng He.' }]);
  }
}

// ---------------------------------------------------------------- minigames

const GAME = {
  sort: { owner: 'woolman', title: 'Sort the crates' },
  dome: { owner: 'bru', title: 'Raise the dome' },
  fly: { owner: 'giotto', title: 'Find the painted fly' },
  sail: { owner: 'navigator', title: 'Steer by the stars' },
  chant: { owner: 'keeper', title: 'The genealogy chant' },
  wrote: { owner: 'venette', title: 'Who wrote it?' },
};

// Goods in the wool merchant's crates. In from Asia, or out from Europe?
export const CRATES = [
  ['Cinnamon', 'in'], ['Nutmeg', 'in'], ['Silk', 'in'], ['Sugar', 'in'], ['Perfume', 'in'], ['Jewels', 'in'],
  ['Wool', 'out'], ['Tin', 'out'], ['Copper', 'out'], ['Honey', 'out'], ['Salt', 'out'],
];

// Lines in our own words, after the two plague documents in the chapter.
export const WROTE = [
  ['It began in the land of darkness.', 'wardi'],
  ['China was not spared, and no fortress could stop it.', 'wardi'],
  ['It destroyed people in Cairo and came to Jerusalem.', 'wardi'],
  ['For believers it is a martyrdom and a reward.', 'wardi'],
  ['If someone says it spreads by infection, say God creates and recreates.', 'wardi'],
  ['Timid priests withdrew and left their work to braver men.', 'venette'],
  ['The sisters of the Hotel-Dieu nursed the sick without fear.', 'venette'],
  ['There was plenty of everything, yet everything was twice as dear.', 'venette'],
  ['Few could be found to teach children their grammar.', 'venette'],
  ['Men were more grasping than before, though they had more.', 'venette'],
];

function shuffle(a) { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }

function minigame(S, kind) {
  const st = S.c9, info = GAME[kind];
  if (!info || st.game) return;
  const root = S.panel(info.title);
  skipButton(S, root, () => finish(true));
  const g = { kind, root, t: 0, over: false, tick: () => {}, key: () => {} };
  st.game = g;

  const onKey = e => { if (!g.over) g.key(e.code); };
  const finish = won => {
    if (g.over) return;
    g.over = true;
    S.input.keyboard.off('keydown', onKey);
    S.time.delayedCall(g.quick ? 120 : (won ? 900 : 1300), () => {
      st.game = null;
      S.closeOverlay();
      if (won) {
        S.apply({ set: [kind + '_won'] });
        S.time.delayedCall(260, () => {
          const npc = S.npcs.find(n => n.def.id === info.owner && S.near(n, 60));
          if (npc && !S.busy()) S.talk(npc);
        });
      } else {
        S.dialog.say([{ name: 'Not this time', text: 'Talk to them again to have another go.' }]);
      }
    });
  };
  g.finish = finish;
  S.input.keyboard.on('keydown', onKey);
  // The learning version of this game (src/minigames/learn/ch9.js) replaces the old one.
  if (LEARN[kind]) { g.press = g.tick = g.key = () => {}; playLearn(S, root, LEARN[kind], won => { g.quick = true; finish(won); }); return; }
  root.add(button(S, W - 120, H - 46, 72, 16, 'Stop', () => { if (!g.over) finish(false); }));
  // the painted backdrop goes in just above the panel's own plain rectangle
  root.addAt(S.add.image(42, 26, panelArt(S, kind)).setOrigin(0), 2);
  g.msg = txt(S, 200, H - 62, '', { ox: 0.5, color: '#f3ecdc', wrap: 300, align: 'center' });   // left of the Stop button
  root.add(g.msg);
  ({ sort: gameSort, dome: gameDome, fly: gameFly, sail: gameSail, chant: gameChant, wrote: gameWrote })[kind](S, g);
}

// Two-way choice games (sort, wrote): a card in the middle, LEFT or RIGHT.
function choiceGame(S, g, cards, leftLabel, rightLabel, leftKey, need, maxMiss, sprite, winText) {
  const root = g.root;
  const deck = shuffle(cards.slice()).slice(0, need + maxMiss);
  let i = 0, hits = 0, misses = 0;
  // Sorting: a crate with a paper label. Who wrote it: a sheet of parchment,
  // the line written at the size of the game's other text and wrapped to fit.
  const card = sprite ? S.add.image(W / 2, 112, 'c9_mg_crate').setOrigin(119 / 246, 30 / 68)
    : S.add.image(W / 2, 112, 'c9_mg_parch').setOrigin(152 / 312, 36 / 80);
  const word = txt(S, W / 2, 112, '', { ox: 0.5, oy: 0.5, color: '#2a1c12', align: 'center', wrap: sprite ? 142 : 278 });
  const score = txt(S, W / 2, 58, '', { ox: 0.5, color: '#ffd75e' });
  root.add([card, word, score]);
  const lb = button(S, 64, 160, 150, 24, '< ' + leftLabel, () => pick('L'));
  const rb = button(S, W - 214, 160, 150, 24, rightLabel + ' >', () => pick('R'));
  root.add([lb, rb]);
  const show = () => {
    score.setText(`Right ${hits}/${need}     Wrong ${misses}/${maxMiss}`);
    word.setText(i < deck.length ? deck[i][0] : '');
  };
  const pick = side => {
    if (g.over || i >= deck.length) return;
    const ok = (deck[i][1] === leftKey) === (side === 'L');
    if (ok) { hits++; sfx.play('ok'); floatText(S, side === 'L' ? 140 : W - 140, 140, 'Right!', '#7ad65a').setDepth(450); }
    else { misses++; sfx.play('bad'); S.cameras.main.shake(120, 0.003); floatText(S, side === 'L' ? 140 : W - 140, 140, 'Wrong', '#ff8a8a').setDepth(450); }
    i++;
    S.tweens.add({ targets: [card, word], x: W / 2 + (side === 'L' ? -12 : 12), duration: 70, yoyo: true });
    show();
    if (hits >= need) { g.msg.setText(winText); return g.finish(true); }
    if (misses >= maxMiss || i >= deck.length) { g.msg.setText('Too many mistakes. Try again.'); return g.finish(false); }
  };
  g.key = code => { if (code === 'ArrowLeft' || code === 'KeyA') pick('L'); if (code === 'ArrowRight' || code === 'KeyD') pick('R'); };
  show();
}

function gameSort(S, g) {
  g.msg.setText('LEFT (or tap) for goods coming in from Asia, RIGHT for goods going out');
  choiceGame(S, g, CRATES, 'In from Asia', 'Out from Europe', 'in', 8, 3, 'c9_crate_icon', 'All sorted! Spices and silks in, wool and metal out.');
}

function gameWrote(S, g) {
  g.msg.setText('LEFT for Ibn al-Wardi, RIGHT for Jean de Venette');
  choiceGame(S, g, WROTE, 'Ibn al-Wardi', 'Jean de Venette', 'wardi', 7, 3, null, 'Right every time. Two writers, one plague.');
}

// Brunelleschi's dome: a crane arm swings, press SPACE when the rib lines up.
function gameDome(S, g) {
  const root = g.root;
  const cx = W / 2, cy = 170;
  const dome = S.add.graphics();
  root.add(dome);
  const ribs = 8;
  const slots = [];
  for (let i = 0; i < ribs; i++) slots.push(Math.PI + Math.PI * (i + 0.5) / ribs);
  // the crane: a timber arm with its shadow, a brass hook
  const armSh = S.add.rectangle(cx + 2, cy + 2, 70, 4, 0x1a0c2a, 0.3).setOrigin(0, 0.5);
  const arm = S.add.rectangle(cx, cy, 70, 4, 0xa87848).setOrigin(0, 0.5).setStrokeStyle(1, 0x4a3020);
  const hook = S.add.rectangle(0, 0, 8, 8, 0xffd75e).setStrokeStyle(1, 0x3a2808);
  const score = txt(S, W / 2, 52, '', { ox: 0.5, color: '#ffd75e' });
  root.add([armSh, arm, hook, score]);
  let placed = 0, misses = 0, ang = Math.PI, dir = 1, speed = 1.4;
  // The drum and the scaffolds are on the backdrop. Only the dome itself is
  // drawn here: the upper half of an ellipse, standing on the drum.
  const arc = (rx, ry, a0 = Math.PI, a1 = Math.PI * 2, n = 18) => { const pts = []; for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * i / n; pts.push({ x: cx + Math.cos(a) * rx, y: cy + Math.sin(a) * ry }); } return pts; };
  const RINGS = [1, 2, 3].map(r => arc(80 * r / 3.4, 70 * r / 3.4)), SHELL = arc(74, 66), TILES = arc(72, 64);
  const LIT = [{ x: cx, y: cy }].concat(arc(70, 62, Math.PI * 1.08, Math.PI * 1.42, 8));
  const draw = () => {
    dome.clear();
    if (placed >= ribs) {
      // finished: red tiles, the light on the left flank, white ribs, the lantern
      dome.fillStyle(0x7a3020, 1).fillPoints(SHELL, true).fillStyle(0xb8563a, 1).fillPoints(TILES, true);
      dome.fillStyle(0xe08a62, 0.55).fillPoints(LIT, true);
      dome.fillStyle(0x1a0c2a, 0.22).fillPoints([{ x: cx, y: cy }].concat(arc(72, 64, Math.PI * 1.7, Math.PI * 2, 6)), true);
      dome.fillStyle(0xf1ece0, 1).fillRect(cx - 4, cy - 76, 8, 13).fillStyle(0xc9b89a, 1).fillRect(cx + 2, cy - 76, 2, 13);
      dome.fillStyle(0xffd75e, 1).fillCircle(cx, cy - 79, 3);
    } else {
      dome.fillStyle(0x2a2030, 0.22).fillPoints(TILES, true);        // the hollow where the dome will stand
    }
    // ties drawn as rings
    dome.lineStyle(1, placed >= ribs ? 0x7a3020 : 0x6a5a44, 0.7);
    for (const ring of RINGS) dome.strokePoints(ring, false);
    // the next slot glows
    const nx = slots[placed];
    if (nx !== undefined) {
      dome.lineStyle(2, 0xffd75e, 0.5 + 0.3 * Math.sin(S.time.now / 120));
      dome.lineBetween(cx, cy, cx + Math.cos(nx) * 72, cy + Math.sin(nx) * 64);
    }
    for (let i = 0; i < placed; i++) {
      const a = slots[i], done = placed >= ribs;
      if (!done) dome.lineStyle(4, 0x1a0c2a, 0.3).lineBetween(cx + 2, cy + 1, cx + Math.cos(a) * 72 + 2, cy + Math.sin(a) * 64 + 1);
      dome.lineStyle(4, done ? 0xe8e0cc : 0xb8563a, 1).lineBetween(cx, cy, cx + Math.cos(a) * 72, cy + Math.sin(a) * 64);
      dome.lineStyle(1, done ? 0xffffff : 0xe08a62, 1).lineBetween(cx, cy - 1, cx + Math.cos(a) * 70, cy + Math.sin(a) * 62 - 1);
    }
    score.setText(`Ribs ${placed}/${ribs}     Misses ${misses}/3`);
  };
  g.msg.setText('Press SPACE (or tap) when the crane lines up with the glowing slot');
  g.tick = dt => {
    if (g.over) return;
    ang += dir * speed * dt / 1000;
    if (ang > Math.PI * 2) { ang = Math.PI * 2; dir = -1; } else if (ang < Math.PI) { ang = Math.PI; dir = 1; }
    arm.setRotation(ang); armSh.setRotation(ang);
    hook.setPosition(cx + Math.cos(ang) * 72, cy + Math.sin(ang) * 64);
    draw();
  };
  const press = () => {
    if (g.over || placed >= ribs) return;
    let d = Math.abs(ang - slots[placed]);
    if (d < 0.11) {
      placed++; sfx.play('hit'); speed += 0.18;
      floatText(S, hook.x, hook.y - 8, placed % 2 ? 'Big rib!' : 'Thin ribs!', '#ffd75e').setDepth(450);
      if (placed >= ribs) { g.msg.setText('Tied together with nine sets of ties. The dome stands!'); sfx.play('phase'); draw(); g.finish(true); }
    } else {
      misses++; sfx.play('bad'); S.cameras.main.shake(120, 0.003);
      if (misses >= 3) { g.msg.setText('The rib slipped. Try again.'); g.finish(false); }
    }
  };
  g.key = code => { if (code === 'Space' || code === 'Enter') press(); };
  root.list[0].on('pointerdown', press);
  draw();
}

// Giotto's fly: a magnifier sweeps the portrait, press SPACE when it is over
// the fly painted on the nose. It sweeps faster each time.
function gameFly(S, g) {
  const root = g.root;
  const pic = S.add.image(W / 2, 140, 'c9_portrait').setScale(2);
  const fly = S.add.image(0, 0, 'c9_fly').setScale(2);
  const lens = S.add.image(0, 0, 'c9_mg_lens').setOrigin(15 / 42, 15 / 42);   // the ring's centre is the lens's position
  const score = txt(S, W / 2, 52, '', { ox: 0.5, color: '#ffd75e' });
  root.add([pic, fly, lens, score]);
  const x0 = W / 2 - 60, x1 = W / 2 + 60, y0 = 84, y1 = 196;
  let hits = 0, misses = 0, lx = x0, ly = y0, vx = 70, vy = 52;
  const place = () => fly.setPosition(W / 2 + 1, 135);   // always on the nose, where Giotto painted it
  const show = () => score.setText(`Found ${hits}/3     Misses ${misses}/4`);
  place(); show();
  g.msg.setText('Press SPACE (or tap) when the magnifier is over the painted fly');
  g.tick = dt => {
    if (g.over) return;
    lx += vx * dt / 1000; ly += vy * dt / 1000;
    if (lx < x0 || lx > x1) { vx = -vx; lx = Math.max(x0, Math.min(x1, lx)); }
    if (ly < y0 || ly > y1) { vy = -vy; ly = Math.max(y0, Math.min(y1, ly)); }
    lens.setPosition(lx, ly);
    fly.setAlpha(Math.hypot(lx - fly.x, ly - fly.y) < 14 ? 1 : 0.55);
  };
  const press = () => {
    if (g.over) return;
    if (Math.hypot(lx - fly.x, ly - fly.y) <= 10) {
      hits++; sfx.play('ok');
      floatText(S, fly.x, fly.y - 12, 'Swat!', '#ffd75e').setDepth(450);
      vx *= 1.25; vy *= 1.25; place();
      if (hits >= 3) { g.msg.setText('Cimabue tries to swat it. It is only paint!'); g.finish(true); }
    } else {
      misses++; sfx.play('bad'); S.cameras.main.shake(120, 0.003);
      if (misses >= 4) { g.msg.setText('Cimabue is back. Try again.'); g.finish(false); }
    }
    show();
  };
  g.key = code => { if (code === 'Space' || code === 'Enter') press(); };
  root.list[0].on('pointerdown', press);
}

// The astrolabe: keep the guide star at the right height while the ship sails.
function gameSail(S, g) {
  const root = g.root;
  // The night sky and the sea are on the backdrop. This is the frame of the
  // astrolabe's sight, between its two brass scales.
  const sky = S.add.rectangle(70, 54, W - 140, 120).setOrigin(0).setStrokeStyle(1, 0xc9a860);
  root.add(sky);
  const band = S.add.rectangle(70, 0, W - 140, 16, 0x7df0ff, 0.2).setOrigin(0, 0.5);
  const line = S.add.rectangle(70, 0, W - 140, 1, 0x7df0ff, 0.9).setOrigin(0, 0.5);
  const halo = S.add.image(W / 2, 110, 'glow').setTint(0xffd75e).setAlpha(0.55).setScale(0.7);
  const star = S.add.star(W / 2, 110, 5, 4, 9, 0xffd75e).setStrokeStyle(1, 0x8a5a10);
  const ship = S.add.image(90, 205, 'c9_mg_ship').setOrigin(0.5, 1);
  root.add(halo);
  const barBg = S.add.rectangle(100, 206, W - 200, 6, 0x2a2030).setOrigin(0).setStrokeStyle(1, 0xe8b84a);
  const bar = S.add.rectangle(101, 207, 1, 4, 0x7ad65a).setOrigin(0);
  const up = button(S, W - 64, 70, 26, 22, 'UP', () => { push = -1; });
  const dn = button(S, W - 64, 140, 26, 22, 'DN', () => { push = 1; });
  root.add([band, line, star, ship, barBg, bar, up, dn]);
  let y = 110, v = 0, push = 0, held = 0, progress = 0, off = 0, target = 100;
  const keys = S.input.keyboard.addKeys('UP,DOWN,W,S');
  g.msg.setText('UP and DOWN (or the buttons) keep the gold star on the blue line');
  g.tick = dt => {
    if (g.over) return;
    g.t += dt;
    target = 110 + Math.sin(g.t / 1700) * 34 + Math.sin(g.t / 610) * 8;   // the ship rolls and the course bends
    band.setY(target); line.setY(target);
    let p = push;
    if (keys.UP.isDown || keys.W.isDown) p = -1;
    if (keys.DOWN.isDown || keys.S.isDown) p = 1;
    if (push) { held += dt; if (held > 160) { push = 0; held = 0; } }
    v += (p * 220 + Math.sin(g.t / 300) * 60) * dt / 1000;   // swell
    v *= 0.94;
    y = Math.max(60, Math.min(168, y + v * dt / 1000 * 10));
    star.setY(y); halo.setY(y);
    const onLine = Math.abs(y - target) < 9;
    star.setFillStyle(onLine ? 0xffd75e : 0xff8a5e);
    if (onLine) progress += dt / 18000; else off += dt;
    bar.setSize(Math.max(1, (W - 202) * Math.min(1, progress)), 4);
    ship.setX(90 + (W - 180) * Math.min(1, progress));
    if (progress >= 1) { g.msg.setText('Land ho! The Azores!'); sfx.play('phase'); g.finish(true); }
    else if (off > 9000) { g.msg.setText('Lost at sea. The navigator takes the helm back.'); sfx.play('bad'); g.finish(false); }
    else g.msg.setText(onLine ? 'On course! Keep it there.' : `Off course! ${Math.max(0, Math.ceil((9000 - off) / 1000))}`);
  };
  g.key = () => {};
}

// The genealogy chant: watch the drum beats, then repeat them.
function gameChant(S, g) {
  const root = g.root;
  const dirs = ['ArrowUp', 'ArrowRight', 'ArrowDown', 'ArrowLeft'];
  const pos = [[W / 2, 84], [W / 2 + 46, 124], [W / 2, 164], [W / 2 - 46, 124]];
  // Each drum is drawn twice: the small one is what you tap (the same size as
  // ever, and all but invisible), the large one on the mat is what you see.
  const taps = pos.map(([x, y], i) => {
    const d = S.add.image(x, y, 'c9_drum').setAlpha(0.01).setInteractive({ useHandCursor: true });
    d.on('pointerdown', () => press(i));
    return d;
  });
  const drums = pos.map(([x, y]) => S.add.image(x, y + 2, 'c9_mg_drum'));
  const arrows = ['^', '>', 'v', '<'].map((s, i) => txt(S, pos[i][0], pos[i][1] - 10, s, { ox: 0.5, oy: 0.5, color: '#5a3020' }));
  const canoeSh = S.add.ellipse(W / 2 + 2, 134, 40, 6, 0x000000, 0.3);
  const canoe = S.add.image(W / 2, 124, 'c9_canoe_icon');
  const score = txt(S, W / 2, 48, '', { ox: 0.5, color: '#ffd75e' });
  root.add([...taps, ...drums, ...arrows, canoeSh, canoe, score]);
  const seq = [];
  let round = 0, showing = true, at = 0, timer = 0, misses = 0;
  const ROUNDS = 4;
  const flash = i => {
    drums[i].setTint(0xffd75e);
    S.time.delayedCall(220, () => drums[i].clearTint());
    sfx.play('drum');
  };
  const next = () => {
    round++;
    if (round > ROUNDS) { g.msg.setText('Every generation, back to the first canoes!'); return g.finish(true); }
    seq.push(Math.floor(Math.random() * 4));
    if (round === 1) seq.push(Math.floor(Math.random() * 4));
    showing = true; at = 0; timer = 600;
    g.msg.setText('Listen...');
  };
  const show = () => score.setText(`Generation ${Math.min(round, ROUNDS)}/${ROUNDS}     Misses ${misses}/3`);
  const press = i => {
    if (g.over || showing) return;
    flash(i);
    if (i === seq[at]) {
      at++;
      if (at >= seq.length) { sfx.play('ok'); show(); S.time.delayedCall(500, () => { if (!g.over) { next(); show(); } }); showing = true; }
    } else {
      misses++; sfx.play('bad'); S.cameras.main.shake(120, 0.003); show();
      if (misses >= 3) { g.msg.setText('The line is broken. Try again.'); return g.finish(false); }
      showing = true; at = 0; timer = 700; g.msg.setText('Again. Listen...');
    }
  };
  g.tick = dt => {
    if (g.over || !showing) return;
    timer -= dt;
    if (timer > 0) return;
    if (at < seq.length) { flash(seq[at]); at++; timer = 520; }
    else { showing = false; at = 0; g.msg.setText('Your turn: arrow keys or tap the drums'); }
  };
  g.key = code => { const i = dirs.indexOf(code); if (i >= 0) press(i); };
  next(); show();
}

// ---------------------------------------------------------------- the goal arrow

// Where each quest step happens: [area, what to point at]. "what" is a
// person's id (or a list, nearest wins), a special target, or a function of
// the flags for steps that move around.
const GOALS = {
  map_met: ['genoa', 'mapmaker'],
  'chart>=5': ['genoa', 'mapmaker'],
  chart_done: ['genoa', 'mapmaker'],
  sort_done: ['genoa', 'woolman'],
  compass_done: ['genoa', 'compassmaker'],
  vivaldi_gone: ['genoa', 'vivaldi1'],
  zheng_met: ['fleet', 'zhenghe'],
  animals_done: ['fleet', 'animal'],
  fleet_done: ['fleet', 'zhenghe'],
  halted: ['fleet', 'ripple'],
  halt_heard: ['fleet', 'messenger'],
  sister_met: ['plague', 'sister'],
  'fed>=5': ['plague', f => f.carrying ? 'station' : 'cook'],
  plague_done: ['plague', 'sister'],
  wrote_done: ['plague', 'venette'],
  dome_done: ['florence', 'bru'],
  fly_done: ['florence', 'giotto'],
  flor_done: ['florence', 'bru'],
  henry_met: ['portugal', 'henry'],
  ship_done: ['portugal', 'shipwright'],
  azores: ['portugal', 'navigator'],
  port_done: ['portugal', 'henry'],
  chief_met: ['hawaii', 'chief'],
  'land>=3': ['hawaii', f => giftsLeft(f).length ? giftsLeft(f) : 'station'],
  chief_ok: ['hawaii', 'chief'],
  chant_done: ['hawaii', 'keeper'],
  'shards>=22': [null, 'shard'],
  never: ['genoa', 'gate'],
};

const stepKey = s => [].concat(s.done)[0];
const goalOf = s => s && (GOALS[stepKey(s)] || s.door);   // a step inside a building brings its own door

// The goal line and arrow follow the first unfinished step that happens in
// the area you are in, else the next place to visit for the chart.
function pickGoal(S) {
  const st = S.c9;
  const steps = [];
  for (const q of S.world.quests || []) {
    if (q.start && !S.ok(q.start)) continue;
    const step = q.steps.find(x => !S.ok(x.done));
    if (step) steps.push(step);
  }
  // The chart only fills as other places are finished, so it is the goal last.
  const real = steps.filter(x => stepKey(x) !== 'chart>=5');
  const here = real.find(x => (goalOf(x) || [])[0] === st.id);
  const away = real.find(x => (goalOf(x) || [])[0]);
  const pick = here || away || steps[0];
  if (pick) {
    st.goal = goalOf(pick) || null;
    S.goalText = pick.text;
    // with a load in your hands, the goal line says where it goes
    const f = flags(S), left = st.stations.filter(s => held(f).includes(s.item) && !f['got_' + s.id]);
    const more = st.id === 'hawaii' && giftsLeft(f).length;   // collect the rest first
    if (f.carrying && left.length && !more && st.goal && st.goal[0] === st.id) S.goalText = `${pick.text}: take it to the ${left[0].name || 'spot'} under the arrow`;
  }
  else st.goal = S.state.shards >= S.need ? GOALS.never : GOALS['shards>=22'];
}

// How many shards in an area are still waiting to be picked up.
function shardsLeft(S, id) {
  const rows = S.world.areas[id].map || [];
  let n = 0;
  rows.forEach((row, y) => { for (let x = 0; x < row.length; x++) if (row[x] === '*' && !S.state.taken[`${id}:${x},${y}`]) n++; });
  return n;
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
  const st = S.c9, g = st.goal;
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
  if (what === 'animal') return near(st.herd.filter(o => !o.penned && !o.gone).map(o => ({ x: o.x, y: o.y, h: 22 })));
  if (what === 'station') return near(st.stations.filter(s => held(f).includes(s.item) && !f['got_' + s.id]).map(s => ({ x: s.x, y: s.y, h: 14 })));
  if (what === 'ripple') return near(S.items.filter(it => it.def.sprite === 'c9_ripple' && it.img.visible).map(it => ({ x: it.x, y: it.y, h: 16 })));
  if (what === 'shard') {
    const here = near((S.shards || []).filter(s => !S.state.taken[s.eid] && s.img.active !== false).map(s => ({ x: s.x, y: s.y, h: 14 })));
    if (here) return here;
    // None left here: point the way to the nearest place that still has some.
    const order = Object.keys(S.world.areas).filter(a => a !== st.id && shardsLeft(S, a) > 0)
      .map(a => [a, nextExit(S, st.id, a)]).filter(([, ch]) => ch && S.exits[ch] && S.exits[ch].length);
    if (!order.length) return null;
    const spots = S.exits[order[0][1]], e = spots[Math.floor(spots.length / 2)];
    return { x: e.x, y: e.y, h: 6 };
  }
  if (String(what).startsWith('door:')) return doorTarget(S, what);
  if (what === 'gate') return S.gate ? { x: S.gate.x, y: S.gate.y, h: 40 } : null;
  const names = [].concat(what);
  return near(S.npcs.filter(n => names.includes(n.def.id) && n.img.visible && n.x > -900).map(n => ({ x: n.x, y: n.y, h: 34 })));
}

function goalArrow(S, time) {
  const st = S.c9, a = st.goalArrow;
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

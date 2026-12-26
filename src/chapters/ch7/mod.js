// Chapter 7: African Civilizations and the Spread of Islam. The chapter's own gameplay.
//
// The world data (data/chapters/ch7-african-civilizations.json, made by
// tools/build_ch7_world.py) puts a "c7" block on each area. This module reads
// it and adds what makes each place play differently:
//   Timbuktu   tears in time to the coast and to Zimbabwe, a clay-patching game
//   village    a race against the neighbors to clear the scrub, then planting
//              six hills before the first rains soak in, and the griot's tale
//              of Sundiata's mare jumping the ravine
//   Kilwa      loading the Chinese fleet before the monsoon wind turns
//   Zimbabwe   stacking a wall of cut stone with no mortar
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
import { dressPanel, backdrop, sweepLine, groundShadow } from '../ch4/gamepanel.js';
import { playLearn } from '../../minigames/learn.js';
import { LEARN } from '../../minigames/learn/ch7.js';

const ITEM_NAMES = { ivory: 'ivory tusks', gold: 'a bag of gold', wood: 'rare wood' };

// One trip: you can pick up from every pile before going to the pier.
// (f.carryItem alone covers a save made while carrying a single load.)
const held = f => Object.keys(ITEM_NAMES).filter(k => f['hold_' + k] || (f.carrying && f.carryItem === k));
const SHORT = { ivory: 'ivory', gold: 'gold', wood: 'rare wood' };
const listText = names => names.length < 2 ? names.join('') : names.slice(0, -1).join(', ') + ' and ' + names[names.length - 1];
const carryText = f => { const have = held(f); return 'Carrying ' + (have.length > 1 ? listText(have.map(k => SHORT[k])) : ITEM_NAMES[have[0]] || 'a load'); };
const perPile = st => st.c.load.need / st.c.load.piles.length;
const openPiles = (S) => S.c7.piles.filter(p => !held(S.state.flags).includes(p.item));

const tx = x => x * TILE + 8;
const ty = y => y * TILE + 14;
const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const flags = S => S.state.flags;
// a fixed shuffle, so the scrub grows in the same places each visit
const hash = (x, y, s) => { let h = (x * 374761393 + y * 668265263 + s * 2147483647) | 0; h = (h ^ (h >>> 13)) * 1274126177; return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };

export function boot(scene) { paintWorlds(scene, WORLDS); paintArt(scene); }

// ---------------------------------------------------------------- set up

export function create(S) {
  paintArt(S);   // already painted at boot; this is a cheap safety net
  const st = S.c7 = { people: [] };

  // A small HUD line under the top bar: the race score, the cargo and the
  // wind, what you carry, how many lost things you have found.
  st.hudBg = S.add.rectangle(2, 17, 10, 13, 0x000000, 0.55).setOrigin(0).setDepth(100).setVisible(false);
  st.hud = txt(S, 6, 16, '', { color: '#ffd75e' }).setDepth(101);

  // The goal arrow: bobs over the next person or place, or sits at the screen
  // edge pointing the way (to the right gate when the goal is in another area).
  st.goalArrow = S.add.image(0, 0, 'c7_goal').setDepth(102).setVisible(false);

  const orig = S.refresh.bind(S);
  S.refresh = () => { orig(); refresh(S); };
}

function setHud(S, str) {
  const st = S.c7;
  st.hud.setText(str || '');
  st.hudBg.setVisible(!!str).setSize(st.hud.width + 9, 13);
}

function visible(S, def) {
  if (def.showIf && !S.ok(def.showIf)) return false;
  if (def.hideIf && S.ok(def.hideIf)) return false;
  return true;
}

function hudText(S) {
  const st = S.c7, f = flags(S);
  if (st.race && st.race.on) return `You ${st.race.you}   Neighbors ${st.race.them}`;
  if (st.load) return `Cargo ${st.load.cargo}/${st.c.load.need}   Wind turns in ${Math.max(0, Math.ceil(st.load.t / 1000))}s` + (f.carrying ? '   ' + carryText(f) : '');
  if (f.carrying) return carryText(f);
  if (st.id === 'timbuktu' && f.books_start && !f.books_done && (f.books || 0) < 4) return `Lost books ${f.books || 0}/4`;
  if (st.id === 'zimbabwe' && f.birds_start && !f.birds_done && (f.birds || 0) < 3) return `Bird carvings ${f.birds || 0}/3`;
  if (st.id === 'village' && f.plant_start && !f.planted) return `Hills planted ${st.plots.filter(p => f['plot' + p.i]).length}/${st.plots.length}`;
  return '';
}

function refresh(S) {
  const st = S.c7;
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
  pickGoal(S);
}

// ---------------------------------------------------------------- areas

export function enterArea(S, id) {
  const st = S.c7;
  const area = S.area || S.world.areas[id];
  const c = area.c7;
  if (st.race) endRace(S);
  Object.assign(st, { id, c, people: [], decor: [], tears: [], brush: [], plots: [], piles: [], race: null, load: null, carryImg: null });
  if (!c) { setHud(S, ''); return; }
  const f = flags(S), world = WORLDS[id], swap = (world && world.swap) || {}, drop = (world && world.drop) || [];
  st.scene = null;

  // A load does not travel between times and places.
  if (f.carrying && f.carryArea !== id) dropLoad(S);

  // Buildings and props, each with its own shading and cast shadow.
  for (const [key0, x, y, opt] of c.decor || []) {
    if (drop.includes(key0 + '@' + x + ',' + y)) continue;
    const key = swap[key0 + '@' + x] || swap[key0] || key0;
    const img = S.add.image(tx(x) + ((opt && opt.dx) || 0), y * TILE + 16, key).setOrigin(0.5, 1);
    S.layer.add(img);
    st.decor.push({ img, key, opt });
  }

  st.scene = world ? buildWorld(S, world) : null;   // the painted place, see worlds.js

  // Flat things on the ground (drifts of sand, trodden earth, mats): drawn under
  // every shadow and every pair of feet.
  for (const [key, x, y, opt] of world ? [] : c.ground || []) {
    const img = S.add.image(tx(x) + ((opt && opt.dx) || 0), y * TILE + 8 + ((opt && opt.dy) || 0), key);
    if (opt && opt.flip) img.setFlipX(true);
    S.shadows.addAt(img, 0);
  }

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

  // Tears in time stand on the exits that cross time.
  for (const ch of c.tears || []) {
    for (const e of (S.exits && S.exits[ch]) || []) {
      const img = S.add.image(e.x, e.y + 2, 'c7_tear').setOrigin(0.5, 1).setAlpha(0.9);
      S.layer.add(img);
      const glow = S.add.image(e.x, e.y - 12, 'glow').setTint(0xb06bff).setAlpha(0.5);
      S.shadows.add(glow);
      st.tears.push(img);
    }
  }

  if (c.race && !f[c.race.done]) makeBrush(S);
  if (c.plots && S.ok(c.plots.if)) makePlots(S);
  if (c.plots && f.plant_start && !f.feast) S.buildAmbient('rain');
  if (c.load) st.piles = c.load.piles.map(p => ({ ...p, x: tx(p.at[0]), y: p.at[1] * TILE + 12 }));

  // what you carry floats over your head
  st.carryImg = S.add.image(S.px, S.py - 30, 'c7_c_' + (f.carryItem || 'ivory')).setVisible(!!f.carrying);
  S.topLayer.add(st.carryImg);
}

// ---------------------------------------------------------------- acts

export function act(S, str) {
  const st = S.c7;
  const [what, arg] = str.split(':');
  if (what === 'race') startRace(S);
  else if (what === 'rain') { S.buildAmbient('rain'); makePlots(S); sfx.play('whoosh'); }
  else if (what === 'load') startLoad(S);
  else if (what === 'game') S.time.delayedCall(120, () => minigame(S, arg));
  if (st && st.c) setHud(S, hudText(S));
}

function carry(S, item) {
  const st = S.c7, f = flags(S);
  const items = held(f).concat(item);   // keep what is already in your arms
  f.carrying = 1; f.carryItem = item; f.carryArea = st.id;
  for (const k of items) f['hold_' + k] = 1;
  if (st.carryImg) st.carryImg.setTexture('c7_c_' + item).setVisible(true);
  sfx.play('pickup');
  floatText(S, S.sx(S.px), S.sy(S.py - 34), 'Picked up ' + (ITEM_NAMES[item] || item), '#ffd75e');
  setHud(S, hudText(S));
}

function dropLoad(S) {
  const f = flags(S);
  delete f.carrying; delete f.carryItem; delete f.carryArea;
  for (const k of Object.keys(ITEM_NAMES)) delete f['hold_' + k];
  if (S.c7.carryImg) S.c7.carryImg.setVisible(false);
  S.speedMul = 1;
}

// ---------------------------------------------------------------- the frame

export function update(S, time, dt) {
  const st = S.c7;
  if (!st || !st.c) return;
  if (st.game) { st.game.tick(dt); return; }
  if (st.scene) tickWorld(S, st.scene, time);
  for (const t of st.tears) t.setTexture(Math.floor(time / 220) % 2 ? 'c7_tear2' : 'c7_tear');
  for (const b of st.brush) if (!b.done) b.img.setY(b.y + 2 + (Math.floor(time / 600 + b.i) % 2 ? 0 : 0.5));

  const f = flags(S);
  if (st.carryImg && f.carrying) st.carryImg.setPosition(S.snap(S.px), S.snap(S.py - 30 + Math.sin(time / 200)));
  goalArrow(S, time);
  if (S.busy()) return;

  if (st.race && st.race.on) race(S, time, dt);
  if (st.plots.length && f.plant_start && !f.planted) plant(S);
  if (st.load) loading(S, dt);
}

function walkFrame(S, img, key, moving, t, vx, vy) {
  const step = moving && Math.floor(t / 170) % 2 === 1;
  const up = vy < 0 && Math.abs(vy) > Math.abs(vx);
  img.setTexture(S.frame(key, step, up));
  if (Math.abs(vx) > 0.1) img.setFlipX(vx < 0);
}

// ---------------------------------------------------------------- the village: clearing the scrub

// Clumps of scrub on free tiles of the field, in a fixed pattern.
function makeBrush(S) {
  const st = S.c7, R = st.c.race, [fx, fy, fw, fh] = R.field;
  const spots = [];
  for (let j = fy; j < fy + fh; j++) for (let i = fx; i < fx + fw; i++) if (S.free(tx(i), ty(j))) spots.push([i, j]);
  spots.sort((a, b) => hash(a[0], a[1], 7) - hash(b[0], b[1], 7));
  st.brush = spots.slice(0, R.n).map(([i, j], k) => {
    const x = tx(i), y = j * TILE + 8;
    const img = S.add.image(x, y + 2, k % 3 ? 'c7_brush' : 'c7_brush2').setOrigin(0.5, 1);
    S.layer.add(img);
    return { i: k, x, y, img, done: false, by: null };
  });
}

function startRace(S) {
  const st = S.c7, R = st.c.race;
  if (!R || flags(S)[R.done]) return;
  if (!st.brush.length) makeBrush(S);
  if (st.race) endRace(S);
  for (const b of st.brush) { b.done = false; b.by = null; b.img.setVisible(true).setAlpha(1); }
  // the neighbors start from the far side of the field
  const [fx, fy, fw, fh] = R.field;
  const rivals = [];
  for (let k = 0; k < R.rivals; k++) {
    const x = tx(fx) + 4, y = ty(fy + 1 + Math.round(k * (fh - 2) / Math.max(1, R.rivals - 1)));
    const img = S.add.image(x, y, 'c7_worker').setOrigin(0.5, 1);
    S.layer.add(img);
    rivals.push({ img, x, y, t: k * 90, target: null, work: 0, sh: S.shadow(x, y) });
  }
  st.race = { on: true, you: 0, them: 0, rivals };
  sfx.play('drum');
  floatText(S, S.sx(S.px), S.sy(S.py - 40), 'Go!', '#ffd75e', { title: true });
}

function endRace(S) {
  const st = S.c7;
  if (!st.race) return;
  for (const r of st.race.rivals) { r.img.destroy(); r.sh.destroy(); }
  st.race = null;
}

function clearBrush(S, b, mine) {
  const st = S.c7;
  b.done = true;
  b.img.setVisible(false);
  burst(S, S.sx(b.x), S.sy(b.y - 4), mine ? 0xc9a860 : 0x8a7a4a, 10, 22);
  if (mine) { st.race.you++; sfx.play('hit'); floatText(S, S.sx(b.x), S.sy(b.y - 20), '+1', '#ffd75e'); }
  else st.race.them++;
  setHud(S, hudText(S));
}

function race(S, time, dt) {
  const st = S.c7, rc = st.race, R = st.c.race;
  const me = { x: S.px, y: S.py - 4 };
  for (const b of st.brush) if (!b.done && dist(b, me) < 11) clearBrush(S, b, true);

  for (const r of rc.rivals) {
    if (r.target && r.target.done) { r.target = null; r.work = 0; }
    if (!r.target) {
      const taken = new Set(rc.rivals.map(o => o.target));
      const left = st.brush.filter(b => !b.done && !taken.has(b));
      left.sort((a, b) => dist(a, r) - dist(b, r));
      r.target = left[0] || null;
    }
    let moving = false, vx = 0, vy = 0;
    if (r.target) {
      const d = dist(r, { x: r.target.x, y: r.target.y + 6 });
      if (d > 3) {
        const sp = 34 * dt / 1000;
        vx = (r.target.x - r.x) / d; vy = (r.target.y + 6 - r.y) / d;
        r.x += vx * Math.min(sp, d); r.y += vy * Math.min(sp, d); moving = true;
      } else if ((r.work += dt) > 520) { clearBrush(S, r.target, false); r.target = null; r.work = 0; }
      else if (Math.floor(r.work / 160) % 2) r.img.setY(r.y - 1);
    }
    r.t += dt;
    walkFrame(S, r.img, 'c7_worker', moving, r.t, vx, vy);
    r.img.setPosition(Math.round(r.x), Math.round(r.y));
    r.sh.setPosition(Math.round(r.x), Math.round(r.y) - 1);
  }

  if (st.brush.every(b => b.done)) {
    const { you, them } = rc;
    rc.on = false;
    S.time.delayedCall(600, () => endRace(S));
    if (you >= R.win) {
      sfx.play('phase');
      S.apply({ set: [R.done] });
      S.dialog.say([{ name: 'Village Elder', text: `You cleared ${you}, the neighbors cleared ${them}. We win! Come and see me.` }]);
    } else {
      sfx.play('bad');
      S.dialog.say([{ name: 'Village Elder', text: `The neighbors cleared ${them} and we cleared only ${you}. Talk to me and we will race them again.` }]);
    }
  }
}

// ---------------------------------------------------------------- the village: planting at the first rains

function makePlots(S) {
  const st = S.c7, P = st.c.plots;
  if (!P || st.plots.length) return;
  const f = flags(S);
  st.plots = P.at.map(([i, j], k) => {
    const img = S.add.image(tx(i), j * TILE + 8, f['plot' + (k + 1)] ? 'c7_sprout' : 'c7_plot');
    S.shadows.add(img);
    return { i: k + 1, x: tx(i), y: j * TILE + 8, img };
  });
}

function plant(S) {
  const st = S.c7, f = flags(S);
  const me = { x: S.px, y: S.py - 5 };
  for (const p of st.plots) {
    if (f['plot' + p.i] || dist(p, me) > 9) continue;
    S.apply({ set: ['plot' + p.i] });
    p.img.setTexture('c7_sprout');
    burst(S, S.sx(p.x), S.sy(p.y), 0x6a4428, 10, 20);
    sfx.play('ok');
    floatText(S, S.sx(p.x), S.sy(p.y - 16), 'Millet and sorghum planted', '#9ad870');
    if (st.plots.every(q => flags(S)['plot' + q.i])) {
      S.apply({ set: [st.c.plots.done] });
      S.dialog.say([{ name: 'Planted', text: 'All six hills are planted, and the rain is soaking in. Tell the elder.' }]);
    }
    return;
  }
}

// ---------------------------------------------------------------- Kilwa: loading the fleet

function startLoad(S) {
  const st = S.c7, L = st.c.load;
  if (!L || flags(S)[L.done]) return;
  dropLoad(S);
  st.load = { t: L.seconds * 1000, cargo: 0 };
  sfx.play('drum');
}

function loading(S, dt) {
  const st = S.c7, L = st.c.load, ld = st.load, f = flags(S);
  ld.t -= dt;
  const me = { x: S.px, y: S.py };
  const pile = openPiles(S).find(p => dist(p, me) < 20);
  if (pile) carry(S, pile.item);
  else if (f.carrying) {
    const drop = { x: tx(L.drop[0]) + 8, y: ty(L.drop[1]) };
    if (dist(drop, me) < 22) {
      ld.cargo = Math.min(L.need, ld.cargo + held(f).length * perPile(st));
      dropLoad(S);
      burst(S, S.sx(drop.x), S.sy(drop.y - 10), 0xffd75e, 12, 24);
      sfx.play('ok');
      floatText(S, S.sx(drop.x), S.sy(drop.y - 28), `Aboard! ${ld.cargo}/${L.need}`, '#ffd75e');
      if (ld.cargo >= L.need) {
        st.load = null;
        sfx.play('phase');
        S.apply({ set: [L.done] });
        S.time.delayedCall(300, () => {
          const npc = S.npcs.find(n => n.def.id === 'officer');
          if (npc && !S.busy()) S.talk(npc);
        });
        return;
      }
    }
  }
  if (ld.t <= 0) {
    st.load = null;
    dropLoad(S);
    sfx.play('bad');
    S.cameras.main.shake(300, 0.004);
    S.dialog.say([{ name: 'The wind turns', text: 'The monsoon wind has turned. The fleet will be stuck for months! Talk to the officer to try again.' }]);
  }
  setHud(S, hudText(S));
}

// ---------------------------------------------------------------- minigames

function minigame(S, kind) {
  const st = S.c7;
  const owner = { clay: 'ishak', ravine: 'griot', wall: 'mason' }[kind];
  const title = { clay: 'Patch the clay wall', ravine: "Sundiata's mare", wall: 'A wall with no mortar' }[kind];
  if (!owner || S.overlay) return;
  const root = S.panel(title);
  skipButton(S, root, () => finish(true));
  dressPanel(S, root);
  const g = { kind, root, t: 0, over: false };
  st.game = g;

  const finish = won => {
    if (g.over) return;
    g.over = true;
    S.input.keyboard.off('keydown-SPACE', press);
    S.time.delayedCall(g.quick ? 120 : (won ? 1100 : 1300), () => {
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
  const press = () => { if (!g.over) g.press(); };
  const say = (x, y, str, col) => floatText(S, x, y, str, col).setDepth(450);
  S.input.keyboard.on('keydown-SPACE', press);
  root.list[0].on('pointerdown', press);
  // The learning version of this game (src/minigames/learn/ch7.js) replaces the old one.
  if (LEARN[kind]) { g.press = g.tick = g.key = () => {}; playLearn(S, root, LEARN[kind], won => { g.quick = true; finish(won); }); return; }
  root.add(button(S, W - 120, H - 48, 72, 18, 'Stop', () => { if (!g.over) finish(false); }));
  const msg = txt(S, W / 2, H - 64, '', { ox: 0.5, color: '#f3ecdc' });
  root.add(msg);
  const info = txt(S, W / 2, 52, '', { ox: 0.5, color: '#ffd75e' });
  root.add(info);

  if (kind === 'clay') clayGame(S, g, root, msg, info, finish);
  else if (kind === 'ravine') ravineGame(S, g, root, msg, info, finish, say);
  else wallGame(S, g, root, msg, info, finish, say);
}

// A trowel slides along a clay wall. Press when it is over a crack.
function clayGame(S, g, root, msg, info, finish) {
  const x0 = 70, x1 = W - 70, y0 = 72, y1 = 168;
  backdrop(S, root, 'claywall', x0, y0);   // the wall, its ribs and beams, painted once
  const cracks = [];
  const n = 5;
  for (let k = 0; k < n; k++) {
    const cx = x0 + 30 + k * (x1 - x0 - 60) / (n - 1) + rand(-12, 12);
    const parts = [];
    let y = y0 + 10, x = cx;
    // each stretch of the crack: a dark split, a lit lip on its right, a little shade on its left
    while (y < y1 - 12) {
      const h = rand(5, 9), dx = rand(-3, 3);
      parts.push(S.add.rectangle(x - 2, y, 2, h, 0x000000, 0.18).setOrigin(0), S.add.rectangle(x, y, 3, h, 0x1e0f0a).setOrigin(0), S.add.rectangle(x + 3, y, 1, h, 0xe8b880, 0.8).setOrigin(0));
      x += dx; y += h;
    }
    // fresh wet clay smoothed over it: darker than the dry wall, with a shine
    const patch = S.add.container(cx + 1, (y0 + y1) / 2).setVisible(false);
    patch.add([S.add.ellipse(1, 1, 20, y1 - y0 - 16, 0x000000, 0.2), S.add.ellipse(0, 0, 18, y1 - y0 - 18, 0xa8683a).setStrokeStyle(1, 0x7a4a2a),
      S.add.ellipse(-3, -8, 6, y1 - y0 - 44, 0xd9a26a, 0.7), S.add.ellipse(-4, -18, 2, 14, 0xfff0d0, 0.6)]);
    root.add(parts); root.add(patch);
    cracks.push({ x: cx, parts, patch, done: false });
  }
  const line = sweepLine(S, root, x0, y0, y1 - y0, 0xfff2b0);
  // the trowel riding along the top of the wall: a steel blade and a wooden grip
  const trowel = S.add.container(x0, y0 - 6);
  trowel.add([S.add.rectangle(2, 3, 12, 3, 0x000000, 0.3), S.add.rectangle(0, -9, 4, 8, 0x8a5230).setStrokeStyle(1, 0x2a180e), S.add.rectangle(-1, -9, 1, 6, 0xc98e58),
    S.add.triangle(0, 0, -8, -5, 8, -5, 0, 5, 0xc9d2dc).setOrigin(0).setStrokeStyle(1, 0x3a3440), S.add.triangle(0, 0, -6, -4, 0, -4, 0, 3, 0xffffff, 0.6).setOrigin(0)]);
  root.add(trowel);
  let hits = 0, misses = 0, speed = 110, dir = 1, x = x0;
  const show = () => info.setText(`Cracks patched ${hits}/${n}     Misses ${misses}/4`);
  show();
  msg.setText('Press SPACE (or tap) when the trowel is over a crack');
  g.peek = () => ({ x, cracks });
  g.tick = dt => {
    if (g.over) return;
    x += dir * speed * dt / 1000;
    if (x > x1) { x = x1; dir = -1; } else if (x < x0) { x = x0; dir = 1; }
    line.setX(x); trowel.setX(x);
  };
  g.press = () => {
    const c = cracks.find(k => !k.done && Math.abs(k.x - x) <= 8);
    if (c) {
      c.done = true; hits++;
      c.parts.forEach(p => p.setVisible(false)); c.patch.setVisible(true);
      sfx.play('ok'); speed += 22;
      if (hits >= n) { msg.setText('Smooth as new. The rains will not get in.'); sfx.play('phase'); finish(true); }
    } else {
      misses++; sfx.play('bad'); S.cameras.main.shake(120, 0.003);
      if (misses >= 4) { msg.setText('Clay everywhere but the cracks!'); finish(false); }
    }
    show();
  };
}

// Sundiata's mare gallops toward the ravines. Press to jump.
function ravineGame(S, g, root, msg, info, finish, say) {
  const x0 = 44, x1 = W - 44, gy = 176, need = 8;
  backdrop(S, root, 'savanna', x0, 50);   // the savanna at dusk, painted once
  const ground = S.add.graphics();
  root.add(ground);
  root.add(S.add.rectangle(x0, gy, x1 - x0, 46).setOrigin(0).setStrokeStyle(1, 0xe8b84a));
  const mareSh = groundShadow(S, root, 110, gy + 2, 34, 6);
  for (const t of [msg, info]) { root.bringToTop(t); t.setStroke('#120a18', 3); }   // the words stay above the picture
  const mare = S.add.image(110, gy, 'c7_mare').setOrigin(0.5, 1).setScale(1.5);
  const rider = S.add.image(108, gy - 18, 'c7_sundiata').setOrigin(0.5, 1).setScale(1.2);
  root.add([mare, rider]);
  // ground pieces as [start, end] in world x; the world scrolls left
  let segs = [{ a: 0, b: 360, first: true }], far = 360, scroll = 0, speed = 120, y = 0, vy = 0, jumped = 0, tries = 3, falling = false;
  const addGap = () => { const gap = Math.round(rand(26, 40) + jumped * 1.5), len = Math.round(rand(80, 150)); segs.push({ a: far + gap, b: far + gap + len }); far += gap + len; };
  while (far < scroll + 700) addGap();
  const show = () => info.setText(`Ravines jumped ${jumped}/${need}     Tries left ${tries}`);
  show();
  msg.setText('Press SPACE (or tap) to jump each ravine');
  g.peek = () => ({ scroll, segs, y, falling });
  const onGround = wx => segs.some(({ a, b }) => wx > a - 4 && wx < b + 4);
  g.tick = dt => {
    if (g.over) return;
    g.t += dt;
    const s = dt / 1000;
    if (!falling) scroll += speed * s;
    const wx = scroll + 110;
    vy += 700 * s; y += vy * s;
    if (y >= 0 && !falling) {
      if (onGround(wx)) { y = 0; vy = 0; }
      else if (y > 2) falling = true;
    }
    if (falling && y > 60) {
      tries--; falling = false; y = 0; vy = 0; sfx.play('bad'); S.cameras.main.shake(150, 0.004);
      // set her down on the ground past the ravine
      const next = segs.find(sg => sg.a > wx);
      if (next) { scroll = next.a + 6 - 110; next.counted = true; }
      show();
      if (tries <= 0) { msg.setText('The ravine was too deep. Try again.'); finish(false); return; }
    }
    // count a ravine as jumped when its far edge passes under her
    for (const sg of segs) {
      if (!sg.first && !sg.counted && sg.a < wx - 6 && y >= 0 && !falling) {
        sg.counted = true; jumped++; sfx.play('ok'); show();
        if (jumped === 3) say(W / 2, 90, 'Gathering all her strength...', '#ffd75e');
        if (jumped >= need) {
          msg.setText("Sumaworo's horse tumbles into the ravine. Sundiata rides on!");
          sfx.play('phase'); finish(true); return;
        }
      }
    }
    while (far < scroll + 700) addGap();
    segs = segs.filter(sg => sg.b > scroll - 40);
    // redraw the ground and the gaps
    // (a handful of rectangles a frame: the ravines falling into the dark,
    // the earth in bands, lit along the top, its cliff faces lit and shaded)
    ground.clear();
    ground.fillStyle(0x2a1026, 1); ground.fillRect(x0 + 1, gy - 2, x1 - x0 - 2, 2);
    ground.fillStyle(0x2c1420, 1); ground.fillRect(x0, gy, x1 - x0, 12);
    ground.fillStyle(0x1c0c14, 1); ground.fillRect(x0, gy + 12, x1 - x0, 16);
    ground.fillStyle(0x0e0508, 1); ground.fillRect(x0, gy + 28, x1 - x0, 18);
    for (const { a, b } of segs) {
      const sa = Math.max(x0, a - scroll), sb = Math.min(x1, b - scroll);
      if (sb <= sa) continue;
      const w = sb - sa;
      ground.fillStyle(0xa8703e, 1); ground.fillRect(sa, gy, w, 46);
      ground.fillStyle(0x8f5c32, 1); ground.fillRect(sa, gy + 16, w, 14);
      ground.fillStyle(0x744826, 1); ground.fillRect(sa, gy + 30, w, 16);
      ground.fillStyle(0x6a4428, 1); ground.fillRect(sa, gy + 14, w, 2); ground.fillRect(sa, gy + 29, w, 1);
      ground.fillStyle(0xd9a868, 1); ground.fillRect(sa, gy, w, 3);
      ground.fillStyle(0xf4cf94, 1); ground.fillRect(sa, gy, w, 1);
      ground.fillStyle(0x000000, 0.22); ground.fillRect(sa, gy + 38, w, 8);
      if (a - scroll > x0) { ground.fillStyle(0xe0b47a, 1); ground.fillRect(sa, gy + 1, 2, 45); }                        // the cliff face that catches the light
      if (b - scroll < x1) { ground.fillStyle(0x000000, 0.35); ground.fillRect(sb - 4, gy + 3, 4, 43); ground.fillStyle(0x000000, 0.2); ground.fillRect(sb - 8, gy + 3, 4, 43); }
    }
    mareSh.setVisible(!falling && onGround(scroll + 110)).setScale(Math.max(0.4, 1 + y / 90), 1).setAlpha(Math.max(0.12, 0.38 + y / 160));
    const leg = Math.floor(g.t / 120) % 2;
    mare.setTexture(y < -1 || leg ? 'c7_mare_w' : 'c7_mare').setY(gy + y);
    rider.setY(gy - 18 + y);
  };
  g.press = () => { if (!falling && y >= 0 && onGround(scroll + 110)) { vy = -250; sfx.play('whoosh'); } };
}

// Blocks of cut granite slide across. Press to drop one on the course below.
// What hangs over the edge falls away, as there is no mortar to hold it.
function wallGame(S, g, root, msg, info, finish, say) {
  const base = 184, bh = 12, need = 8;
  backdrop(S, root, 'kopje', 44, 50);   // the granite hills and the building ground, painted once
  root.bringToTop(info); info.setStroke('#120a18', 3);
  const blocks = [];
  const stone = (x, y, w) => {
    // a block of cut granite: lit along the top, in shade along the bottom
    const r = S.add.rectangle(x, y, w, bh, 0x9a9284).setOrigin(0).setStrokeStyle(1, 0x3a3440);
    const lit = S.add.rectangle(x + 1, y + 1, Math.max(1, w - 2), 2, 0xcfc8b8).setOrigin(0);
    const dk = S.add.rectangle(x + 1, y + bh - 4, Math.max(1, w - 2), 3, 0x6e685e).setOrigin(0);
    root.add([r, lit, dk]);
    return { r, lit, dk, x, w };
  };
  let below = { x: W / 2 - 50, w: 100 };
  blocks.push(stone(below.x, base - bh, below.w));
  let level = 1, x = 60, dir = 1, speed = 90, cur = stone(x, base - bh * 2, below.w);
  const show = () => info.setText(`Courses laid ${level - 1}/${need}`);
  show();
  msg.setText('Press SPACE (or tap) to set each stone on the one below');
  g.peek = () => ({ x, below, w: cur.w });
  g.tick = dt => {
    if (g.over) return;
    x += dir * speed * dt / 1000;
    if (x + cur.w > W - 50) { x = W - 50 - cur.w; dir = -1; } else if (x < 50) { x = 50; dir = 1; }
    cur.r.setX(x); cur.lit.setX(x + 1); cur.dk.setX(x + 1);
  };
  g.press = () => {
    let a = Math.max(x, below.x), b = Math.min(x + cur.w, below.x + below.w);
    if (Math.abs(x - below.x) <= 3) { a = below.x; b = below.x + below.w; say(W / 2, 70, 'A perfect fit!', '#ffd75e'); }
    const w = Math.round(b - a);
    if (w < 6) {
      sfx.play('bad'); S.cameras.main.shake(200, 0.005);
      S.tweens.add({ targets: [cur.r, cur.lit, cur.dk], y: '+=80', alpha: 0, duration: 500 });
      msg.setText('The stone slid off and the course fell. Try again.');
      finish(false); return;
    }
    if (w < cur.w) {
      // the overhang falls away
      const offX = x < a ? x : b, offW = cur.w - w;
      const off = S.add.rectangle(offX, cur.r.y, offW, bh, 0x9a9284).setOrigin(0).setStrokeStyle(1, 0x3a3440);
      root.add(off);
      S.tweens.add({ targets: off, y: '+=90', angle: x < a ? -40 : 40, alpha: 0, duration: 600 });
    }
    cur.r.setPosition(a, cur.r.y).setSize(w, bh); cur.lit.setPosition(a + 1, cur.lit.y).setSize(Math.max(1, w - 2), 2); cur.dk.setPosition(a + 1, cur.dk.y).setSize(Math.max(1, w - 2), 3);
    // joints cut into the set stone
    for (let jx = a + 9 + (level % 2) * 6; jx < a + w - 4; jx += 14) root.add(S.add.rectangle(jx, cur.r.y + 2, 1, bh - 4, 0x5a544c).setOrigin(0));
    sfx.play('hit');
    below = { x: a, w };
    level++; show();
    if (level > need) { msg.setText('Eight courses, and not a speck of mortar. It will stand for centuries.'); sfx.play('phase'); finish(true); return; }
    speed += 12;
    x = dir > 0 ? 50 : W - 50 - w;
    cur = stone(x, base - bh * (level + 1), w);
  };
}

// ---------------------------------------------------------------- the goal arrow

// Where each quest step happens: [area, what to point at]. "what" is a
// person's id (or a list, nearest wins), a special target, or a function of
// the flags for steps that move around.
const GOALS = {
  musa_met: ['timbuktu', 'musa'],
  clay_done: ['timbuktu', 'ishak'],
  books_done: ['timbuktu', f => f.books_start && (f.books || 0) < 4 ? 'item:c7_book' : 'librarian'],
  battuta_done: ['timbuktu', 'battuta'],
  village_met: ['village', 'elder'],
  clear_won: ['village', (f, st) => st.race && st.race.on ? 'brush' : 'elder'],
  feast: ['village', f => f.plant_start && !f.planted ? 'plot' : 'elder'],
  epic_won: ['village', 'griot'],
  kilwa_met: ['kilwa', 'officer'],
  loaded: ['kilwa', (f, st) => {
    if (!st.load) return 'officer';
    const have = held(f).length;
    return have && (have >= st.piles.length || have * perPile(st) >= st.c.load.need - st.load.cargo) ? 'ship' : 'pile';
  }],
  swahili_done: ['kilwa', 'teacher'],
  zim_met: ['zimbabwe', 'elder'],
  wall_done: ['zimbabwe', 'mason'],
  'birds>=3': ['zimbabwe', f => f.birds_start ? 'item:c7_birdstone' : 'medium'],
  birds_done: ['zimbabwe', 'medium'],
  'shards>=16': [null, 'shard'],
  never: ['village', 'gate'],
};

const stepKey = s => [].concat(s.done)[0];
const goalOf = s => s && (GOALS[stepKey(s)] || s.door);   // a step inside a building brings its own door

// The goal line and arrow follow the first unfinished step that happens in
// the area you are in, else the first unfinished step anywhere.
function pickGoal(S) {
  const st = S.c7;
  const steps = [];
  for (const q of S.world.quests || []) {
    if (q.start && !S.ok(q.start)) continue;
    const step = q.steps.find(x => !S.ok(x.done));
    if (step) steps.push(step);
  }
  const pick = steps.find(x => (goalOf(x) || [])[0] === st.id) || steps[0];
  if (pick) { st.goal = goalOf(pick) || null; S.goalText = pick.text; }
  else st.goal = S.state.shards >= S.need ? GOALS.never : GOALS['shards>=16'];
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
  const st = S.c7, g = st.goal;
  if (!g) return null;
  const f = flags(S);
  const [area] = g;
  let what = g[1];
  if (typeof what === 'function') what = what(f, st);
  if (area && area !== st.id) {
    const ch = nextExit(S, st.id, area), spots = ch && S.exits[ch];
    if (!spots || !spots.length) return null;
    const e = spots[Math.floor(spots.length / 2)];
    return { x: e.x, y: e.y, h: 6 };
  }
  const me = { x: S.px, y: S.py };
  const near = list => list.sort((a, b) => dist(a, me) - dist(b, me))[0] || null;
  if (what === 'brush') return near(st.brush.filter(b => !b.done).map(b => ({ x: b.x, y: b.y + 4, h: 14 })));
  if (what === 'plot') return near(st.plots.filter(p => !f['plot' + p.i]).map(p => ({ x: p.x, y: p.y + 4, h: 10 })));
  if (what === 'pile') return near(openPiles(S).map(p => ({ x: p.x, y: p.y + 4, h: 16 })));
  if (what === 'ship') { const d = st.c.load.drop; return { x: tx(d[0]) + 8, y: ty(d[1]), h: 10 }; }
  if (typeof what === 'string' && what.startsWith('item:')) {
    const key = what.slice(5);
    return near(S.items.filter(it => it.def.sprite === key && it.img.visible).map(it => ({ x: it.x, y: it.y, h: 14 })));
  }
  if (what === 'shard') return near((S.shards || []).filter(s => !S.state.taken[s.eid] && s.img.active !== false).map(s => ({ x: s.x, y: s.y, h: 14 })));
  if (String(what).startsWith('door:')) return doorTarget(S, what);
  if (what === 'gate') return S.gate ? { x: S.gate.x, y: S.gate.y, h: 40 } : null;
  const names = [].concat(what);
  return near(S.npcs.filter(n => names.includes(n.def.id) && n.img.visible && n.x > -900).map(n => ({ x: n.x, y: n.y, h: 34 })));
}

function goalArrow(S, time) {
  const st = S.c7, a = st.goalArrow;
  if (!a) return;
  const t = S.busy() ? null : goalTarget(S);
  if (!t || Math.hypot(t.x - S.px, t.y - S.py) < 22) { a.setVisible(false); return; }
  const Z = S.Z, m = 12, top = 46, bot = H - 26;   // below the HUD chips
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

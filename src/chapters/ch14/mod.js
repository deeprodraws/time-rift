// Chapter 14: The Rise of Russia. The chapter's own gameplay.
//
// The world data (data/chapters/ch14-rise-of-russia.json, made by
// tools/build_ch14_world.py) puts a "c14" block on each area. This module reads
// it and adds what makes each place play differently:
//   moscow      raise the onion domes on the cathedral (drop them as they swing)
//   steppe      lead runaway peasants to the Cossack campfire, then ride a
//               Cossack horse (you move faster on the open steppe)
//   village     the landlord's field: bring in the sheaves, then more sheaves
//   petersburg  Peter's barber: trim the beards of the nobles, not the peasants
//   court       sort Catherine's enlightened image from how she ruled
//
// launch.js imports this file (world.module) and calls boot. WorldScene calls
// create, enterArea, update and act (an "act" is {mod: "..."} in the data).

import { doorTarget } from '../../core/indoor.js';
import { skipButton } from '../../core/testmode.js';
import { paintArt } from './art.js';
import { TILE } from '../../core/tiles.js';
import { lamp } from '../../core/light.js';
import { WORLDS, snowCopies } from './worlds.js';
import { buildWorld, tickWorld, paintWorlds } from '../../core/worldkit.js';
import { txt, burst, floatText, button } from '../../core/ui.js';
import { sfx } from '../../core/sfx.js';
import { rand, shuffle } from '../../core/util.js';
import { W, H } from '../../config.js';
import { playLearn } from '../../minigames/learn.js';
import { LEARN } from '../../minigames/learn/ch14.js';

const RUNAWAYS = ['r1', 'r2', 'r3'];
const HORSE_SPEED = 1.6;

const tx = x => x * TILE + 8;
const ty = y => y * TILE + 14;
const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const flags = S => S.state.flags;

export function boot(scene) { paintWorlds(scene, WORLDS); paintArt(scene); snowCopies(scene); }

// ---------------------------------------------------------------- set up

export function create(S) {
  paintArt(S);   // already painted at boot; this is a cheap safety net
  const st = S.c14 = { people: [], decor: [], fires: [], stations: [], followers: [] };

  // A small HUD line under the top bar: who you have heard, freed, harvested.
  st.hudBg = S.add.rectangle(2, 17, 10, 13, 0x000000, 0.55).setOrigin(0).setDepth(100).setVisible(false);
  st.hud = txt(S, 6, 16, '', { color: '#ffd75e' }).setDepth(101);

  // The goal arrow: bobs over the next person or place, or sits at the screen
  // edge pointing the way (to the right exit when the goal is in another area).
  st.goalArrow = S.add.image(0, 0, 'c14_goal').setDepth(102).setVisible(false);

  const orig = S.refresh.bind(S);
  S.refresh = () => { orig(); refresh(S); };
}

function setHud(S, str) {
  const st = S.c14;
  st.hud.setText(str || '');
  st.hudBg.setVisible(!!str).setSize(st.hud.width + 9, 13);
}

function visible(S, def) {
  if (def.showIf && !S.ok(def.showIf)) return false;
  if (def.hideIf && S.ok(def.hideIf)) return false;
  return true;
}

function hudText(S) {
  const st = S.c14, f = flags(S);
  if (st.id === 'moscow' && f.ivan_met && !f.moscow_done) return `People heard: ${Math.min(3, f.heard || 0)}/3`;
  if (st.id === 'steppe' && f.ivan4_met && !f.horse) {
    const n = RUNAWAYS.filter(k => f['follow_' + k] && !f['freed_' + k]).length;
    return `Runaways at the camp: ${Math.min(3, f.freed || 0)}/3` + (n ? `   Following you: ${n}` : '');
  }
  if (st.id === 'steppe' && f.horse) return 'On a Cossack horse (faster)';
  if (f.quota_start && !f.quota_done) return `Sheaves: ${f.sheaves || 0}/${f.quota2 ? 7 : 4}`;
  return '';
}

function refresh(S) {
  const st = S.c14;
  if (!st || !st.c) return;
  for (const n of st.people) {
    if (n.following) continue;
    const on = visible(S, n.def);
    if (!on) { n.x = n.y = -999; n.mark.setVisible(false); }
    else if (n.x === -999) { n.x = n.home.x; n.y = n.home.y; }
    n.img.setVisible(on).setPosition(Math.round(n.x), Math.round(n.y));
    if (n.sh) n.sh.setVisible(on).setPosition(Math.round(n.x), Math.round(n.y) - 1);
  }
  // the cathedral gets its domes
  for (const d of st.decor) {
    if (d.opt && d.opt.swap) d.img.setTexture(S.ok(d.opt.when) ? d.opt.swap : d.key);
  }
  const f = flags(S);
  setHud(S, hudText(S));
  S.speedMul = st.id === 'steppe' && f.horse ? HORSE_SPEED : 1;
  if (st.horse) st.horse.setVisible(st.id === 'steppe' && !!f.horse);
  pickGoal(S);
}

// ---------------------------------------------------------------- areas

export function enterArea(S, id) {
  const st = S.c14;
  const area = S.area || S.world.areas[id];
  const c = area.c14;
  Object.assign(st, { id, c, people: [], decor: [], fires: [], stations: [], followers: [], horse: null, game: null, dust: 0 });
  if (!c) { setHud(S, ''); return; }
  const f = flags(S), world = WORLDS[id], swap = (world && world.swap) || {};

  // Churches, palaces, tents and ships, each with its own shading and shadow.
  for (const [key0, x, y, opt] of c.decor || []) {
    if (world && (world.drop || []).includes(key0 + '@' + x)) continue;
    const key = swap[key0 + '@' + x] || swap[key0] || key0;
    const shown = opt && opt.swap && S.ok(opt.when) ? opt.swap : key;
    const img = S.add.image(tx(x) + ((opt && opt.dx) || 0), y * TILE + 16, shown).setOrigin(0.5, 1);
    S.layer.add(img);
    st.decor.push({ img, key, opt });
    if (key === 'c14_fire0') {
      lamp(S, tx(x), y * TILE + 6, { r: 52, drop: 8 });
      st.fires.push({ img, x });
    }
    if (key === 'c14_grass') {
      S.tweens.add({ targets: img, scaleX: 0.92, duration: 900 + (x * 37) % 700, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
    }
    if (key === 'c14_horse') st.fires.push({ img, horse: true, x });
  }

  // Stubble laid over the landlord's field.
  for (const [x, y, w, h] of c.fields || []) {
    for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) {
      if ((S.rows[j] || '')[i] !== ':') continue;
      S.shadows.addAt(S.add.image(i * TILE, j * TILE, 'c14_field').setOrigin(0), 0);
    }
  }

  // People, made exactly like the ones WorldScene makes from the map.
  for (const def of c.people || []) {
    const x = tx(def.at[0]), y = ty(def.at[1]);
    const img = S.add.image(x, y, S.textures.exists(def.sprite) ? def.sprite : 'healer').setOrigin(0.5, 1);
    const mark = txt(S, x, y - 34, '!', { ox: 0.5, color: '#ffd75e', title: true });
    const npc = { def, img, mark, x, y, home: { x, y }, wait: rand(500, 2500), goal: null, t: 0, sh: S.shadow(x, y) };
    img.setInteractive({ useHandCursor: true }).on('pointerdown', () => { if (S.near(npc, 34) && !npc.following) S.talk(npc); });
    S.npcs.push(npc);
    st.people.push(npc);
    S.layer.add(img);
    S.topLayer.add(mark);
    // a runaway already at the camp waits there
    if (def.camp && f['freed_' + def.id]) placeAt(npc, tx(def.camp[0]), ty(def.camp[1]));
    // a runaway still following you comes along
    else if (def.camp && f['follow_' + def.id]) startFollow(S, npc);
  }

  // Pugachev's cage stands in front of him.
  for (const d of st.decor) if (d.key === 'c14_cage') d.img.y += 1;

  if (c.stations) st.stations = c.stations.map(s => ({ ...s, x: tx(s.at[0]), y: ty(s.at[1]) }));

  // the Cossack horse you ride on the steppe
  if (id === 'steppe') {
    st.horse = S.add.image(S.px, S.py, 'c14_horse').setOrigin(0.5, 1).setVisible(!!f.horse);
    S.layer.add(st.horse);
  }
  st.scene = world ? buildWorld(S, world) : null;
}

function placeAt(n, x, y) {
  n.x = x; n.y = y; n.home = { x, y };
  n.img.setPosition(x, y);
  if (n.sh) n.sh.setPosition(x, y - 1);
}

// ---------------------------------------------------------------- acts

export function act(S, str) {
  const st = S.c14, f = flags(S);
  const [what, arg] = str.split(':');
  if (what === 'follow') {
    f['follow_' + arg] = 1;
    const n = st.people.find(p => p.def.id === arg);
    if (n) startFollow(S, n);
    sfx.play('pickup');
    floatText(S, S.sx(S.px), S.sy(S.py - 34), 'A runaway follows you', '#ffd75e');
  } else if (what === 'game') {
    S.time.delayedCall(120, () => minigame(S, arg));
  }
}

// A runaway who follows you is not in the crowd of people you bump into or
// talk to: it walks behind you until you reach the campfire.
function startFollow(S, n) {
  const st = S.c14;
  if (n.following) return;
  n.following = true;
  n.mark.setVisible(false);
  const i = S.npcs.indexOf(n);
  if (i >= 0) S.npcs.splice(i, 1);
  st.followers.push(n);
  if (n.x < -900 || dist(n, { x: S.px, y: S.py }) > 60) { n.x = S.px - 14; n.y = S.py + 4; }
}

function followers(S, dt) {
  const st = S.c14;
  let lead = { x: S.px, y: S.py };
  for (const n of st.followers) {
    const target = n.freed ? n.camp : lead;
    const gap = n.freed ? 1 : 16;
    const d = dist(n, target), sp = (n.freed ? 34 : 70 * (S.speedMul || 1)) * dt / 1000;
    let walking = false;
    if (d > gap) {
      const k = Math.min(1, (d - gap) / d, sp / d);
      const nx = n.x + (target.x - n.x) * k, ny = n.y + (target.y - n.y) * k;
      walking = Math.hypot(nx - n.x, ny - n.y) > 0.05;
      if (Math.abs(target.x - n.x) > 0.5) n.img.setFlipX(target.x < n.x);
      n.up = target.y < n.y && Math.abs(target.y - n.y) > Math.abs(target.x - n.x);
      n.x = nx; n.y = ny;
    }
    n.t = walking ? n.t + dt : 0;
    const fr = walking && Math.floor(n.t / 160) % 2 === 1;
    n.img.setTexture(S.frame(n.def.sprite, fr, n.up)).setPosition(Math.round(n.x), Math.round(n.y) - (fr ? 1 : 0));
    if (n.sh) n.sh.setPosition(Math.round(n.x), Math.round(n.y) - 1);
    n.mark.setPosition(n.x, n.y - 34);
    // home at the camp: back among the people you can talk to
    if (n.freed && d <= gap + 0.5) {
      n.following = false; n.freed = false;
      n.home = { x: n.x, y: n.y };
      n.up = false;
      n.img.setTexture(S.frame(n.def.sprite, false, false));
      st.followers = st.followers.filter(o => o !== n);
      S.npcs.push(n);
      S.refresh();
      return;
    }
    if (!n.freed) lead = n;
  }
}

// ---------------------------------------------------------------- the frame

export function update(S, time, dt) {
  const st = S.c14;
  if (!st || !st.c) return;
  depthSort(S);
  if (st.scene) tickWorld(S, st.scene, time);
  if (st.game && S.overlay !== st.game.root) st.game = null;   // closed some other way
  if (st.game) { st.game.tick(dt, time); return; }
  if (st.doors !== S.doors) { st.doors = S.doors; S.refresh(); }   // an old save is brought up to date when the doors are placed

  for (const fi of st.fires) {
    if (fi.horse) fi.img.setTexture(Math.floor(time / 900 + fi.x) % 5 === 0 ? 'c14_horse_w' : 'c14_horse');
    else fi.img.setTexture(Math.floor(time / 140 + fi.x) % 2 ? 'c14_fire1' : 'c14_fire0');
  }
  if (st.followers.length && !S.busy()) followers(S, dt);
  if (st.horse) ride(S, time, dt);
  goalArrow(S, time);
  if (S.busy()) return;
  if (st.stations.length) stations(S);
}

// You ride the horse: it sits under you and gallops when you move.
function ride(S, time, dt) {
  const st = S.c14, f = flags(S);
  if (!f.horse) return;
  const moved = st.lastX !== undefined && (Math.abs(st.lastX - S.px) + Math.abs(st.lastY - S.py) > 0.2);
  if (moved && Math.abs(st.lastX - S.px) > 0.2) st.horse.setFlipX(S.px < st.lastX);
  st.lastX = S.px; st.lastY = S.py;
  st.horse.setTexture(moved && Math.floor(time / 110) % 2 ? 'c14_horse_w' : 'c14_horse');
  st.horse.setPosition(S.snap(S.px), S.snap(S.py));
  st.horse.zy = S.py - 0.5;   // you sit up in the saddle, legs down its near side
  for (const me of [S.player, S.through]) me.setOrigin(0.5, 1 + 17 / S.player.height);
  if (moved) {
    st.dust -= dt;
    if (st.dust <= 0) {
      st.dust = 120;
      const p = S.add.rectangle(S.px + rand(-8, 8), S.py - 1, 2, 2, 0xd3ba82, 0.8);
      S.layer.add(p);
      S.tweens.add({ targets: p, y: p.y - 5, alpha: 0, duration: 500, onComplete: () => p.destroy() });
    }
  }
}

// Draw things lower on the screen in front of things higher up, so you can
// walk behind a building and in front of it.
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

// The Cossack campfire: bring the runaways here and they join the Cossacks.
function stations(S) {
  const st = S.c14, f = flags(S);
  for (const s of st.stations) {
    if (Math.hypot(s.x - S.px, s.y - S.py) > 30) continue;
    for (const n of st.followers) {
      if (n.freed || f['freed_' + n.def.id]) continue;
      n.freed = true;
      n.camp = { x: tx(n.def.camp[0]), y: ty(n.def.camp[1]) };
      S.apply({ set: ['freed_' + n.def.id], add: { freed: 1 } });
      sfx.play(f.freed >= 3 ? 'phase' : 'ok');
      burst(S, S.sx(s.x), S.sy(s.y - 10), 0xffb060, 12, 26);
      floatText(S, S.sx(s.x), S.sy(s.y - 30), `A new Cossack! (${Math.min(3, f.freed)}/3)`, '#ffd75e');
      if (f.freed === 3) S.time.delayedCall(600, () => S.dialog.say([{ name: 'Cossack Chief', text: 'Three new hands for the frontier. Come and see me. You have earned something.' }]));
      return;
    }
  }
}

// ---------------------------------------------------------------- minigames

function minigame(S, kind) {
  const st = S.c14;
  const owner = { domes: 'architect', beards: 'peter', sort: 'philosopher' }[kind];
  const title = { domes: 'Raise the onion domes', beards: 'The tsar\'s barber', sort: 'Image or rule?' }[kind];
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
  // The learning version of this game (src/minigames/learn/ch14.js) replaces the old one.
  if (LEARN[kind]) { g.press = g.tick = g.key = () => {}; playLearn(S, root, LEARN[kind], won => { g.quick = true; finish(won); }); return; }
  root.add(button(S, W - 120, H - 46, 72, 18, 'Stop', () => { if (!g.over) finish(false); }));
  g.msg = txt(S, W / 2, H - 76, '', { ox: 0.5, color: '#f3ecdc', wrap: 380, align: 'center' });
  root.add(g.msg);
  if (kind === 'domes') domesGame(S, g);
  else if (kind === 'beards') beardsGame(S, g);
  else sortGame(S, g);
}

// ---- 1. Moscow: raise the onion domes.
//
// A dome swings from the crane hook. Press SPACE (or tap) to let it go. It
// drops straight down: land it on the glowing drum. Four small domes, then
// the great gold one in the middle. Three misses and the builders stop.
const DRUMS = [
  { x: 172, top: 150, key: 'c14_domeb', s: 0.75 },
  { x: 308, top: 150, key: 'c14_domeg', s: 0.75 },
  { x: 205, top: 140, key: 'c14_domer', s: 0.8 },
  { x: 275, top: 140, key: 'c14_domeb', s: 0.8 },
  { x: 240, top: 120, key: 'c14_dome', s: 1.05 },
];

function domesGame(S, g) {
  const { root } = g;
  // the church below: walls, roof line and the drums
  const b = S.add.graphics();
  b.fillStyle(0xf0e6d2, 1).fillRect(150, 160, 180, 50);
  b.fillStyle(0xd8cab0, 1).fillRect(150, 160, 180, 3).fillRect(150, 196, 180, 14);
  b.fillStyle(0x8a2a2a, 1);
  for (let x = 160; x < 330; x += 22) b.fillRect(x, 172, 8, 16);
  b.fillStyle(0x5a3a28, 1).fillRect(234, 188, 12, 22);
  b.lineStyle(1, 0x120a18, 1).strokeRect(150, 160, 180, 50);
  root.add(b);
  const drums = DRUMS.map(d => {
    const r = S.add.rectangle(d.x, d.top, d.s * 20, 160 - d.top + 2, 0xe8dcc4).setOrigin(0.5, 0).setStrokeStyle(1, 0x120a18);
    root.add(r);
    return r;
  });
  // the crane: a beam across the top, a rope and the hook
  const beam = S.add.rectangle(100, 58, 280, 4, 0x6a4a2a).setOrigin(0, 0.5).setStrokeStyle(1, 0x120a18);
  root.add(beam);
  const rope = S.add.graphics(); root.add(rope);
  const dome = S.add.image(240, 84, DRUMS[0].key).setOrigin(0.5, 1); root.add(dome);
  const placed = S.add.container(0, 0); root.add(placed);
  const info = txt(S, W / 2, 46, '', { ox: 0.5, size: 8, color: '#ffd75e' }); root.add(info);

  let n = 0, miss = 0, swing = 0, speed = 1.5, falling = null, wait = 0;
  const show = () => info.setText(`Domes ${n}/${DRUMS.length}    Misses left ${3 - miss}`);
  const load = () => {
    const d = DRUMS[n];
    dome.setTexture(d.key).setScale(d.s).setAlpha(1);
    drums.forEach((r, i) => r.setStrokeStyle(i === n ? 2 : 1, i === n ? 0xffd75e : 0x120a18));
    g.msg.setText(n === DRUMS.length - 1 ? 'Now the great gold dome, right in the middle!' : 'SPACE or tap to drop the dome onto the glowing drum.');
    speed = 1.5 + n * 0.3;
    show();
  };
  const drop = () => {
    if (g.over || falling || wait > 0) return;
    falling = { x: dome.x, y: dome.y, vy: 0 };
  };
  g.tick = dt => {
    if (g.over) return;
    if (wait > 0) { wait -= dt; return; }
    if (!falling) {
      swing += speed * dt / 1000;
      dome.setPosition(240 + Math.sin(swing) * 96, 84);
    } else {
      const d = DRUMS[n];
      falling.vy += 600 * dt / 1000;
      falling.y += falling.vy * dt / 1000;
      dome.setPosition(falling.x, falling.y);
      if (falling.y >= d.top + 2) {
        const hit = Math.abs(falling.x - d.x) <= 9;
        if (hit) {
          sfx.play(n === DRUMS.length - 1 ? 'phase' : 'ok');
          placed.add(S.add.image(d.x, d.top + 2, d.key).setOrigin(0.5, 1).setScale(d.s));
          burst(S, d.x, d.top - 10, 0xffd75e, 10, 22);
          g.say(d.x, d.top - 34, 'In place!', '#7ad65a');
          n++;
          if (n >= DRUMS.length) {
            dome.setAlpha(0);
            drums.forEach(r => r.setStrokeStyle(1, 0x120a18));
            g.msg.setText('Renaissance skill, Russian style. Five onion domes over the Kremlin.');
            show();
            g.finish(true);
            return;
          }
        } else {
          miss++;
          sfx.play('bad');
          g.say(falling.x, d.top - 30, 'Missed the drum', '#ff8a8a');
          if (miss >= 3) { show(); g.msg.setText('Three domes on the ground. The builders want a rest.'); g.finish(false); return; }
        }
        falling = null; wait = 500; swing = Math.random() * 6;
        dome.setPosition(240 + Math.sin(swing) * 96, 84);
        load();
      }
    }
    rope.clear();
    if (!falling && dome.alpha > 0) rope.lineStyle(1, 0x2a1c18, 1).lineBetween(dome.x, 58, dome.x, dome.y - 38 * dome.scaleY);
  };
  g.on('keydown-SPACE', drop);
  root.list[0].on('pointerdown', drop);
  g.peek = () => ({ n, miss, x: dome.x, target: DRUMS[n] && DRUMS[n].x, falling: !!falling });   // for the test robot
  g.drop = drop;
  load();
}

// ---- 2. St. Petersburg: the tsar's barber.
//
// People walk past the barber's chair. Nobles (long beards, long Mongol-style
// sleeves) must be trimmed: press SPACE or tap while they are at the chair.
// Peasants keep their beards: the change is for the upper class only.
const NOBLES = ['c14_oldnoble', 'c14_boyar', 'c14_prince'];
const PEASANTS = ['c14_peasant', 'c14_runaway', 'c14_runaway3', 'c14_elder'];

function beardsGame(S, g) {
  const { root } = g;
  const queue = shuffle(NOBLES.concat(NOBLES, NOBLES).slice(0, 7).map(k => ({ k, noble: true }))
    .concat(shuffle(PEASANTS.concat(PEASANTS)).slice(0, 5).map(k => ({ k, noble: false }))));
  // the street, and the barber's chair in the middle
  root.add(S.add.rectangle(60, 160, W - 120, 30, 0x5a5a66).setOrigin(0).setStrokeStyle(1, 0x120a18));
  const zone = S.add.rectangle(240, 112, 34, 62, 0xe8b84a, 0.15).setStrokeStyle(1, 0xe8b84a); root.add(zone);
  root.add(txt(S, 240, 72, 'Barber', { ox: 0.5, size: 8, color: '#ffd75e' }));
  const shears = S.add.image(240, 92, 'c14_shears').setScale(1.3); root.add(shears);
  const who = S.add.image(70, 160, NOBLES[0]).setOrigin(0.5, 1).setScale(1.4); root.add(who);
  const info = txt(S, W / 2, 46, '', { ox: 0.5, size: 8, color: '#ffd75e' }); root.add(info);
  root.add(txt(S, W / 2, 196, 'Long robe and beard: a noble. Plain shirt: a peasant.', { ox: 0.5, size: 8, color: '#c9b8ff' }));

  let i = -1, x = 70, done = 0, wrong = 0, cut = false, sp = 46, t = 0, busy = 0;
  const show = () => info.setText(`Nobles trimmed ${done}/7    Mistakes ${wrong}/3`);
  const next = () => {
    i++;
    if (i >= queue.length) {
      const won = wrong < 3;
      g.msg.setText(won ? 'The nobles look Western now. The peasants keep their beards and their old ways.' : 'Too many mistakes. The tsar is not pleased.');
      sfx.play(won ? 'phase' : 'bad');
      g.finish(won);
      return;
    }
    x = 70; cut = false; t = 0;
    who.setTexture(queue[i].k).setFlipX(false).setAlpha(1).setPosition(x, 160);
    sp = 46 + i * 5;
    g.msg.setText('SPACE or tap when a noble stands at the barber.');
    show();
  };
  const fail = why => {
    wrong++; sfx.play('bad'); g.msg.setText(why); show();
    if (wrong >= 3) { busy = 1; S.time.delayedCall(900, () => { g.msg.setText('Too many mistakes. The tsar is not pleased.'); g.finish(false); }); }
  };
  const snip = () => {
    if (g.over || busy || i >= queue.length || cut) return;
    const q = queue[i];
    S.tweens.add({ targets: shears, angle: 25, duration: 80, yoyo: true });
    if (Math.abs(x - 240) > 17) { g.say(240, 70, 'Bad timing!', '#ff8a8a'); return; }
    cut = true;
    if (q.noble) {
      done++; sfx.play('ok');
      who.setTexture('c14_newnoble');
      burst(S, 240, 120, 0xf4f0e4, 8, 18);
      g.say(240, 70, 'Beard and sleeves off!', '#7ad65a');
      show();
    } else {
      g.say(240, 70, 'Not a peasant!', '#ff8a8a');
      fail('Peter\'s rules on beards and Western clothes were for the upper class. Peasants kept their old ways.');
    }
  };
  g.tick = dt => {
    if (g.over || busy || i >= queue.length) return;
    t += dt;
    x += sp * dt / 1000;
    const fr = Math.floor(t / 160) % 2 === 1;
    const base = cut && queue[i].noble ? 'c14_newnoble' : queue[i].k;
    who.setTexture(S.frame(base, fr, false)).setPosition(Math.round(x), 160 - (fr ? 1 : 0));
    if (x > W - 70) {
      if (queue[i].noble && !cut) fail('A noble walked by with his beard. Peter ordered every noble to shave.');
      if (!g.over && wrong < 3) next();
    }
  };
  g.on('keydown-SPACE', snip);
  root.list[0].on('pointerdown', snip);
  g.peek = () => ({ i, x, noble: queue[i] && queue[i].noble, cut, done, wrong });   // for the test robot
  g.snip = snip;
  next();
}

// ---- 3. Catherine's court: image or rule?
//
// Cards fall one by one. LEFT: what she showed Europe (her enlightened image).
// RIGHT: how she actually ruled. 10 cards, 8 right to win.
const CARDS = [
  { text: 'Invites French philosophers to visit', left: true, why: 'Visits by French philosophers helped her enlightened image.' },
  { text: 'Writes the Instruction of 1767', left: true, why: 'Her Instruction showed Europe a reforming ruler.' },
  { text: 'Sets up commissions on milder law codes', left: true, why: 'The commissions were for show. Their ideas were never put into practice.' },
  { text: 'Says Russia is a European State', left: true, why: 'That line in her Instruction was for her image in Europe.' },
  { text: 'Encourages upper-class education and the arts', left: true, why: 'Supporting education and the arts fit her enlightened image.' },
  { text: 'Brings Western art and buildings to Russia', left: true, why: 'Western art and architecture showed off a modern court.' },
  { text: 'Gives nobles new powers over their serfs', left: false, why: 'This is how she ruled: the nobles got more control over the serfs.' },
  { text: 'Lets nobles decree harsher punishments', left: false, why: 'Punishments nobles could give their serfs got harsher.' },
  { text: 'Shuts out seditious writing after 1789', left: false, why: 'After the French Revolution she closed the door on dangerous ideas.' },
  { text: 'Her police harass Radishchev', left: false, why: 'A critic of serfdom was hounded. That is how she ruled.' },
  { text: 'Crushes the Pugachev revolt', left: false, why: 'The serf revolt was put down and its leader executed.' },
  { text: 'The Sovereign is absolute', left: false, why: 'Her own Instruction kept all power with the ruler.' },
];

function sortGame(S, g) {
  const { root } = g;
  const cards = shuffle(CARDS.filter(c => c.left)).slice(0, 5).concat(shuffle(CARDS.filter(c => !c.left)).slice(0, 5));
  const order = shuffle(cards);
  const zone = (x, label, col) => {
    root.add(S.add.rectangle(x, 60, 150, 130, col, 0.18).setOrigin(0).setStrokeStyle(1, col));
    root.add(txt(S, x + 75, 188, label, { ox: 0.5, oy: 1, size: 12, color: '#f3ecdc', wrap: 140, align: 'center' }));
  };
  zone(48, '< LEFT\nHer enlightened image', 0xc9b8ff);
  zone(W - 198, 'RIGHT >\nHow she ruled', 0xb8312a);
  const card = S.add.container(W / 2, 92); root.add(card);
  const box = S.add.rectangle(0, 0, 124, 62, 0x2a2030).setStrokeStyle(1, 0xe8b84a); card.add(box);
  const name = txt(S, 0, 0, '', { ox: 0.5, oy: 0.5, size: 12, color: '#ffd75e', wrap: 116, align: 'center' }); card.add(name);
  const score = txt(S, W / 2, 43, '', { ox: 0.5, color: '#f3ecdc' }).setStroke('#120a18', 3); root.add(score);
  let i = -1, right = 0, wrong = 0, y = 92, busy = 0;
  const fall = 8.6;   // about 9 s per card, time to read it
  const show = () => score.setText(`Right ${right}    Wrong ${wrong}    (need 8 of 10)`);
  const next = () => {
    i++;
    if (i >= order.length) {
      const won = right >= 8;
      g.msg.setText(won ? 'An enlightened image for Europe, and an iron hand at home.' : 'Too many cards on the wrong side. Try again.');
      sfx.play(won ? 'phase' : 'bad');
      g.finish(won);
      return;
    }
    y = 92; card.setPosition(W / 2, y).setAlpha(1);
    name.setText(order[i].text);
    g.msg.setText('LEFT or RIGHT (or tap a side). Image or rule?');
    show();
  };
  const choose = left => {
    if (g.over || busy || i >= order.length) return;
    const c = order[i];
    busy = 1;
    const ok = c.left === left;
    if (ok) { right++; sfx.play('ok'); } else { wrong++; sfx.play('bad'); g.msg.setText(c.why); }
    g.say(left ? 123 : W - 123, 140, ok ? 'Right!' : 'Wrong side', ok ? '#7ad65a' : '#ff8a8a');
    S.tweens.add({ targets: card, x: left ? 123 : W - 123, alpha: 0.3, duration: 300, onComplete: () => S.time.delayedCall(ok ? 250 : 3000, () => { busy = 0; next(); }) });
    show();
  };
  g.tick = dt => {
    if (g.over || busy || i >= order.length) return;
    y += fall * dt / 1000;
    card.setY(y);
    if (y > 170) { wrong++; sfx.play('bad'); busy = 1; g.msg.setText('Too slow. ' + order[i].why); show(); S.time.delayedCall(3000, () => { busy = 0; next(); }); }
  };
  g.on('keydown-LEFT', () => choose(true)); g.on('keydown-A', () => choose(true));
  g.on('keydown-RIGHT', () => choose(false)); g.on('keydown-D', () => choose(false));
  root.list[0].on('pointerdown', ptr => choose(ptr.x < W / 2));
  g.peek = () => ({ card: order[i], busy, right, wrong });   // for the test robot
  g.choose = choose;
  next();
}

// ---------------------------------------------------------------- where to go
//
// For every quest step: the area it happens in, and what to point at there: a
// person's id (or a list, nearest wins), a special target, or a function of
// the flags for steps that move around.
const HEARD = [['boyar', 'boyar_met'], ['muscovite', 'old_met'], ['priest', 'priest_met'], ['iconpainter', 'icon_met'], ['townwoman', 'town_met'], ['english', 'english_met']];
const GOALS = {
  ivan_met: ['moscow', 'ivan3'],
  domes_won: ['moscow', 'architect'],
  'heard>=3': ['moscow', f => HEARD.filter(([, fl]) => !f[fl]).map(([id]) => id)],
  moscow_done: ['moscow', 'ivan3'],
  ivan4_met: ['steppe', 'ivan4'],
  'freed>=3': ['steppe', f => {
    const left = RUNAWAYS.filter(k => !f['follow_' + k] && !f['freed_' + k]);
    return left.length ? left : 'station';
  }],
  horse: ['steppe', 'ataman'],
  oath: ['steppe', 'khan'],
  steppe_done: ['steppe', 'ivan4'],
  elder_met: ['village', 'elder'],
  quota_start: ['village', 'steward'],
  'sheaves>=4': ['village', 'sheaf'],
  quota2: ['village', 'steward'],
  'sheaves>=7': ['village', 'sheaf'],
  quota_done: ['village', 'steward'],
  village_done: ['village', 'elder'],
  peter_met: ['petersburg', 'peter'],
  beards_won: ['petersburg', 'peter'],
  math_won: ['petersburg', 'teacher'],
  petersburg_done: ['petersburg', 'peter'],
  cat_met: ['court', 'catherine'],
  sort_won: ['court', 'philosopher'],
  rad_met: ['court', 'radishchev'],
  pug_met: ['court', 'pugachev'],
  court_done: ['court', 'catherine'],
  'shards>=15': [null, 'shard'],
  never: ['court', 'gate'],
};

const stepKey = s => [].concat(s.done)[0];
const goalOf = s => s && (GOALS[stepKey(s)] || s.door);

// The goal line and arrow follow the first unfinished step that happens in
// the area you are in, else the first unfinished step anywhere.
function pickGoal(S) {
  const st = S.c14;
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
  const st = S.c14, g = st.goal;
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
  if (what === 'sheaf') return near(S.items.filter(it => it.def.sprite === 'c14_sheaf' && it.img.visible && !S.state.taken[it.eid]).map(it => ({ x: it.x, y: it.y, h: 14 })));
  if (String(what).startsWith('door:')) return doorTarget(S, what);
  if (what === 'gate') return S.gate ? { x: S.gate.x, y: S.gate.y, h: 40 } : null;
  const names = [].concat(what);
  return near(S.npcs.filter(n => names.includes(n.def.id) && n.img.visible && n.x > -900).map(n => ({ x: n.x, y: n.y, h: 34 })));
}

function goalArrow(S, time) {
  const st = S.c14, a = st.goalArrow;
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

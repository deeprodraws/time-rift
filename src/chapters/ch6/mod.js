// Chapter 6: Europe in the Mongol Era. The chapter's own gameplay.
//
// The world data (data/chapters/ch6-europe-mongol-era.json, made by
// tools/build_ch6_world.py) puts a "c6" block on each area. This module reads
// it and adds what makes each place play differently:
//   London          wool bales to share among the guild shops, with a greedy
//                   clothier who wants them all; a clock to tune; and after the
//                   ripple, the same city in the years of the Black Death
//   England         Godric's cargoes, candles at three shrines, alms for the poor
//   Constantinople  mosaic tiles to gather while crusader looters patrol
//   Russia          furs from the trappers to the tribute house; an icon to paint
//   France          a flying buttress to raise and a debate to win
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
import { dressPanel, backdrop, sweepLine, goldMark, tugBar, groundShadow } from '../ch4/gamepanel.js';
import { playLearn } from '../../minigames/learn.js';
import { LEARN } from '../../minigames/learn/ch6.js';

const ITEM_NAMES = { wool: 'a bale of wool', goods: "a crate of Godric's goods", alms: 'a purse of coins for the poor', fur: 'a fur for the tribute' };

// One trip: one visit to the source loads everything still owed.
const MANY = { wool: 'bales of wool', goods: "crates of Godric's goods", alms: 'purses of coins for the poor', fur: 'furs for the tribute' };
// Furs come from three trappers, so those count the ones you have collected.
function inArms(S) {
  const f = S.state.flags;
  if (f.carryItem === 'fur') return [1, 2, 3].filter(i => f['got_fur' + i]).length - (f.furs || 0);
  const s = (S.c6.stations || []).find(x => x.item === f.carryItem);
  return s ? s.g.max - (f[s.g.count] || 0) : 1;
}
function loadName(S) {
  const item = S.state.flags.carryItem, n = inArms(S);
  return n > 1 ? `${n} ${MANY[item]}` : ITEM_NAMES[item] || item || 'a load';
}

const tx = x => x * TILE + 8;
const ty = y => y * TILE + 14;
const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const flags = S => S.state.flags;

export function boot(scene) { paintWorlds(scene, WORLDS); paintArt(scene); }   // the new buildings go first, so they stand in for the old ones

// ---------------------------------------------------------------- set up

export function create(S) {
  paintArt(S);   // already painted at boot; this is a cheap safety net
  const st = S.c6 = { people: [], decor: [] };

  // a small HUD line under the top bar: what you carry
  st.hudBg = S.add.rectangle(2, 17, 10, 13, 0x000000, 0.55).setOrigin(0).setDepth(100).setVisible(false);
  st.hud = txt(S, 6, 16, '', { color: '#ffd75e' }).setDepth(101);

  // The goal arrow: bobs over the next person or place, or sits at the screen
  // edge pointing the way (to the right exit when the goal is in another area).
  st.goalArrow = S.add.image(0, 0, 'c6_goal').setDepth(102).setVisible(false);

  const orig = S.refresh.bind(S);
  S.refresh = () => { orig(); refresh(S); };
}

function setHud(S, str) {
  const st = S.c6;
  st.hud.setText(str || '');
  st.hudBg.setVisible(!!str).setSize(st.hud.width + 9, 13);
}

function visible(S, def) {
  if (def.showIf && !S.ok(def.showIf)) return false;
  if (def.hideIf && S.ok(def.hideIf)) return false;
  return true;
}

function refresh(S) {
  const st = S.c6;
  if (!st) return;
  for (const n of st.people) {
    const on = visible(S, n.def);
    if (!on) { n.x = n.y = -999; n.mark.setVisible(false); }
    else if (n.x === -999) { n.x = n.home.x; n.y = n.home.y; }
    n.img.setVisible(on).setPosition(Math.round(n.x), Math.round(n.y));
    if (n.sh) n.sh.setVisible(on).setPosition(Math.round(n.x), Math.round(n.y) - 1);
  }
  for (const d of st.decor) {
    const alt = d.opt && d.opt.if && S.ok(d.opt.if);
    d.img.setTexture(alt ? d.opt.sprite : d.key);
  }
  for (const p of st.pickups || []) paintPickup(S, p);
  const f = flags(S);
  if (st.chaser) {
    const on = chaserOn(S);
    st.chaser.img.setVisible(on); st.chaser.sh.setVisible(on);
  }
  setHud(S, f.carrying ? 'Carrying ' + loadName(S) : '');
  if (st.carryImg) st.carryImg.setVisible(!!f.carrying);
  pickGoal(S);
}

// ---------------------------------------------------------------- areas

export function enterArea(S, id) {
  const st = S.c6;
  const area = S.area || S.world.areas[id];
  const c = area.c6;
  Object.assign(st, { id, c, people: [], decor: [], tears: [], stations: [], pickups: [], patrols: [], chaser: null, carryImg: null, cone: null, scene: null });
  if (!c) { setHud(S, ''); return; }
  const f = flags(S);

  // A load does not travel between times and places.
  if (f.carrying && f.carryArea !== id) dropLoad(S);

  // Buildings and props, each with its own shading and cast shadow.
  const world = WORLDS[id], swap = (world && world.swap) || {}, drop = (world && world.drop) || [];
  for (const [key0, x, y, opt] of c.decor || []) {
    if (drop.includes(key0 + '@' + x + ',' + y)) continue;
    const key = swap[key0 + '@' + x] || swap[key0] || key0;
    const img = S.add.image(tx(x) + ((opt && opt.dx) || 0), y * TILE + 16, key).setOrigin(0.5, 1);
    S.layer.add(img);
    st.decor.push({ img, key, opt });
    if (key === 'c6_lamp' || key === 'c6_fire') {
      if (key === 'c6_fire') lamp(S, tx(x), y * TILE + 8, { r: 46, drop: 6 }); else lamp(S, tx(x), y * TILE - 6);
    }
  }

  st.scene = world ? buildWorld(S, world) : null;   // the painted place, see worlds.js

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

  // Tears in time stand on the "u" exits.
  for (const e of (S.exits && S.exits.u) || []) {
    const img = S.add.image(e.x, e.y + 2, 'c6_tear').setOrigin(0.5, 1).setAlpha(0.9);
    S.layer.add(img);
    const glow = S.add.image(e.x, e.y - 12, 'glow').setTint(0xb06bff).setAlpha(0.5);
    S.shadows.add(glow);
    st.tears.push(img);
  }

  if (c.stations) makeStations(S);
  if (c.pickups) makePickups(S);
  if (c.patrols) makePatrols(S);
  if (c.chaser) makeChaser(S);
  if (c.era && f[c.era.flag]) toEra(S, false);

  // what you carry floats over your head
  st.carryImg = S.add.image(S.px, S.py - 30, 'c6_' + (f.carryItem || 'wool')).setVisible(!!f.carrying);
  S.topLayer.add(st.carryImg);
}

// ---------------------------------------------------------------- acts

export function act(S, str) {
  const st = S.c6, f = flags(S);
  const [what, arg] = str.split(':');
  if (what === 'carry') {
    f.carrying = 1; f.carryItem = arg; f.carryArea = st.id;
    if (st.carryImg) st.carryImg.setTexture('c6_' + arg).setVisible(true);
    sfx.play('pickup');
    floatText(S, S.sx(S.px), S.sy(S.py - 34), 'Picked up ' + loadName(S), '#ffd75e');
  } else if (what === 'drop') {
    dropLoad(S);
    sfx.play('ok');
  } else if (what === 'game') {
    S.time.delayedCall(120, () => minigame(S, arg));
  } else if (what === 'plague') {
    if (f.carrying) dropLoad(S);
    toEra(S, true);
  }
}

function dropLoad(S) {
  const f = flags(S);
  // A dropped fur goes back to its trapper, or the tribute could run short of furs.
  if (f.carrying && f.carryItem === 'fur') {
    const got = [1, 2, 3].filter(i => f['got_fur' + i]);
    while (got.length > (f.furs || 0)) delete f['got_fur' + got.pop()];
  }
  delete f.carrying; delete f.carryItem; delete f.carryArea;
  if (S.c6.carryImg) S.c6.carryImg.setVisible(false);
  S.speedMul = 1;
}

// London after the ripple: the same streets in the years of the plague.
function toEra(S, now) {
  const st = S.c6, e = st.c.era, area = S.area;
  if (!e) return;
  area.name = e.name; area.sub = e.sub; area.tint = e.tint;
  S.areaText.setText(e.name);
  S.tintRect.setFillStyle(e.tint[0], e.tint[1]);
  if (now) {
    S.cameras.main.flash(500, 40, 20, 60);   // the sound comes from the act (WorldScene.apply)
    S.time.delayedCall(600, () => S.showBanner(area));
  }
}

// ---------------------------------------------------------------- the frame

export function update(S, time, dt) {
  const st = S.c6;
  if (!st || !st.c) return;
  if (st.game) { st.game.tick(dt); return; }
  for (const t of st.tears) t.setTexture(Math.floor(time / 220) % 2 ? 'c6_tear2' : 'c6_tear');

  if (st.scene) tickWorld(S, st.scene, time);
  const f = flags(S);
  if (st.carryImg && f.carrying) st.carryImg.setPosition(S.snap(S.px), S.snap(S.py - 30 + Math.sin(time / 200)));
  for (const p of st.pickups) if (p.img.visible && !p.taken && !p.pk.lit) p.img.setY(Math.round(p.y - (p.lit ? 0 : 1 + Math.sin(time / 260 + p.i))));
  goalArrow(S, time);
  if (S.busy()) return;

  if (st.patrols.length) patrols(S, time, dt);
  if (st.chaser) chaser(S, time, dt);
  if (st.stations.length && f.carrying) stations(S);
  if (st.pickups.length) pickups(S);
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

// ---------------------------------------------------------------- deliveries

// A station takes one load of its item. A group of stations fills a counter;
// when there are as many stations as loads (or "once" is set) each one takes
// a single load, so the shares come out fair.
function makeStations(S) {
  const st = S.c6, groups = st.c.stations.groups || [st.c.stations];
  groups.forEach(g => {
    const once = g.once || g.list.length >= g.max;
    g.list.forEach((s, i) => {
      st.stations.push({ ...s, g, once, key: g.count + '_at' + i, x: tx(s.at[0]), y: ty(s.at[1]) });
    });
  });
}

function stations(S) {
  const st = S.c6, f = flags(S);
  for (const s of st.stations) {
    if (s.item !== f.carryItem || Math.hypot(s.x - S.px, s.y - S.py) > 24) continue;
    if ((f[s.g.count] || 0) >= s.g.max) continue;
    if (s.once && f[s.key]) {
      if (!st.toldFull || st.toldFull !== s.key) {
        st.toldFull = s.key;
        floatText(S, S.sx(s.x), S.sy(s.y - 30), 'Already has one!', '#ff8a8a');
      }
      continue;
    }
    // Places that each take one load get one. Anywhere else takes all you hold.
    const n = s.once ? 1 : Math.max(1, Math.min(s.g.max - (f[s.g.count] || 0), inArms(S)));
    const set = [s.key];
    if (s.g.done && (f[s.g.count] || 0) + n >= s.g.max) set.push(s.g.done);
    if (s.once) st.toldFull = s.key;   // you are still standing here with the rest
    S.apply({ set, add: { [s.g.count]: n } });
    if (!s.once || f[s.g.count] >= s.g.max) dropLoad(S);
    S.refresh();
    sfx.play('pickup');
    burst(S, S.sx(s.x), S.sy(s.y - 10), 0xffd75e, 12, 26);
    floatText(S, S.sx(s.x), S.sy(s.y - 30), `Delivered to the ${s.name} (${f[s.g.count]}/${s.g.max})`, '#ffd75e');
    if (s.g.done && f[s.g.done]) S.cameras.main.flash(300, 255, 230, 150);
    return;
  }
}

// ---------------------------------------------------------------- things to pick up (tiles, candles)

function makePickups(S) {
  const st = S.c6, pk = st.c.pickups;
  pk.spots.forEach(([x, y], i) => {
    const img = S.add.image(tx(x), ty(y), pk.sprite).setOrigin(0.5, 1);
    S.layer.add(img);
    const glow = S.add.image(tx(x), ty(y) - 6, 'glow').setTint(0xffd75e).setAlpha(0.35).setScale(0.6);
    S.shadows.add(glow);
    const p = { i, img, glow, x: tx(x), y: ty(y), key: pk.flag + '_' + i, pk };
    st.pickups.push(p);
    paintPickup(S, p);
  });
}

function paintPickup(S, p) {
  const f = flags(S), pk = p.pk, done = !!f[p.key], on = S.ok(pk.if);
  p.taken = done && !pk.lit;
  p.lit = done && !!pk.lit;
  p.img.setTexture(p.lit ? pk.lit : pk.sprite);
  // candles stand at every shrine all along; tiles show only once you are looking for them
  p.img.setVisible(pk.lit ? true : on && !done);
  p.glow.setVisible(pk.lit ? p.lit : on && !done);
}

function pickups(S) {
  const st = S.c6, f = flags(S);
  for (const p of st.pickups) {
    if (f[p.key] || !S.ok(p.pk.if) || Math.hypot(p.x - S.px, p.y - S.py) > 14) continue;
    S.apply({ set: [p.key], add: { [p.pk.flag]: 1 } });
    S.refresh();
    sfx.play(p.pk.lit ? 'ok' : 'pickup');
    burst(S, S.sx(p.x), S.sy(p.y - 8), 0xffd75e, 10, 22);
    const n = p.pk.spots.length;
    floatText(S, S.sx(p.x), S.sy(p.y - 26), `${p.pk.text} (${f[p.pk.flag]}/${n})`, '#ffd75e');
    return;
  }
}

// ---------------------------------------------------------------- Constantinople: looters on patrol

function makePatrols(S) {
  const st = S.c6, pt = st.c.patrols;
  st.cone = S.add.graphics();
  S.shadows.add(st.cone);
  st.patrolCool = 0;
  pt.paths.forEach((path, i) => {
    const pts = path.map(([x, y]) => ({ x: tx(x), y: ty(y) }));
    const img = S.add.image(pts[0].x, pts[0].y, pt.sprite).setOrigin(0.5, 1);
    S.layer.add(img);
    st.patrols.push({ img, pts, to: 1, x: pts[0].x, y: pts[0].y, ang: 0, wait: i * 1200, t: 0, sh: S.shadow(pts[0].x, pts[0].y) });
  });
}

function patrols(S, time, dt) {
  const st = S.c6, pt = st.c.patrols;
  st.patrolCool -= dt;
  const g = st.cone;
  g.clear();
  for (const c of st.patrols) {
    let moving = false;
    if (c.wait > 0) {
      c.wait -= dt;
      c.ang += Math.sin(time / 300) * dt / 1500;   // looking around at the corner
    } else {
      const to = c.pts[c.to], d = dist(c, to), sp = 26 * dt / 1000;
      if (d <= sp) { c.x = to.x; c.y = to.y; c.to = (c.to + 1) % c.pts.length; c.wait = 900; }
      else {
        c.ang = Math.atan2(to.y - c.y, to.x - c.x);
        c.x += (to.x - c.x) / d * sp; c.y += (to.y - c.y) / d * sp; moving = true;
      }
    }
    c.t += dt;
    walkFrame(S, c.img, pt.sprite, moving, c.t, Math.cos(c.ang), Math.sin(c.ang));
    c.img.setPosition(Math.round(c.x), Math.round(c.y));
    c.sh.setPosition(Math.round(c.x), Math.round(c.y) - 1);

    // the cone of their gaze
    const R = 56, half = 0.5, ex = c.x, ey = c.y - 6;
    const hot = st.patrolCool <= 0;
    g.fillStyle(hot ? 0xff9a6a : 0x9a9ab0, hot ? 0.16 : 0.08);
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
  const st = S.c6, pt = st.c.patrols;
  st.patrolCool = 99999;
  sfx.play('alert');
  floatText(S, S.sx(c.x), S.sy(c.y - 38), '!', '#ff8a8a', { title: true });
  S.dialog.say([{ name: pt.name, text: pt.line }], () => {
    S.ask(S.makeQuestion('mixed', pt.name), ok => {
      if (ok) {
        st.patrolCool = 9000;
        S.apply({ charge: 4 });
        floatText(S, S.sx(S.px), S.sy(S.py - 34), 'He lets you pass. Combo +4%', '#ffd75e');
      } else {
        st.patrolCool = 4000;
        const r = pt.reset;
        S.dialog.say([{ name: pt.name, text: 'Wrong! Off to the priest with you, and stay off my street.' }], () => placePlayer(S, tx(r[0]), ty(r[1])));
      }
    });
  });
}

// ---------------------------------------------------------------- London: the greedy clothier

function chaserOn(S) {
  const ch = S.c6.c && S.c6.c.chaser;
  return !!ch && S.ok(ch.if) && !(ch.hideIf && S.ok(ch.hideIf));
}

function makeChaser(S) {
  const st = S.c6, ch = st.c.chaser;
  const x = tx(ch.home[0]), y = ty(ch.home[1]);
  const img = S.add.image(x, y, ch.sprite).setOrigin(0.5, 1);
  S.layer.add(img);
  st.chaser = { img, x, y, home: { x, y }, t: 0, cool: 0, sh: S.shadow(x, y) };
  const on = chaserOn(S);
  img.setVisible(on); st.chaser.sh.setVisible(on);
}

function chaser(S, time, dt) {
  const st = S.c6, ch = st.c.chaser, b = st.chaser, f = flags(S);
  if (!chaserOn(S)) return;
  b.cool -= dt;
  const carrying = f.carrying && f.carryItem === ch.item;
  const dp = Math.hypot(b.x - S.px, b.y - S.py), dh = dist(b, b.home);
  let gx = b.home.x, gy = b.home.y, sp = 28;
  if (carrying && b.cool <= 0 && dp < 84 && dh < 150) { gx = S.px; gy = S.py; sp = 50; }
  const d = Math.hypot(gx - b.x, gy - b.y), step = sp * dt / 1000;
  const vx = d > 1 ? (gx - b.x) / d : 0, vy = d > 1 ? (gy - b.y) / d : 0;
  const moving = d > 1 && slide(S, b, vx * Math.min(step, d), vy * Math.min(step, d));
  b.t += dt;
  walkFrame(S, b.img, ch.sprite, moving, b.t, vx, vy);
  b.img.setPosition(Math.round(b.x), Math.round(b.y));
  b.sh.setPosition(Math.round(b.x), Math.round(b.y) - 1);
  if (carrying && b.cool <= 0 && Math.hypot(b.x - S.px, b.y - S.py) < 11) {
    b.cool = 5000;
    dropLoad(S);
    S.refresh();
    sfx.play('bad');
    S.cameras.main.shake(200, 0.004);
    S.dialog.say([{ name: ch.name, text: ch.line }]);
  }
}

// ---------------------------------------------------------------- minigames

const GAMES = {
  clock: { owner: 'clockmaker', title: 'Set the church clock', kind: 'timing', marks: 'gear', help: 'Press SPACE (or tap) as the pendulum crosses each gold mark' },
  buttress: { owner: 'mason', title: 'Raise a flying buttress', kind: 'timing', marks: 'stone', help: 'Press SPACE (or tap) as the line crosses the gold mark to set each stone' },
  icon: { owner: 'icon', title: 'Paint an icon', kind: 'timing', marks: 'gold', help: 'Press SPACE (or tap) as the brush crosses the gold mark to lay on gold leaf' },
  debate: { owner: 'debater', title: 'A debate at the schools', kind: 'mash', help: 'Mash SPACE (or tap fast) to push the bar to the green end' },
};

// Small games in an overlay. SPACE or a tap is the only control.
function minigame(S, key) {
  const st = S.c6, G = GAMES[key];
  if (!G) return;
  const root = S.panel(G.title);
  skipButton(S, root, () => finish(true));
  dressPanel(S, root);
  const g = { key, root, t: 0, over: false };
  st.game = g;

  const finish = won => {
    if (g.over) return;
    g.over = true;
    S.input.keyboard.off('keydown-SPACE', press);
    S.time.delayedCall(g.quick ? 120 : (won ? 900 : 1300), () => {
      st.game = null;
      S.closeOverlay();
      if (won) {
        S.apply({ set: [key + '_won'] });
        S.time.delayedCall(260, () => {
          const npc = S.npcs.find(n => n.def.id === G.owner && S.near(n, 60));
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
  // The learning version of this game (src/minigames/learn/ch6.js) replaces the old one.
  if (LEARN[key]) { g.press = g.tick = g.key = () => {}; playLearn(S, root, LEARN[key], won => { g.quick = true; finish(won); }); return; }
  root.add(button(S, W - 120, H - 48, 72, 18, 'Stop', () => { if (!g.over) finish(false); }));
  const msg = txt(S, W / 2, H - 64, G.help, { ox: 0.5, color: '#f3ecdc' });
  root.add(msg);

  if (G.kind === 'timing') {
    // A line sweeps back and forth over a picture of the job. Hit the gold mark three times.
    const x0 = 90, x1 = W - 90, y0 = 64, y1 = 176;
    // The picture of the job is painted once: the clock in its tower, the
    // cathedral wall under scaffolding, the icon on the painter's bench.
    backdrop(S, root, key, x0, y0);
    const art = [];
    if (key === 'clock') {
      // the hand swings over the painted dial: its shadow, the hand, a brass hub
      const hand = (dx, dy, col, a) => S.add.rectangle(W / 2 + dx, y0 + 40 + dy, 3, 22, col, a).setOrigin(0.5, 1);
      art.push(hand(0, 0, 0x1a1420, 1), hand(2, 2, 0x000000, 0.25));
      root.add([art[1], art[0], S.add.circle(W / 2, y0 + 40, 3, 0xd8a840).setStrokeStyle(1, 0x3a2a10)]);
    }
    const mark = goldMark(S, root, y0 + 2, y1 - y0 - 4);
    const line = sweepLine(S, root, x0, y0, y1 - y0);
    const info = txt(S, W / 2, 190, '', { ox: 0.5, color: '#ffd75e' });
    root.add(info);
    const built = [];
    let hits = 0, misses = 0, speed = 100, dir = 1, x = x0;
    const place = () => mark.setX(rand(x0 + 30, x1 - 30));
    const show = () => info.setText(`${key === 'clock' ? 'Ticks' : key === 'icon' ? 'Gold leaf' : 'Stones'} ${hits}/3     Misses ${misses}/4`);
    place(); show();
    g.tick = dt => {
      if (g.over) return;
      x += dir * speed * dt / 1000;
      if (x > x1) { x = x1; dir = -1; } else if (x < x0) { x = x0; dir = 1; }
      line.setX(x);
      if (key === 'clock' && art[0]) { const r = (x - W / 2) / (x1 - x0) * 1.6; art[0].setRotation(r); art[1].setRotation(r); }
    };
    g.press = () => {
      if (Math.abs(x - mark.x) <= 9) {
        hits++; sfx.play('ok');
        if (key === 'buttress') {   // a cut stone, lit on top, dark below, with its shadow on the scaffold
          const sx = x1 - 72 - hits * 22, sy = y1 - 14 - hits * 26;
          root.add(S.add.rectangle(sx + 3, sy + 3, 24, 12, 0x000000, 0.3).setOrigin(0));
          const s = S.add.rectangle(sx, sy, 24, 12, 0xe0d4b8).setOrigin(0).setStrokeStyle(1, 0x5a5040); root.add(s); built.push(s);
          root.add([S.add.rectangle(sx + 1, sy + 1, 22, 2, 0xfaf2dc).setOrigin(0), S.add.rectangle(sx + 1, sy + 9, 22, 2, 0xb0a488).setOrigin(0), S.add.rectangle(sx + 12, sy + 3, 1, 6, 0xb0a488).setOrigin(0)]);
        }
        if (key === 'icon') {       // a fold of the robe laid in colour, with a lit edge and a gold hem
          const col = [0x3f5ab8, 0xb8312a, 0xe8b84a][hits - 1], ix = W / 2 - 30 + hits * 15;
          root.add([S.add.rectangle(ix, y0 + 70, 12, 30, col), S.add.rectangle(ix - 4, y0 + 70, 2, 28, 0xffffff, 0.35), S.add.rectangle(ix + 4.5, y0 + 70, 3, 30, 0x000000, 0.22), S.add.rectangle(ix, y0 + 84, 12, 2, 0xfff2b0, 0.9)]);
        }
        speed += 28; place();
        if (hits >= 3) { msg.setText({ clock: 'The clock keeps perfect time!', buttress: 'The buttress holds the wall!', icon: 'A beautiful icon!' }[key]); finish(true); }
      } else {
        misses++; sfx.play('bad'); S.cameras.main.shake(120, 0.003);
        if (misses >= 4) { msg.setText('Not quite. Try again later.'); finish(false); }
      }
      show();
    };
  } else {
    // A debate: your arguments push the marker right, the other scholar pushes it back.
    const push = 0.22, gain = 0.055;
    const bx = 100, bw = W - 200, by = 150;
    backdrop(S, root, 'hall', 60, 52);   // the lecture hall, painted once
    const bar = tugBar(S, root, bx, by, bw, 0x3f86b5);
    const youSh = groundShadow(S, root, W / 2 - 40, 128), themSh = groundShadow(S, root, W / 2 + 40, 128);
    const you = S.add.image(W / 2 - 40, 128, S.player.texture.key, S.player.frame.name).setOrigin(0.5, 1).setScale(2);
    const them = S.add.image(W / 2 + 40, 128, 'c6_debater').setOrigin(0.5, 1).setScale(2).setFlipX(true);
    root.add([you, them]);
    const words = ['Faith first, then reason!', 'Aristotle says...', 'Reason has a wide scope!', 'I read it in the Summa!', 'Logic proves it!'];
    const theirs = ['How many angels on a pin?', 'Seven hundred!', 'No, a thousand!', 'Define your terms!', 'Prove it!'];
    let v = 0.5, said = 0;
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
      if (v <= 0 || g.t > 20000) { v = Math.max(0, v); msg.setText('He talked you in circles!'); sfx.play('bad'); finish(false); }
      draw();
    };
    g.press = () => {
      v += gain;
      if (++said % 4 === 0) { say(you.x, 70, words[(said / 4) % words.length | 0], '#ffd75e'); sfx.play('alert'); }
      if (v >= 1) { v = 1; msg.setText('He has no answer. You win!'); sfx.play('phase'); finish(true); }
      draw();
    };
    draw();
  }
}

// ---------------------------------------------------------------- the goal arrow

// Where each quest step happens: [area, what to point at]. "what" is a
// person's id (or a list, nearest wins), a special target, or a function of
// the flags for steps that move around (carrying a load...).
const HEARD = [['heard_dig', 'digger'], ['heard_flee', 'mother'], ['heard_wage', 'worker'], ['heard_riot', 'rioter']];
const GOALS = {
  warden_met: ['london', 'warden'],
  'wool>=4': ['london', f => f.carrying ? 'station' : 'shipper'],
  guild_done: ['london', 'warden'],
  tax_start: ['london', 'officer'],
  lords_yes: ['london', 'lord'],
  commons_yes: ['london', 'commoner'],
  tax_done: ['london', 'officer'],
  godric_met: ['england', 'godric'],
  'trade>=3': ['england', f => f.carrying ? 'station' : 'godric'],
  feast_a: ['england', f => [f.feast_start ? null : 'godric', f.feast_a ? null : 'feaster', f.feast_b ? null : 'thief'].filter(Boolean)],
  'shrines>=3': ['england', f => f.shrine_start ? 'pickup' : 'godric'],
  blessing: ['england', f => f.rome ? 'father' : 'godric'],
  'alms>=3': ['england', f => f.carrying ? 'station' : 'godric'],
  godric_done: ['england', 'hermit'],
  cons_met: ['constantinople', 'priest'],
  byz_start: ['constantinople', 'priest'],
  'tiles>=5': ['constantinople', 'pickup'],
  mosaic_done: ['constantinople', 'priest'],
  rus_met: ['rus', 'collector'],
  'furs>=3': ['rus', f => {
    if (!f.fur_start) return 'collector';
    const left = ['trapper1', 'trapper2', 'trapper3'].filter((t, i) => !f['got_fur' + (i + 1)]);
    return left.length ? left : 'station';
  }],
  rus_done: ['rus', 'prince'],
  amiens_met: ['france', 'mason'],
  buttress_done: ['france', 'mason'],
  debate_done: ['france', 'debater'],
  aquinas_done: ['france', 'aquinas'],
  plague: ['london', 'ripple'],
  'heard>=3': ['london', f => HEARD.filter(([k]) => !f[k]).map(([, id]) => id)],
  rent_done: ['london', 'landlord'],
  'shards>=22': [null, 'shard'],
  never: ['london', 'gate'],
};

const stepKey = s => [].concat(s.done)[0];
const goalOf = s => GOALS[stepKey(s)] || s.door;   // a door: a step inside a house (core/indoor.js)

// The goal line and arrow follow the first unfinished step that happens in
// the area you are in, else the first unfinished step anywhere.
function pickGoal(S) {
  const st = S.c6;
  const steps = [];
  for (const q of S.world.quests || []) {
    if (q.start && !S.ok(q.start)) continue;
    const step = q.steps.find(x => !S.ok(x.done));
    if (step) steps.push(step);
  }
  const pick = steps.find(x => (goalOf(x) || [])[0] === st.id) || steps[0];
  if (pick) { st.goal = goalOf(pick) || null; S.goalText = pick.text; }
  else st.goal = S.state.shards >= S.need ? GOALS.never : GOALS['shards>=22'];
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
  const st = S.c6, g = st.goal;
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
  if (what === 'station') {
    return near(st.stations.filter(s => s.item === f.carryItem && !(s.once && f[s.key])).map(s => ({ x: s.x, y: s.y, h: 18 })));
  }
  if (what === 'pickup') return near(st.pickups.filter(p => !f[p.key]).map(p => ({ x: p.x, y: p.y, h: 14 })));
  if (what === 'ripple') return near(S.items.filter(it => it.def.sprite === 'c6_ripple' && it.img.visible).map(it => ({ x: it.x, y: it.y, h: 16 })));
  if (what === 'shard') return near((S.shards || []).filter(s => !S.state.taken[s.eid] && s.img.active !== false).map(s => ({ x: s.x, y: s.y, h: 14 })));
  if (String(what).startsWith('door:')) return doorTarget(S, what);
  if (what === 'gate') return S.gate ? { x: S.gate.x, y: S.gate.y, h: 40 } : null;
  const names = [].concat(what);
  return near(S.npcs.filter(n => names.includes(n.def.id) && n.img.visible && n.x > -900).map(n => ({ x: n.x, y: n.y, h: 34 })));
}

function goalArrow(S, time) {
  const st = S.c6, a = st.goalArrow;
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

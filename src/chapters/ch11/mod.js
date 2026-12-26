// Chapter 11: The Transformation of the West (1450 to 1750). The chapter's own gameplay.
//
// The world data (data/chapters/ch11-transformation-of-the-west.json, made by
// tools/build_ch11_world.py) puts a "c11" block on each area. This module reads
// it and adds what makes each place play differently:
//   Wittenberg  carry printed copies of Luther's theses around town while an
//               indulgence seller tries to snatch them
//   Florence    sealed letters to the ambassadors, and a sketch with Leonardo
//   England     primers to gather while a witch-hunter patrols, then a ripple
//               into the Civil War and a Leveler petition to sign
//   London      lost things for the newsletter, a telescope and a debate
//   France      royal invitations to the nobles, then a ripple to Paris in the
//               1770s and a coffeehouse argument
//   Yorkshire   raw wool to the cottages of the domestic system, and Kay's shuttle
//
// launch.js imports this file (world.module) and calls boot. WorldScene calls
// create, enterArea, update and act (an "act" is {mod: "..."} in the data).

import { doorTarget } from '../../core/indoor.js';
import { skipButton } from '../../core/testmode.js';
import { paintArt } from './art.js';
import { WORLDS } from './worlds.js';
import { buildWorld, tickWorld, paintWorlds } from '../../core/worldkit.js';
import { TILE } from '../../core/tiles.js';
import { lamp } from '../../core/light.js';
import { txt, burst, floatText, button } from '../../core/ui.js';
import { sfx } from '../../core/sfx.js';
import { rand } from '../../core/util.js';
import { W, H } from '../../config.js';
import { playLearn } from '../../minigames/learn.js';
import { LEARN } from '../../minigames/learn/ch11.js';

const ITEM_NAMES = { theses: 'printed theses', letter: 'a sealed letter', invite: 'a royal invitation', wool: 'raw wool' };

// One trip: one visit to the source loads everything still owed.
const MANY = { theses: 'copies of the theses', letter: 'sealed letters', invite: 'royal invitations', wool: 'bundles of raw wool' };
function inArms(S) {
  const f = S.state.flags;
  const s = (S.c11.stations || []).find(x => x.item === f.carryItem);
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

export function boot(scene) { paintWorlds(scene, WORLDS); paintArt(scene); }

// ---------------------------------------------------------------- set up

export function create(S) {
  paintArt(S);   // already painted at boot; this is a cheap safety net
  const st = S.c11 = { people: [], decor: [] };

  // a small HUD line under the top bar: what you carry
  st.hudBg = S.add.rectangle(2, 17, 10, 13, 0x000000, 0.55).setOrigin(0).setDepth(100).setVisible(false);
  st.hud = txt(S, 6, 16, '', { color: '#ffd75e' }).setDepth(101);

  // The goal arrow: bobs over the next person or place, or sits at the screen
  // edge pointing the way (to the right exit when the goal is in another area).
  st.goalArrow = S.add.image(0, 0, 'c11_goal').setDepth(102).setVisible(false);

  const orig = S.refresh.bind(S);
  S.refresh = () => { orig(); refresh(S); };
}

function setHud(S, str) {
  const st = S.c11;
  st.hud.setText(str || '');
  st.hudBg.setVisible(!!str).setSize(st.hud.width + 9, 13);
}

function visible(S, def) {
  if (def.showIf && !S.ok(def.showIf)) return false;
  if (def.hideIf && S.ok(def.hideIf)) return false;
  return true;
}

function refresh(S) {
  const st = S.c11;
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
  const st = S.c11;
  const area = S.area || S.world.areas[id];
  const c = area.c11;
  Object.assign(st, { id, c, people: [], decor: [], tears: [], stations: [], pickups: [], patrols: [], chaser: null, carryImg: null, cone: null });
  if (!c) { setHud(S, ''); return; }
  const f = flags(S);

  // A load does not travel between times and places.
  if (f.carrying && f.carryArea !== id) dropLoad(S);

  // Buildings and props, each with its own shading and cast shadow.
  const world = WORLDS[id], swap = (world && world.swap) || {};
  for (const [key0, x, y, opt] of c.decor || []) {
    if (((world && world.drop) || []).includes(key0 + '@' + x)) continue;
    const key = swap[key0 + '@' + x] || swap[key0] || key0;
    const img = S.add.image(tx(x) + ((opt && opt.dx) || 0), y * TILE + 16, key).setOrigin(0.5, 1);
    S.layer.add(img);
    st.decor.push({ img, key, opt });
    if (key === 'c11_lamp' || key === 'c11_fire') {
      if (key === 'c11_fire') lamp(S, tx(x), y * TILE + 8, { r: 46, drop: 6 }); else lamp(S, tx(x), y * TILE - 6);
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

  // Tears in time stand on the "u" exits.
  for (const e of (S.exits && S.exits.u) || []) {
    const img = S.add.image(e.x, e.y + 2, 'c11_tear').setOrigin(0.5, 1).setAlpha(0.9);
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

  st.scene = world ? buildWorld(S, world) : null;   // the painted place, see worlds.js

  // what you carry floats over your head
  st.carryImg = S.add.image(S.px, S.py - 30, 'c11_' + (f.carryItem || 'wool')).setVisible(!!f.carrying);
  S.topLayer.add(st.carryImg);
}

// ---------------------------------------------------------------- acts

export function act(S, str) {
  const st = S.c11, f = flags(S);
  const [what, arg] = str.split(':');
  if (what === 'carry') {
    f.carrying = 1; f.carryItem = arg; f.carryArea = st.id;
    if (st.carryImg) st.carryImg.setTexture('c11_' + arg).setVisible(true);
    sfx.play('pickup');
    floatText(S, S.sx(S.px), S.sy(S.py - 34), 'Picked up ' + loadName(S), '#ffd75e');
  } else if (what === 'drop') {
    dropLoad(S);
    sfx.play('ok');
  } else if (what === 'game') {
    S.time.delayedCall(120, () => minigame(S, arg));
  } else if (what === 'era') {
    if (f.carrying) dropLoad(S);
    toEra(S, true);
  }
}

function dropLoad(S) {
  const f = flags(S);
  delete f.carrying; delete f.carryItem; delete f.carryArea;
  if (S.c11.carryImg) S.c11.carryImg.setVisible(false);
  S.speedMul = 1;
}

// After a ripple: the same place in a later time (England in the Civil War, Paris in the 1770s).
function toEra(S, now) {
  const st = S.c11, e = st.c.era, area = S.area;
  if (!e) return;
  area.name = e.name; area.sub = e.sub; area.tint = e.tint;
  S.areaText.setText(e.name);
  S.tintRect.setFillStyle(e.tint[0], e.tint[1]);
  for (const d of st.decor) if (d.opt && d.opt.if) d.img.setTexture(S.ok(d.opt.if) ? d.opt.sprite : d.key);
  if (now) {
    S.cameras.main.flash(500, 40, 20, 60);   // the sound comes from the act (WorldScene.apply)
    S.time.delayedCall(600, () => S.showBanner(area));
  }
}

// ---------------------------------------------------------------- the frame

export function update(S, time, dt) {
  const st = S.c11;
  if (!st || !st.c) return;
  if (st.game) { st.game.tick(dt); return; }
  for (const t of st.tears) t.setTexture(Math.floor(time / 220) % 2 ? 'c11_tear2' : 'c11_tear');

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
  const st = S.c11, groups = st.c.stations.groups || [st.c.stations];
  groups.forEach(g => {
    const once = g.once || g.list.length >= g.max;
    g.list.forEach((s, i) => {
      st.stations.push({ ...s, g, once, key: g.count + '_at' + i, x: tx(s.at[0]), y: ty(s.at[1]) });
    });
  });
}

function stations(S) {
  const st = S.c11, f = flags(S);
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

// ---------------------------------------------------------------- things to pick up (primers, lost things)

function makePickups(S) {
  const st = S.c11, pk = st.c.pickups;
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
  // a pickup with a lit picture stays in place once done; others show only while you look for them
  p.img.setVisible(pk.lit ? true : on && !done);
  p.glow.setVisible(pk.lit ? p.lit : on && !done);
}

function pickups(S) {
  const st = S.c11, f = flags(S);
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

// ---------------------------------------------------------------- England: the witch-hunter on patrol

function makePatrols(S) {
  const st = S.c11, pt = st.c.patrols;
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
  const st = S.c11, pt = st.c.patrols;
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
  const st = S.c11, pt = st.c.patrols;
  st.patrolCool = 99999;
  sfx.play('alert');
  floatText(S, S.sx(c.x), S.sy(c.y - 38), '!', '#ff8a8a', { title: true });
  S.dialog.say([{ name: pt.name, text: pt.line }], () => {
    S.ask(S.makeQuestion('mixed', pt.name), ok => {
      if (ok) {
        st.patrolCool = 9000;
        S.apply({ charge: 4 });
        floatText(S, S.sx(S.px), S.sy(S.py - 34), 'He lets you go. Combo +4%', '#ffd75e');
      } else {
        st.patrolCool = 4000;
        const r = pt.reset;
        S.dialog.say([{ name: pt.name, text: 'Wrong! Back to the schoolhouse with you, and keep out of my way.' }], () => placePlayer(S, tx(r[0]), ty(r[1])));
      }
    });
  });
}

// ---------------------------------------------------------------- Wittenberg: the indulgence seller

function chaserOn(S) {
  const ch = S.c11.c && S.c11.c.chaser;
  return !!ch && S.ok(ch.if) && !(ch.hideIf && S.ok(ch.hideIf));
}

function makeChaser(S) {
  const st = S.c11, ch = st.c.chaser;
  const x = tx(ch.home[0]), y = ty(ch.home[1]);
  const img = S.add.image(x, y, ch.sprite).setOrigin(0.5, 1);
  S.layer.add(img);
  st.chaser = { img, x, y, home: { x, y }, t: 0, cool: 0, sh: S.shadow(x, y) };
  const on = chaserOn(S);
  img.setVisible(on); st.chaser.sh.setVisible(on);
}

function chaser(S, time, dt) {
  const st = S.c11, ch = st.c.chaser, b = st.chaser, f = flags(S);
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
  sketch: { owner: 'leonardo', title: "Leonardo's sketch", kind: 'timing', help: 'Press SPACE (or tap) as the line crosses the gold mark to draw each part' },
  telescope: { owner: 'astronomer', title: 'Look through the telescope', kind: 'timing', help: 'Press SPACE (or tap) as the line crosses the gold mark to catch each planet' },
  shuttle: { owner: 'kay', title: "Test John Kay's flying shuttle", kind: 'timing', help: 'Press SPACE (or tap) as the shuttle crosses the gold mark' },
  descartes: {
    owner: 'skeptic', title: 'Doubt everything', kind: 'mash', rival: 'c11_schoolman', help: 'Mash SPACE (or tap fast) to push the bar to the green end',
    words: ['Doubt it, then test it!', 'Reason can find the laws!', 'Copernicus was right!', 'Show me the proof!'],
    theirs: ['The ancients knew it all!', 'It is written!', 'Do not question it!', 'The sun goes round us!'],
    win: 'He has no answer. Reason wins!', lose: 'He would not budge this time!',
  },
  coffee: {
    owner: 'debater', title: 'A coffeehouse argument', kind: 'mash', rival: 'c11_censor', help: 'Mash SPACE (or tap fast) to push the bar to the green end',
    words: ['Reason is the key to truth!', 'Progress is possible!', 'Society has laws too!', 'Educate everyone!'],
    theirs: ['Reason is dangerous!', 'Leave things as they are!', 'New ideas, bah!', 'More coffee, less talk!'],
    win: 'The whole coffeehouse cheers. You win!', lose: 'He talked louder than you this time!',
  },
};

// Small games in an overlay. SPACE or a tap is the only control.
function minigame(S, key) {
  const st = S.c11, G = GAMES[key];
  if (!G) return;
  const root = S.panel(G.title);
  skipButton(S, root, () => finish(true));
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
  // The learning version of this game (src/minigames/learn/ch11.js) replaces the old one.
  if (LEARN[key]) { g.press = g.tick = g.key = () => {}; playLearn(S, root, LEARN[key], won => { g.quick = true; finish(won); }); return; }
  root.add(button(S, W - 120, H - 48, 72, 18, 'Stop', () => { if (!g.over) finish(false); }));
  const msg = txt(S, W / 2, H - 64, G.help, { ox: 0.5, color: '#f3ecdc' });
  root.add(msg);

  if (G.kind === 'timing') {
    // A line sweeps back and forth over a picture of the job. Hit the gold mark three times.
    const x0 = 90, x1 = W - 90, y0 = 64, y1 = 176;
    const bg = { sketch: 0xe8dcc0, telescope: 0x0e1030, shuttle: 0x5a4030 }[key];
    root.add(S.add.rectangle(x0, y0, x1 - x0, y1 - y0, bg).setOrigin(0).setStrokeStyle(1, 0xe8b84a));
    const art = [];
    if (key === 'sketch') {
      // a page of Leonardo's notebook: a figure in a circle and a square
      root.add(S.add.circle(W / 2, y0 + 56, 40).setStrokeStyle(1, 0x8a6a4a));
      root.add(S.add.rectangle(W / 2, y0 + 58, 70, 70).setStrokeStyle(1, 0x8a6a4a));
    } else if (key === 'telescope') {
      // stars, and the sun in the middle the way Copernicus said
      for (let i = 0; i < 40; i++) root.add(S.add.rectangle(rand(x0 + 4, x1 - 4), rand(y0 + 4, y1 - 4), 1, 1, 0xffffff, Math.random() * 0.6 + 0.3));
      root.add(S.add.circle(W / 2, y0 + 56, 10, 0xffd75e));
      for (const r of [22, 34, 46]) root.add(S.add.circle(W / 2, y0 + 56, r).setStrokeStyle(1, 0x5a6aa8, 0.6));
    } else {
      // threads on the loom
      for (let j = 0; j < 9; j++) root.add(S.add.rectangle(x0 + 6, y0 + 10 + j * 12, x1 - x0 - 12, 1, 0xe8dcc0, 0.7).setOrigin(0));
      art.push(S.add.rectangle(x0, y0 + 56, 18, 6, 0xc08a3a).setStrokeStyle(1, 0x3a2410));
      root.add(art);
    }
    const mark = S.add.rectangle(0, y0 + 2, 8, y1 - y0 - 4, 0xffd75e, 0.55).setOrigin(0.5, 0);
    const line = S.add.rectangle(x0, y0, 2, y1 - y0, 0x7df0ff, 0.9).setOrigin(0.5, 0);
    root.add([mark, line]);
    const info = txt(S, W / 2, 190, '', { ox: 0.5, color: '#ffd75e' });
    root.add(info);
    const built = [];
    let hits = 0, misses = 0, speed = 100, dir = 1, x = x0;
    const place = () => mark.setX(rand(x0 + 30, x1 - 30));
    const show = () => info.setText(`${{ sketch: 'Lines', telescope: 'Planets', shuttle: 'Threads' }[key]} ${hits}/3     Misses ${misses}/4`);
    place(); show();
    g.tick = dt => {
      if (g.over) return;
      x += dir * speed * dt / 1000;
      if (x > x1) { x = x1; dir = -1; } else if (x < x0) { x = x0; dir = 1; }
      line.setX(x);
      if (key === 'shuttle' && art[0]) art[0].setX(x - 9);
    };
    g.press = () => {
      if (Math.abs(x - mark.x) <= 9) {
        hits++; sfx.play('ok');
        if (key === 'sketch') root.add(S.add.rectangle(W / 2 - 16 + (hits - 1) * 16, y0 + 40 + (hits % 2) * 20, 2, 26, 0x5a3a2a).setRotation(hits * 0.7));
        if (key === 'telescope') root.add(S.add.circle(W / 2 + [22, -34, 46][hits - 1], y0 + 56, 4, [0x7df0ff, 0xd6432e, 0xe8b84a][hits - 1]));
        if (key === 'shuttle') root.add(S.add.rectangle(x0 + 6, y0 + 10 + hits * 30, x1 - x0 - 12, 3, 0x3f86b5).setOrigin(0));
        speed += 28; place();
        if (hits >= 3) { msg.setText({ sketch: 'A fine, realistic drawing!', telescope: 'You found all three planets!', shuttle: 'One weaver, the work of two!' }[key]); finish(true); }
      } else {
        misses++; sfx.play('bad'); S.cameras.main.shake(120, 0.003);
        if (misses >= 4) { msg.setText('Not quite. Try again later.'); finish(false); }
      }
      show();
    };
  } else {
    // An argument: your points push the marker right, the other side pushes it back.
    const push = 0.22, gain = 0.055;
    const bx = 100, bw = W - 200, by = 150;
    root.add(S.add.rectangle(bx, by, bw, 12, 0x2a2030).setOrigin(0).setStrokeStyle(1, 0xe8b84a));
    root.add(S.add.rectangle(bx + bw - 2, by - 3, 2, 18, 0x7ad65a).setOrigin(0));
    root.add(S.add.rectangle(bx, by - 3, 2, 18, 0xd6432e).setOrigin(0));
    const fill = S.add.rectangle(bx + 1, by + 1, bw / 2, 10, 0x3f86b5).setOrigin(0);
    const knob = S.add.rectangle(bx + bw / 2, by - 2, 4, 16, 0xffffff).setOrigin(0.5, 0);
    const you = S.add.image(W / 2 - 40, 128, S.player.texture.key, S.player.frame.name).setOrigin(0.5, 1).setScale(2);
    const them = S.add.image(W / 2 + 40, 128, G.rival).setOrigin(0.5, 1).setScale(2).setFlipX(true);
    root.add([fill, knob, you, them]);
    const words = G.words, theirs = G.theirs;
    let v = 0.5, said = 0;
    const timer = txt(S, W / 2, 168, '', { ox: 0.5, color: '#ffd75e' });
    root.add(timer);
    const draw = () => {
      fill.setSize(Math.max(1, (bw - 2) * v), 10);
      knob.setX(bx + bw * v);
      you.setX(W / 2 - 40 + (v - 0.5) * 30); them.setX(W / 2 + 40 + (v - 0.5) * 30);
    };
    g.tick = dt => {
      if (g.over) return;
      g.t += dt;
      v -= push * dt / 1000;
      timer.setText(`${Math.max(0, Math.ceil(20 - g.t / 1000))}s`);
      if (Math.random() < dt / 900) say(them.x, 70, theirs[Math.floor(Math.random() * theirs.length)], '#ff8a8a');
      if (v <= 0 || g.t > 20000) { v = Math.max(0, v); msg.setText(G.lose); sfx.play('bad'); finish(false); }
      draw();
    };
    g.press = () => {
      v += gain;
      if (++said % 4 === 0) { say(you.x, 70, words[(said / 4) % words.length | 0], '#ffd75e'); sfx.play('alert'); }
      if (v >= 1) { v = 1; msg.setText(G.win); sfx.play('phase'); finish(true); }
      draw();
    };
    draw();
  }
}

// ---------------------------------------------------------------- the goal arrow

// Where each quest step happens: [area, what to point at]. "what" is a
// person's id (or a list, nearest wins), a special target, or a function of
// the flags for steps that move around (carrying a load...).
const SIGNERS = [['sign_a', 'apprentice'], ['sign_b', 'laborer'], ['sign_c', 'widow']];
const carryOr = who => f => f.carrying ? 'station' : who;
const GOALS = {
  luther_met: ['wittenberg', 'luther'],
  'theses>=4': ['wittenberg', carryOr('printer')],
  theses_done: ['wittenberg', 'luther'],
  prince_done: ['wittenberg', 'prince'],
  florence_met: ['florence', 'ruler'],
  florence_start: ['florence', 'ruler'],
  'letters>=3': ['florence', carryOr('secretary')],
  letters_done: ['florence', 'ruler'],
  sketch_won: ['florence', 'leonardo'],
  leonardo_done: ['florence', 'leonardo'],
  machiavelli_done: ['florence', 'machiavelli'],
  england_met: ['england', 'schoolmaster'],
  school_start: ['england', 'schoolmaster'],
  'books>=5': ['england', 'pickup'],
  school_done: ['england', 'schoolmaster'],
  civilwar: ['england', 'ripple'],
  petition_start: ['england', 'leveler'],
  'signed>=3': ['england', f => SIGNERS.filter(([k]) => !f[k]).map(([, id]) => id)],
  petition_done: ['england', 'leveler'],
  pamphlet_done: ['england', 'pamphlet'],
  london_met: ['london', 'newsman'],
  lost_start: ['london', 'newsman'],
  'lost>=5': ['london', 'pickup'],
  lost_done: ['london', 'newsman'],
  telescope_won: ['london', 'astronomer'],
  stars_done: ['london', 'astronomer'],
  descartes_won: ['london', 'skeptic'],
  reason_done: ['london', 'skeptic'],
  newton_done: ['london', 'newton'],
  france_met: ['france', 'louis'],
  court_start: ['france', 'louis'],
  'invites>=3': ['france', carryOr('chamberlain')],
  court_done: ['france', 'louis'],
  minister_done: ['france', 'minister'],
  paris: ['france', 'ripple'],
  coffee_won: ['france', 'debater'],
  coffee_done: ['france', 'debater'],
  diderot_done: ['france', 'diderot'],
  york_met: ['yorkshire', 'merchant'],
  cloth_start: ['yorkshire', 'merchant'],
  'wool>=4': ['yorkshire', carryOr('merchant')],
  cloth_done: ['yorkshire', 'merchant'],
  shuttle_won: ['yorkshire', 'kay'],
  shuttle_done: ['yorkshire', 'kay'],
  potato_done: ['yorkshire', 'potato'],
  'shards>=24': [null, 'shard'],
  never: ['wittenberg', 'gate'],
};

const stepKey = s => [].concat(s.done)[0];
const goalOf = s => s && (GOALS[stepKey(s)] || s.door);

// The goal line and arrow follow the first unfinished step that happens in
// the area you are in, else the first unfinished step anywhere.
function pickGoal(S) {
  const st = S.c11;
  const steps = [];
  for (const q of S.world.quests || []) {
    if (q.start && !S.ok(q.start)) continue;
    const step = q.steps.find(x => !S.ok(x.done));
    if (step) steps.push(step);
  }
  const pick = steps.find(x => (goalOf(x) || [])[0] === st.id) || steps[0];
  if (pick) { st.goal = goalOf(pick) || null; S.goalText = pick.text; }
  else st.goal = S.state.shards >= S.need ? GOALS.never : GOALS['shards>=24'];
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
  const st = S.c11, g = st.goal;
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
  if (what === 'ripple') return near(S.items.filter(it => it.def.sprite === 'c11_ripple' && it.img.visible).map(it => ({ x: it.x, y: it.y, h: 16 })));
  if (what === 'shard') return near((S.shards || []).filter(s => !S.state.taken[s.eid] && s.img.active !== false).map(s => ({ x: s.x, y: s.y, h: 14 })));
  if (String(what).startsWith('door:')) return doorTarget(S, what);
  if (what === 'gate') return S.gate ? { x: S.gate.x, y: S.gate.y, h: 40 } : null;
  const names = [].concat(what);
  return near(S.npcs.filter(n => names.includes(n.def.id) && n.img.visible && n.x > -900).map(n => ({ x: n.x, y: n.y, h: 34 })));
}

function goalArrow(S, time) {
  const st = S.c11, a = st.goalArrow;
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

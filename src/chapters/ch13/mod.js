// Chapter 13: Africa and the Africans in the Age of the Atlantic Slave Trade.
// The chapter's own gameplay.
//
// The world data (data/chapters/ch13-atlantic-africa.json, made by
// tools/build_ch13_world.py) puts a "c13" block on each area. This module reads
// it and adds what makes each place play differently:
//   kongo     carry King Nzinga Mvemba's message to the river past Portuguese
//             guards (stay out of their sight, bushes block their view)
//   benin     pour bronze plaques at the casters' foundry
//   kumasi    lead four clan chiefs to the golden stool, then weave kente
//   elmina    voices from the rift (Baquaqua, Equiano), and a map of the
//             Atlantic trade to mark
//   palmares  defend the five villages
//
// The player never buys, sells, captures or carries a person.
//
// launch.js imports this file (world.module) and calls boot. WorldScene calls
// create, enterArea, update and act (an "act" is {mod: "..."} in the data).

import { currentStep } from '../../core/guide.js';
import { doorTarget } from '../../core/indoor.js';
import { skipButton } from '../../core/testmode.js';
import { paintArt } from './art.js';
import { WORLDS } from './worlds.js';
import { buildWorld, tickWorld, paintWorlds } from '../../core/worldkit.js';
import { TILE } from '../../core/tiles.js';
import { txt, burst, floatText, button } from '../../core/ui.js';
import { sfx } from '../../core/sfx.js';
import { rand, randInt, shuffle } from '../../core/util.js';
import { W, H } from '../../config.js';
import { playLearn } from '../../minigames/learn.js';
import { LEARN } from '../../minigames/learn/ch13.js';

const tx = x => x * TILE + 8;
const ty = y => y * TILE + 14;
const flags = S => S.state.flags;
const CHIEFS = ['c1', 'c2', 'c3', 'c4'];

export function boot(scene) { paintWorlds(scene, WORLDS); paintArt(scene); }

// ---------------------------------------------------------------- set up

export function create(S) {
  S.c13 = { people: [], guards: [], trail: [] };
  const st = S.c13;
  st.hudBg = S.add.rectangle(2, 17, 10, 13, 0x000000, 0.55).setOrigin(0).setDepth(100).setVisible(false);
  st.hud = txt(S, 6, 16, '', { color: '#ffd75e' }).setDepth(101);

  // The scene object is reused between visits, so always wrap the class's own refresh.
  const proto = Object.getPrototypeOf(S);
  S.refresh = () => { proto.refresh.call(S); refresh(S); };

  // The gold arrow points at the door of the house when the step happens indoors.
  // While chiefs walk behind you, the gold arrow also points at the golden stool.
  const g = S.guide, gr = g.refresh.bind(g);
  g.refresh = () => {
    gr();
    const step = currentStep(S);
    if (step && step.door) { pointAtDoor(S, g, step.door); return; }
    const s13 = S.c13;
    if (!s13 || !s13.c || !s13.c.stool) return;
    const f = flags(S);
    if (!CHIEFS.some(k => f['follow_' + k] && !f['seated_' + k])) return;
    const [x, y] = s13.c.stool;
    const waiting = g.targets.filter(t => t.npc && CHIEFS.includes(t.npc.def.follow) && !f['follow_' + t.npc.def.follow]);
    g.targets = waiting.concat([{ x: tx(x), y: ty(y), h: 40, name: 'Golden stool' }]);
  };
}

// In another area the arrow points to the ways out, like any other step.
function pointAtDoor(S, g, [area, what]) {
  if (area === S.state.area) {
    const d = doorTarget(S, what);
    g.targets = d ? [{ x: d.x, y: d.y, h: d.h, name: what.slice(5) }] : [];
    return;
  }
  g.targets = Object.entries(S.area.exits || {}).flatMap(([ch, def]) =>
    (S.exits[ch] || []).map(t => ({ x: t.x, y: t.y, h: 22, name: def.name || 'Way out' })));
}

function setHud(S, str) {
  const st = S.c13;
  st.hud.setText(str || '');
  st.hudBg.setVisible(!!str).setSize(st.hud.width + 9, 13);
}

function visible(S, def) {
  if (def.showIf && !S.ok(def.showIf)) return false;
  if (def.hideIf && S.ok(def.hideIf)) return false;
  return true;
}

function hudText(S) {
  const st = S.c13, f = flags(S);
  if (st.id === 'kongo' && f.msg_carry) return 'Carrying the king\'s message. Keep out of the guards\' sight.';
  if (st.id === 'kumasi' && f.osei_met && !f.council_done) return `Clans at the golden stool: ${Math.min(4, f.clans || 0)}/4`;
  return '';
}

function refresh(S) {
  const st = S.c13;
  if (!st || !st.c) return;
  for (const n of st.people) {
    const on = visible(S, n.def);
    if (!on) { n.x = n.y = -999; n.mark.setVisible(false); }
    else if (n.x === -999) { n.x = n.home.x; n.y = n.home.y; }
    n.img.setVisible(on).setPosition(Math.round(n.x), Math.round(n.y));
    const shadow = n.sh || n.ownSh;
    if (shadow) shadow.setVisible(on).setPosition(Math.round(n.x), Math.round(n.y) - 1);
  }
  setHud(S, hudText(S));
  if (st.msgImg) st.msgImg.setVisible(!!flags(S).msg_carry);
  S.guide.refresh();
}

// ---------------------------------------------------------------- areas

export function enterArea(S, id) {
  const st = S.c13;
  const area = S.area || S.world.areas[id];
  const c = area.c13;
  Object.assign(st, { id, c, people: [], guards: [], trail: [], cones: null, msgImg: null, game: null, caught: 0 });
  if (!c) { setHud(S, ''); return; }
  const f = flags(S);

  // Buildings, ships and props, each with its own shading and cast shadow.
  const world = WORLDS[id], swap = (world && world.swap) || {};
  for (const [key0, x, y, opt] of c.decor || []) {
    if (((world && world.drop) || []).includes(key0 + '@' + x)) continue;
    const key = swap[key0 + '@' + x + ',' + y] || swap[key0 + '@' + x] || swap[key0] || key0;
    const img = S.add.image(tx(x) + ((opt && opt.dx) || 0), y * TILE + 16, key).setOrigin(0.5, 1);
    S.layer.add(img);
    if (key === 'c13_ship' || key === 'c13_canoe') {
      S.tweens.add({ targets: img, y: img.y + 1, angle: key === 'c13_ship' ? 0.6 : -0.5, duration: 1500 + x * 30, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
    }
    if (key === 'c13_stool') {
      const glow = S.add.image(img.x, img.y - 22, 'glow').setAlpha(0.5).setTint(0xffe08a);
      S.topLayer.add(glow);
      S.tweens.add({ targets: glow, alpha: 0.25, duration: 900, yoyo: true, repeat: -1 });
    }
  }

  st.scene = world ? buildWorld(S, world) : null;   // the painted place, see worlds.js

  // People, made exactly like the ones WorldScene makes from the map.
  for (const def of c.people || []) {
    let x = tx(def.at[0]), y = ty(def.at[1]);
    if (def.follow && f['seated_' + def.follow]) { x = tx(def.seat[0]); y = ty(def.seat[1]); }
    const img = S.add.image(x, y, S.textures.exists(def.sprite) ? def.sprite : 'healer').setOrigin(0.5, 1);
    const mark = txt(S, x, y - 34, '!', { ox: 0.5, color: '#ffd75e', title: true });
    const npc = { key: def.id, def, img, mark, x, y, home: { x, y }, wait: rand(500, 2500), goal: null, t: 0, sh: S.shadow(x, y) };
    img.setInteractive({ useHandCursor: true }).on('pointerdown', () => { if (S.near(npc, 34)) S.talk(npc); });
    if (st.c.ghosts && st.c.ghosts.includes(def.id)) {
      // voices from the rift: pale, lit from within, drifting
      img.setTint(0xc9b8ff).setAlpha(0.8);
      const glow = S.add.image(x, y - 14, 'glow').setScale(0.9).setTint(0xc9b8ff).setAlpha(0.5);
      S.layer.add(glow);
      npc.glow = glow;
    }
    S.npcs.push(npc);
    st.people.push(npc);
    S.layer.add(img);
    S.topLayer.add(mark);
    if (def.follow && f['follow_' + def.follow] && !f['seated_' + def.follow]) startFollow(S, npc, true);
  }

  // Kongo: the Portuguese guards on the river bank, and the message you carry.
  if (c.guards) {
    st.cones = S.add.graphics();
    S.shadows.add(st.cones);
    for (const gd of c.guards) {
      const [[x0, y0], [x1, y1]] = gd.path;
      const a = { x: tx(x0), y: ty(y0) }, b = { x: tx(x1), y: ty(y1) };
      const img = S.add.image(a.x, a.y, 'c13_pguard').setOrigin(0.5, 1);
      const sh = S.shadow(a.x, a.y);
      const alert = txt(S, a.x, a.y - 36, '!', { ox: 0.5, color: '#ff5a5a', title: true }).setVisible(false);
      S.layer.add(img); S.topLayer.add(alert);
      st.guards.push({ img, sh, alert, a, b, x: a.x, y: a.y, to: 1, speed: gd.speed || 20, wait: 0, dir: Math.atan2(b.y - a.y, b.x - a.x), t: 0, look: 0 });
    }
    st.msgImg = S.add.image(S.px, S.py - 32, 'c13_message').setVisible(!!f.msg_carry);
    S.topLayer.add(st.msgImg);
  }
}

// ---------------------------------------------------------------- acts

export function act(S, str) {
  const [what, arg] = str.split(':');
  if (what === 'game') S.time.delayedCall(120, () => minigame(S, arg));
}

// ---------------------------------------------------------------- the frame

export function update(S, time, dt) {
  const st = S.c13;
  if (!st || !st.c) return;
  if (st.game && S.overlay !== st.game.root) { st.game.offs.forEach(off => off()); st.game = null; }   // closed some other way
  if (st.game) { st.game.tick(dt); return; }
  if (st.doors !== S.doors) { st.doors = S.doors; S.refresh(); }   // the doors are placed a moment after the area is
  const f = flags(S);
  if (st.scene) tickWorld(S, st.scene, time);

  // ghosts drift up and down
  for (const n of st.people) if (n.glow) {
    const bob = Math.sin(time / 500 + n.home.x) * 1.5;
    n.img.setY(Math.round(n.y + bob)); n.glow.setPosition(n.x, n.y - 14 + bob).setVisible(n.img.visible).setAlpha(0.35 + 0.15 * Math.sin(time / 300));
  }

  if (st.msgImg && f.msg_carry) st.msgImg.setPosition(S.snap(S.px), S.snap(S.py - 32 + Math.sin(time / 200)));
  if (st.guards.length) guards(S, time, dt);

  // the trail the chiefs follow
  const last = st.trail[0];
  if (!last || Math.hypot(last.x - S.px, last.y - S.py) > 2) { st.trail.unshift({ x: S.px, y: S.py }); if (st.trail.length > 80) st.trail.pop(); }
  if (st.c.stool) followers(S, dt);
}

// ---------------------------------------------------------------- Kongo: the guards

const VIEW = 58, HALF_ANGLE = 0.62;

function seesPlayer(S, g) {
  const dx = S.px - g.x, dy = (S.py - 6) - (g.y - 6), d = Math.hypot(dx, dy);
  if (d < 14) return true;
  if (d > VIEW) return false;
  let da = Math.atan2(dy, dx) - g.dir;
  while (da > Math.PI) da -= Math.PI * 2;
  while (da < -Math.PI) da += Math.PI * 2;
  if (Math.abs(da) > HALF_ANGLE) return false;
  for (let i = 1; i < 10; i++) {   // a bush, a hut or a stack of crates blocks the view
    const t = i / 10;
    if (S.blockedAt(g.x + dx * t, g.y - 6 + dy * t)) return false;
  }
  return true;
}

function guards(S, time, dt) {
  const st = S.c13, f = flags(S), busy = S.busy();
  const cones = st.cones;
  cones.clear();
  for (const g of st.guards) {
    if (!busy) {
      if (g.wait > 0) {
        g.wait -= dt;
        g.look += dt;
        g.dir = g.baseDir + Math.sin(g.look / 400) * 0.6;   // glance about at the end of the beat
      } else {
        const to = g.to ? g.b : g.a;
        const dx = to.x - g.x, dy = to.y - g.y, d = Math.hypot(dx, dy), sp = g.speed * dt / 1000;
        if (d <= sp) { g.x = to.x; g.y = to.y; g.to = 1 - g.to; g.wait = 1400; g.look = 0; g.baseDir = Math.atan2(dy, dx); }
        else { g.x += dx / d * sp; g.y += dy / d * sp; g.dir = Math.atan2(dy, dx); g.t += dt; }
      }
    }
    const walking = g.wait <= 0;
    const up = Math.sin(g.dir) < -0.5;
    const fr = walking && Math.floor(g.t / 180) % 2 === 1;
    g.img.setTexture(S.frame('c13_pguard', fr, up)).setFlipX(Math.cos(g.dir) < -0.1).setPosition(Math.round(g.x), Math.round(g.y));
    g.sh.setPosition(Math.round(g.x), Math.round(g.y) - 1);
    g.alert.setPosition(Math.round(g.x), Math.round(g.y) - 36);

    // the field of view, drawn on the ground
    const carrying = !!f.msg_carry;
    cones.fillStyle(carrying ? 0xffd75e : 0xffffff, carrying ? 0.2 : 0.07);
    const pts = [{ x: g.x, y: g.y - 4 }];
    for (let i = 0; i <= 8; i++) {
      const a = g.dir - HALF_ANGLE + (HALF_ANGLE * 2) * i / 8;
      let r = VIEW;
      for (let k = 4; k <= VIEW; k += 4) if (S.blockedAt(g.x + Math.cos(a) * k, g.y - 6 + Math.sin(a) * k)) { r = k; break; }
      pts.push({ x: g.x + Math.cos(a) * r, y: g.y - 4 + Math.sin(a) * r });
    }
    cones.fillPoints(pts, true);

    if (carrying && !busy && seesPlayer(S, g)) { caught(S, g); return; }
  }
}

function caught(S, g) {
  const st = S.c13;
  g.alert.setVisible(true);
  sfx.play('alert');
  st.caught++;
  S.time.delayedCall(900, () => g.alert.setVisible(false));
  S.dialog.say([
    { name: 'Portuguese guard', text: 'You there! Where are you going with that? Back to the king\'s house. Nothing leaves Kongo except on our ships.' },
    { name: 'Hint', text: st.caught > 1 ? 'Wait behind a bush until a guard turns away, then move. They pause and look around at the end of each walk.' : 'Bushes, huts and crates block a guard\'s view. Watch the light on the ground in front of each guard.' },
  ], () => {
    const [x, y] = st.c.safe;
    S.px = tx(x); S.py = ty(y);
    S.player.setPosition(S.px, S.py); S.playerSh.setPosition(S.px, S.py - 1);
    S.moveCamera();
  });
}

// ---------------------------------------------------------------- Kumasi: the chiefs follow you to the stool

function startFollow(S, npc, quiet) {
  if (npc.following) return;
  npc.following = true;
  npc.ownSh = npc.sh; npc.sh = null;   // WorldScene then leaves this person's picture to us
  if (!quiet) floatText(S, S.sx(npc.x), S.sy(npc.y - 36), 'Following you', '#ffd75e');
  if (quiet) {   // coming back into Kumasi: they walk in with you
    npc.x = S.px + rand(-10, 10); npc.y = S.py + rand(4, 10);
  }
}

function followers(S, dt) {
  const st = S.c13, f = flags(S);
  const list = st.people.filter(n => n.def.follow);
  let i = 0;
  for (const n of list) {
    const key = n.def.follow;
    if (f['follow_' + key] && !n.following && !f['seated_' + key]) startFollow(S, n);
    if (!n.following) continue;
    i++;
    const spot = st.trail[Math.min(st.trail.length - 1, i * 9)] || { x: S.px, y: S.py };
    const dx = spot.x - n.x, dy = spot.y - n.y, d = Math.hypot(dx, dy);
    const moving = d > 3;
    if (moving) { const sp = Math.min(d, 70 * dt / 1000 * Math.min(4, Math.max(1, d / 24))); n.x += dx / d * sp; n.y += dy / d * sp; }
    n.t = moving ? n.t + dt : 0;
    const fr = moving && Math.floor(n.t / 160) % 2 === 1;
    n.img.setTexture(S.frame(n.def.sprite, fr, dy < -1 && Math.abs(dy) > Math.abs(dx))).setFlipX(dx < -0.5).setPosition(Math.round(n.x), Math.round(n.y));
    n.ownSh.setPosition(Math.round(n.x), Math.round(n.y) - 1);
    n.mark.setPosition(n.x, n.y - 34);

    // at the stool: sit in the council
    const [sx, sy] = st.c.stool;
    if (Math.hypot(tx(sx) - S.px, ty(sy) - S.py) < 26 && !S.busy()) seat(S, n);
  }
}

function seat(S, n) {
  const key = n.def.follow;
  n.following = false;
  n.sh = n.ownSh; n.ownSh = null;
  n.x = n.home.x = tx(n.def.seat[0]); n.y = n.home.y = ty(n.def.seat[1]);
  n.img.setPosition(n.x, n.y).setFlipX(false);
  n.sh.setPosition(n.x, n.y - 1);
  burst(S, S.sx(n.x), S.sy(n.y - 12), 0xffd75e, 12, 24);
  sfx.play('ok');
  S.apply({ set: ['seated_' + key], add: { clans: 1 } });
  const f = flags(S);
  floatText(S, S.sx(n.x), S.sy(n.y - 36), `${n.def.name} sits at the stool (${f.clans}/4)`, '#ffd75e');
  if (f.clans >= 4) S.time.delayedCall(700, () => S.dialog.say([{ name: 'Osei Tutu', text: 'All four clans sit together at the golden stool. Come and speak with me.' }]));
}

// ---------------------------------------------------------------- mini-games

const OWNER = { cast: 'caster', kente: 'weaver', map: 'baquaqua', defend: 'zumbi' };
const TITLE = { cast: 'Cast the bronze plaques', kente: 'Weave kente for the asantehene', map: 'The Atlantic trade', defend: 'Defend the five villages' };

function minigame(S, kind) {
  const st = S.c13;
  const root = S.panel(TITLE[kind]);
  skipButton(S, root, () => g.finish(true));
  const g = { kind, root, over: false, offs: [], tick: () => {} };
  st.game = g;
  g.key = (ev, fn) => { S.input.keyboard.on(ev, fn); g.offs.push(() => S.input.keyboard.off(ev, fn)); };
  g.ptr = (ev, fn) => { S.input.on(ev, fn); g.offs.push(() => S.input.off(ev, fn)); };
  g.say = (x, y, str, col) => floatText(S, x, y, str, col).setDepth(450);
  g.finish = won => {
    if (g.over) return;
    g.over = true;
    g.offs.forEach(off => off());
    S.time.delayedCall(g.quick ? 120 : (1500), () => {
      st.game = null;
      S.closeOverlay();
      if (won) {
        S.apply({ set: [kind + '_played'] });
        S.time.delayedCall(260, () => {
          const npc = S.npcs.find(n => n.def.id === OWNER[kind] && S.near(n, 70));
          if (npc && !S.busy()) S.talk(npc);
        });
      } else {
        S.dialog.say([{ name: 'Not this time', text: 'Talk to them again to have another go.' }]);
      }
    });
  };
  // The learning version of this game (src/minigames/learn/ch13.js) replaces the old one.
  if (LEARN[kind]) { g.press = g.tick = g.key = () => {}; playLearn(S, root, LEARN[kind], won => { g.quick = true; g.finish(won); }); return; }
  root.add(button(S, W - 116, H - 44, 68, 16, 'Stop', () => { if (!g.over) g.finish(false); }));
  g.msg = txt(S, 200, H - 44, '', { ox: 0.5, color: '#f3ecdc', wrap: 290, align: 'center' });   // left of the Stop button
  root.add(g.msg);
  ({ cast: castGame, kente: kenteGame, map: mapGame, defend: defendGame })[kind](S, g);
}

// ---- Benin: pour the bronze.
//
// Hold SPACE (or the mouse button) to pour molten bronze into the mould. Let go
// when it reaches the gold line. Too little and the plaque comes out broken,
// too much and the bronze spills. Three plaques, a little harder each time.
const PLAQUES = [
  { key: 'c13_plaque_ruler', name: 'the ruler of Benin', tol: 9, speed: 34 },
  { key: 'c13_plaque_soldier', name: 'a Portuguese soldier', tol: 7, speed: 42 },
  { key: 'c13_plaque_trader', name: 'a Portuguese trader', tol: 5, speed: 50 },
];

function castGame(S, g) {
  const { root } = g;
  const MX = 196, MY = 80, MW = 88, MH = 90;
  const gr = S.add.graphics(); root.add(gr);
  const label = txt(S, W / 2, 178, '', { ox: 0.5, color: '#ffd75e' }); root.add(label);
  const score = txt(S, W / 2, 196, '', { ox: 0.5, color: '#f3ecdc' }); root.add(score);
  const shown = S.add.image(370, 120, 'c13_plaque_ruler').setScale(1.4).setVisible(false); root.add(shown);
  const done = [];
  const slots = PLAQUES.map((p, i) => { const im = S.add.image(84, 74 + i * 52, p.key).setScale(0.9).setAlpha(0.2); root.add(im); return im; });
  let idx = 0, level = 0, target = 0, pouring = false, wait = false, misses = 0;
  const deal = () => {
    level = 0; pouring = false; wait = false;
    target = rand(40, 80);
    label.setText(`Plaque ${idx + 1}: ${PLAQUES[idx].name}`);
    score.setText(`Plaques cast ${done.length}/3    Spoiled ${misses}/2`);
    g.msg.setText('Hold SPACE or the mouse to pour. Let go at the gold line.');
  };
  const draw = time => {
    gr.clear();
    gr.fillStyle(0x3a2a22, 1).fillRect(MX - 6, MY - 6, MW + 12, MH + 12);   // the clay mould
    gr.fillStyle(0x1a1014, 1).fillRect(MX, MY, MW, MH);
    const ty_ = MY + MH - target;
    gr.fillStyle(0xffd75e, 0.18).fillRect(MX, ty_ - PLAQUES[idx].tol, MW, PLAQUES[idx].tol * 2);
    gr.lineStyle(2, 0xffd75e, 1).lineBetween(MX - 8, ty_, MX + MW + 8, ty_);
    const top = MY + MH - level;
    gr.fillStyle(0xff8a2a, 1).fillRect(MX, top, MW, level);
    gr.fillStyle(0xffe08a, 1).fillRect(MX, top, MW, Math.min(2, level));
    if (pouring) {   // the stream from the crucible
      gr.fillStyle(0xff8a2a, 1).fillRect(MX + MW / 2 - 2, MY - 22, 4, top - MY + 22);
      gr.fillStyle(0xffe08a, 1).fillRect(MX + MW / 2 - 1, MY - 22, 1, top - MY + 22 - (time % 6));
    }
    gr.fillStyle(0x6a4a3a, 1).fillRect(MX + MW / 2 - 12, MY - 34, 24, 12);   // the crucible
  };
  const judge = () => {
    if (wait || !pouring) return;
    pouring = false; wait = true;
    const off = Math.abs(level - target), p = PLAQUES[idx];
    if (off <= p.tol) {
      sfx.play('ok');
      g.say(W / 2, 96, 'A fine plaque!', '#7ad65a');
      done.push(p); slots[idx].setAlpha(1);
      shown.setTexture(p.key).setVisible(true);
      idx++;
      score.setText(`Plaques cast ${done.length}/3    Spoiled ${misses}/2`);
      if (idx >= PLAQUES.length) { g.msg.setText('Bronze plaques, with Portuguese soldiers and traders among them.'); sfx.play('phase'); g.finish(true); return; }
      S.time.delayedCall(900, deal);
    } else {
      misses++;
      sfx.play('bad');
      g.say(W / 2, 96, level < target ? 'Too little bronze!' : 'Too much bronze!', '#ff8a8a');
      score.setText(`Plaques cast ${done.length}/3    Spoiled ${misses}/2`);
      if (misses > 2) { g.msg.setText('The master caster sighs. Try again later.'); g.finish(false); return; }
      S.time.delayedCall(900, deal);
    }
  };
  const start = () => { if (!wait && !g.over && level === 0) { pouring = true; sfx.play('select'); } };
  g.key('keydown-SPACE', start); g.key('keyup-SPACE', judge);
  g.ptr('pointerdown', p => { if (p.y > 50 && p.y < H - 50 && p.x < W - 120) start(); });
  g.ptr('pointerup', judge);
  g.tick = dt => {
    if (idx >= PLAQUES.length) return;   // all three cast
    if (pouring) {
      level += PLAQUES[idx].speed * dt / 1000;
      if (level >= MH) { level = MH; judge(); }
    }
    draw(S.time.now);
  };
  g.peek = () => ({ level, target, tol: PLAQUES[idx] && PLAQUES[idx].tol, pouring, done: done.length, misses });   // for the test robot
  g.press = start; g.release = judge;
  deal();
}

// ---- Kumasi: weave kente.
//
// The weaver asks for strips by what they mean. Pick the color that means it.
// Blue is peacefulness, silver is purity, red is sacrifice. The last choice is
// a pattern only the king may wear.
const COLORS = [
  { id: 'blue', name: 'Blue', hex: 0x3f5aa8, means: 'peacefulness' },
  { id: 'silver', name: 'Silver', hex: 0xc8d0dc, means: 'purity' },
  { id: 'red', name: 'Red', hex: 0xd6432e, means: 'sacrifice' },
];

function kenteGame(S, g) {
  const { root } = g;
  const want = shuffle([0, 0, 1, 1, 2, 2, 0, 1, 2]).slice(0, 7);
  const strip = S.add.graphics(); root.add(strip);
  const ask = txt(S, W / 2, 60, '', { ox: 0.5, color: '#ffd75e', wrap: 360, align: 'center' }); root.add(ask);
  const score = txt(S, W / 2, 186, '', { ox: 0.5, color: '#f3ecdc' }); root.add(score);
  let i = 0, wrong = 0, phase = 'colors';
  const woven = [];
  const drawStrip = () => {
    strip.clear();
    strip.fillStyle(0x4e3020, 1).fillRect(146, 84, 188, 6).fillRect(146, 154, 188, 4);
    woven.forEach((c, k) => {
      const x = 150 + k * 26;
      strip.fillStyle(0xf0c040, 1).fillRect(x, 92, 24, 60);
      strip.fillStyle(c.hex, 1).fillRect(x + 3, 92, 18, 60);
      for (let j = 96; j < 150; j += 8) strip.fillStyle(0x1e1a24, 1).fillRect(x + 3, j, 18, 1);
      if (c.king) for (let j = 98; j < 150; j += 10) strip.fillStyle(0xf0c040, 1).fillRect(x + 6, j, 12, 4);
    });
  };
  const show = () => score.setText(`Strips woven ${Math.min(i, want.length)}/${want.length}    Mistakes ${wrong}/2`);
  const next = () => {
    if (i >= want.length) {
      phase = 'king';
      ask.setText('Last strip. This cloth is for the asantehene. Which pattern?');
      b1.label.setText('Only for the king'); b2.label.setText('Anyone may wear'); b3.setVisible(false);
      g.msg.setText('1 or 2, or tap a button');
      return;
    }
    ask.setText(`Weave a strip for ${COLORS[want[i]].means}.`);
    g.msg.setText('1 Blue   2 Silver   3 Red, or tap a color');
    show();
  };
  const pick = k => {
    if (g.over) return;
    if (phase === 'king') {
      if (k === 0) { woven.push({ hex: 0x2f8a4a, king: true }); drawStrip(); sfx.play('phase'); g.msg.setText('Kente fit for the asantehene.'); g.finish(true); }
      else { wrong++; sfx.play('bad'); g.say(W / 2, 80, 'This is cloth for the king.', '#ff8a8a'); show(); if (wrong > 2) g.finish(false); }
      return;
    }
    if (k === want[i]) {
      woven.push(COLORS[k]); i++; drawStrip(); sfx.play('ok');
      g.say(150 + (woven.length - 1) * 26 + 12, 84, COLORS[k].name, '#7ad65a');
      next();
    } else {
      wrong++; sfx.play('bad');
      g.say(W / 2, 80, `${COLORS[k].name} means ${COLORS[k].means}.`, '#ff8a8a');
      show();
      if (wrong > 2) { g.msg.setText('The weaver unpicks the strip. Try again later.'); g.finish(false); }
    }
  };
  const b1 = button(S, 120, 166, 72, 16, 'Blue', () => pick(0), { fill: 0x2a3a78 });
  const b2 = button(S, 204, 166, 72, 16, 'Silver', () => pick(1), { fill: 0x5a6070 });
  const b3 = button(S, 288, 166, 72, 16, 'Red', () => pick(2), { fill: 0x8a2a20 });
  root.add([b1, b2, b3]);
  g.key('keydown-ONE', () => pick(0)); g.key('keydown-TWO', () => pick(1)); g.key('keydown-THREE', () => { if (phase === 'colors') pick(2); });
  g.peek = () => ({ want: want[i], phase, i, wrong });   // for the test robot
  g.pick = pick;
  drawStrip();
  next();
}

// ---- El Mina: mark the Atlantic trade on the map.
//
// One cargo at a time. Send it along the right leg of the voyage.
const LEGS = [
  { name: 'Europe to Africa', from: 'eu', to: 'af' },
  { name: 'Africa to the Americas', from: 'af', to: 'am' },
  { name: 'The Americas to Europe', from: 'am', to: 'eu' },
];
const CARGO = [
  { text: 'Firearms from Europe', leg: 0 },
  { text: 'Iron bars to pay African traders', leg: 0 },
  { text: 'Cloth for the African market', leg: 0 },
  { text: 'Enslaved Africans, chained below deck. This is the Middle Passage.', leg: 1 },
  { text: 'Sugar from the plantations', leg: 2 },
  { text: 'Tobacco from the plantations', leg: 2 },
];
const NODE = { eu: { x: 300, y: 70, name: 'Europe' }, af: { x: 318, y: 150, name: 'Africa' }, am: { x: 140, y: 120, name: 'The Americas' } };

function mapGame(S, g) {
  const { root } = g;
  const gr = S.add.graphics(); root.add(gr);
  gr.fillStyle(0x1c4a78, 1).fillRect(80, 50, 320, 126);
  gr.lineStyle(1, 0xe8b84a, 1).strokeRect(80, 50, 320, 126);
  gr.fillStyle(0xc9b07a, 1);
  gr.fillPoints([{ x: 90, y: 56 }, { x: 160, y: 60 }, { x: 170, y: 90 }, { x: 150, y: 110 }, { x: 175, y: 140 }, { x: 160, y: 172 }, { x: 140, y: 172 }, { x: 128, y: 130 }, { x: 96, y: 100 }], true);   // the Americas
  gr.fillPoints([{ x: 280, y: 52 }, { x: 340, y: 52 }, { x: 336, y: 86 }, { x: 290, y: 88 }], true);   // Europe
  gr.fillPoints([{ x: 288, y: 100 }, { x: 350, y: 98 }, { x: 372, y: 124 }, { x: 356, y: 172 }, { x: 330, y: 176 }, { x: 312, y: 150 }, { x: 290, y: 130 }], true);   // Africa
  for (const n of Object.values(NODE)) root.add(txt(S, n.x, n.y - 2, n.name, { ox: 0.5, oy: 0.5, color: '#2a1c18' }));
  const paths = S.add.graphics(); root.add(paths);
  const card = txt(S, W / 2, 182, '', { ox: 0.5, color: '#ffd75e', wrap: 380, align: 'center' }); root.add(card);
  const score = txt(S, 90, 54, '', { color: '#f3ecdc' }); root.add(score);
  const marked = new Set();
  const deck = shuffle(CARGO.slice());
  let k = 0, wrong = 0;
  const drawLegs = () => {
    paths.clear();
    LEGS.forEach((l, i) => {
      const a = NODE[l.from], b = NODE[l.to], on = marked.has(i);
      paths.lineStyle(on ? 3 : 1, on ? (i === 1 ? 0xd6432e : 0xffd75e) : 0xffffff, on ? 1 : 0.35);
      const mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2 + (i === 1 ? 26 : i === 2 ? -26 : 0);
      const curve = new Phaser.Curves.QuadraticBezier(new Phaser.Math.Vector2(a.x, a.y + 8), new Phaser.Math.Vector2(mx, my), new Phaser.Math.Vector2(b.x, b.y + 8));
      curve.draw(paths, 24);
      const end = curve.getPoint(1), before = curve.getPoint(0.9), ang = Math.atan2(end.y - before.y, end.x - before.x);
      paths.fillStyle(on ? 0xffd75e : 0xffffff, on ? 1 : 0.35).fillTriangle(end.x, end.y, end.x - Math.cos(ang - 0.5) * 7, end.y - Math.sin(ang - 0.5) * 7, end.x - Math.cos(ang + 0.5) * 7, end.y - Math.sin(ang + 0.5) * 7);
    });
  };
  const show = () => score.setText(`Cargo ${k}/${deck.length}  Mistakes ${wrong}/2`);
  const next = () => {
    if (k >= deck.length) {
      card.setText('About twelve million Africans were shipped across the Atlantic between 1450 and 1850.');
      sfx.play('phase');
      g.finish(true);
      return;
    }
    card.setText(deck[k].text);
    show();
  };
  const pick = i => {
    if (g.over || k >= deck.length) return;
    if (i === deck[k].leg) {
      marked.add(i); drawLegs(); sfx.play('ok'); k++; next();
    } else {
      wrong++; sfx.play('bad'); g.say(W / 2, 166, `Not ${LEGS[i].name.toLowerCase()}`, '#ff8a8a'); show();
      if (wrong > 2) { g.msg.setText('Baquaqua shakes his head. Try again later.'); g.finish(false); }
    }
  };
  LEGS.forEach((l, i) => root.add(button(S, 48 + i * 104, H - 46, 100, 16, `${i + 1}  ${l.name}`, () => pick(i))));
  g.key('keydown-ONE', () => pick(0)); g.key('keydown-TWO', () => pick(1)); g.key('keydown-THREE', () => pick(2));
  g.peek = () => ({ leg: deck[k] && deck[k].leg, k, wrong });   // for the test robot
  g.pick = pick;
  g.msg.setVisible(false);   // the three buttons say it all
  drawLegs();
  next();
}

// ---- Palmares: defend the five villages.
//
// Soldiers march down five roads toward the five villages. Move the defenders
// (LEFT/RIGHT or tap a road) and they drive back any soldier on that road.
// Hold out until the expedition gives up. Three villages hit and it is over.
function defendGame(S, g) {
  const { root } = g;
  const ROADS = 5, X0 = 96, DX = 72, TOPY = 70, VILY = 160, LAST = 36000;
  const gr = S.add.graphics(); root.add(gr);
  for (let r = 0; r < ROADS; r++) {
    const x = X0 + r * DX;
    gr.fillStyle(0x6a4a2a, 1).fillRect(x - 6, TOPY, 12, VILY - TOPY);
    gr.fillStyle(0x8a6a3a, 1).fillRect(x - 6, TOPY, 2, VILY - TOPY);
    root.add(S.add.image(x, VILY + 16, 'c13_hut').setScale(0.42));
    root.add(txt(S, x, VILY + 32, `Village ${r + 1}`, { ox: 0.5, size: 12, color: '#f3ecdc' }));
    const hit = S.add.rectangle(x, (TOPY + VILY) / 2, DX - 4, VILY - TOPY).setInteractive({ useHandCursor: true });
    hit.on('pointerdown', () => { sel = r; place(); });
    root.add(hit);
  }
  const defender = S.add.image(0, VILY - 4, 'c13_defender').setOrigin(0.5, 1); root.add(defender);
  const defender2 = S.add.image(0, VILY - 2, 'c13_defender').setOrigin(0.5, 1).setFlipX(true); root.add(defender2);
  const bar = S.add.graphics(); root.add(bar);
  const score = txt(S, W / 2, 44, '', { ox: 0.5, color: '#f3ecdc' }); root.add(score);
  let sel = 2, t = 0, spawn = 900, hits = 0, pushed = 0;
  const soldiers = [];
  const place = () => { defender.setX(X0 + sel * DX - 6); defender2.setX(X0 + sel * DX + 6); };
  const show = () => score.setText(`Soldiers driven back ${pushed}    Villages hit ${hits}/3`);
  g.tick = dt => {
    if (g.over) return;
    t += dt; spawn -= dt;
    if (spawn <= 0 && t < LAST - 3000) {
      const road = randInt(0, ROADS - 1);
      const img = S.add.image(X0 + road * DX, TOPY + 26, 'c13_soldier').setOrigin(0.5, 1).setScale(0.9);
      root.add(img);
      soldiers.push({ img, road, y: TOPY + 26, speed: 14 + t / 2400 });
      spawn = Math.max(800, 1900 - t / 28);
    }
    for (let i = soldiers.length - 1; i >= 0; i--) {
      const s = soldiers[i];
      if (s.road === sel && s.y > VILY - 34) {   // the defenders meet them
        s.img.destroy(); soldiers.splice(i, 1); pushed++; sfx.play('ok');
        g.say(X0 + s.road * DX, s.y - 30, 'Driven back!', '#7ad65a'); show();
        continue;
      }
      s.y += s.speed * dt / 1000;
      s.img.setY(Math.round(s.y)).setTexture(S.frame('c13_soldier', Math.floor(t / 200 + i) % 2 === 1, false));
      if (s.y >= VILY) {
        s.img.destroy(); soldiers.splice(i, 1); hits++; sfx.play('bad');
        S.cameras.main.shake(200, 0.004);
        g.say(X0 + s.road * DX, VILY - 30, 'A village is hit!', '#ff8a8a'); show();
        if (hits >= 3) { g.msg.setText('The soldiers break through. Talk to Zumbi to try again.'); g.finish(false); return; }
      }
    }
    bar.clear().fillStyle(0x2a2238, 1).fillRect(120, 62, 240, 4).fillStyle(0x7ad65a, 1).fillRect(120, 62, 240 * Math.min(1, t / LAST), 4);
    if (t >= LAST && !soldiers.length) { g.msg.setText('The expedition gives up and marches away. Palmares stands.'); sfx.play('phase'); g.finish(true); }
  };
  g.key('keydown-LEFT', () => { sel = Math.max(0, sel - 1); place(); });
  g.key('keydown-RIGHT', () => { sel = Math.min(ROADS - 1, sel + 1); place(); });
  g.msg.setText('LEFT and RIGHT, or tap a road, to move defenders.');
  g.peek = () => ({ sel, soldiers: soldiers.map(s => ({ road: s.road, y: s.y })), hits, t });   // for the test robot
  g.move = r => { sel = r; place(); };
  place(); show();
}

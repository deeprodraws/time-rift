// Chapter 25: Globalization and Industrial Growth. The chapter's own gameplay.
//
// The world data (data/chapters/ch25-globalization.json, made by
// tools/build_ch25_world.py) puts a "c25" block on each area. This module adds
// what makes each place play differently:
//   (ground, height, light and moving things in world.js, three new games in games.js)
//   kerala   around 2000: hear the town, link the signals, carry TV sets
//   halls    1944 to 1995: hear the money bodies, sort the files, carry copies
//   port     the global factory: meet the links, route the containers
//   seattle  1999: see the burger spread, order the story, meet the marchers
//   rising   China, India, Brazil: hear the cost, sort exports, carry cement
//   sky      one planet: hear who works worldwide, shut the right valves
// Three co-op jobs use src/core/coop.js. Each has two pads that must be held
// at the same time. With a friend, stand on both. Alone, the first pad stays
// down for a while, long enough to run to the other one.
import { doorTarget } from '../../core/indoor.js';
import { skipButton } from '../../core/testmode.js';
import { paintArt } from './art.js';
import { TILE } from '../../core/tiles.js';
import { txt, burst, floatText } from '../../core/ui.js';
import { sfx } from '../../core/sfx.js';
import { W, H } from '../../config.js';
import { createMission } from '../../core/coop.js';
import { playLearn } from '../../minigames/learn.js';
import { LEARN } from '../../minigames/learn/ch25.js';
import { playGame, GAMES } from './games.js';
import { build } from './world.js';

const ITEM_NAMES = { tv: 'a TV set', decl: 'a copy of the declaration', cement: 'a load of cement' };
const MANY = { tv: 'TV sets', decl: 'copies of the declaration', cement: 'loads of cement' };
const STATION_FOR = { tv: 'shop', decl: 'press', cement: 'site' };
const JOBS = {
  tv: { count: 'c25_tv_n', done: 'c25_tv_done', need: 3, color: 0x3ad0c0, label: 'TV sets at the shop',
        finish: ['Gulf Worker', 'Three sets in the shop window. Come and see me.'] },
  decl: { count: 'c25_decl_n', done: 'c25_decl_done', need: 3, color: 0xf4ead0, label: 'Copies at the press',
          finish: ['UN Delegate', 'The press has the declaration. Come back to the hall.'] },
  cement: { count: 'c25_cement_n', done: 'c25_cement_done', need: 3, color: 0xc8c0b0, label: 'Cement at the site',
            finish: ['Chinese Foreman', 'Three loads on site. Come and talk.'] },
};
const loadsLeft = (S, job) => Math.max(1, job.need - (S.state.flags[job.count] || 0));
function loadName(S, item) {
  const n = JOBS[item] ? loadsLeft(S, JOBS[item]) : 1;
  return n > 1 ? `${n} ${MANY[item]}` : ITEM_NAMES[item] || item;
}

// The co-op jobs. Two roles each, one pad per role (pads come from the map).
// Each step is one moment when both pads are down together.
export const MISSIONS = {
  dish: {
    area: 'kerala', roles: ['crank', 'tuner'], flag: 'c25_coop_dish',
    steps: ['Channel clear: Japanese music', 'Channel clear: Filipino music', 'Channel clear: Arab music'],
    done: ['Dish Installer', 'Three channels from three lands, all in one Kerala living room.'],
  },
  crane: {
    area: 'port', roles: ['cab', 'hook'], flag: 'c25_coop_crane',
    steps: ['Load lifted: parts from Japan', 'Load lifted: parts from Korea', 'Load lifted: parts from Mexico'],
    done: ['Crane Loader', 'One American car, built from parts made in many countries.'],
  },
  banner: {
    area: 'seattle', roles: ['left', 'right'], flag: 'c25_coop_banner',
    steps: ['The banner is up!'],
    done: ['March Marshal', 'Unions and environmentalists, side by side. Teamsters and Turtles Together at Last!'],
  },
};
export const LATCH_SOLO = 20000;   // ms a pad stays down when you are alone
export const LATCH_TEAM = 2500;    // ms a pad stays down after a teammate steps off

const tx = x => x * TILE + 8;
const ty = y => y * TILE + 14;
const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const flags = S => S.state.flags;

export function boot(scene) { paintArt(scene); }

// ---------------------------------------------------------------- set up

export function create(S) {
  paintArt(S);   // already painted at boot; this is a cheap safety net
  const st = S.c25 = { people: [], decor: [], stations: [], plates: [], longs: [], screen: [] };
  st.hudBg = S.add.rectangle(2, 17, 10, 13, 0x000000, 0.55).setOrigin(0).setDepth(100).setVisible(false);
  st.hud = txt(S, 6, 16, '', { color: '#ffd75e' }).setDepth(101);
  st.coopBg = S.add.rectangle(2, 31, 10, 13, 0x0a2a2a, 0.7).setOrigin(0).setDepth(100).setVisible(false);
  st.coopHud = txt(S, 6, 30, '', { color: '#8af0e0' }).setDepth(101);
  st.goalArrow = S.add.image(0, 0, 'c25_goal').setDepth(102).setVisible(false);
  // the co-op missions live for the whole visit, whatever area you are in
  st.missions = {};
  for (const [id, def] of Object.entries(MISSIONS)) {
    const m = createMission(S, 'c25_' + id, def.roles);
    const job = { id, def, m, latch: {}, stepAt: 0 };
    m.on('step', v => onStep(S, job, v));
    st.missions[id] = job;
  }
  const orig = S.refresh.bind(S);
  S.refresh = () => { orig(); refresh(S); };
}

function setHud(S, str) {
  const st = S.c25;
  st.hud.setText(str || '');
  st.hudBg.setVisible(!!str).setSize(st.hud.width + 9, 13);
}
function setCoopHud(S, str) {
  const st = S.c25;
  st.coopHud.setText(str || '');
  st.coopBg.setVisible(!!str).setSize(st.coopHud.width + 9, 13);
}

function visible(S, def) {
  if (def.showIf && !S.ok(def.showIf)) return false;
  if (def.hideIf && S.ok(def.hideIf)) return false;
  return true;
}

// [shown after, hidden after, counter, label]
const HUD = [
  ['c25_ker_met', 'relay_played', 'c25_voices', 'Voices heard'],
  ['c25_tv_job', 'c25_tv_done', 'c25_tv_n', 'TV sets delivered'],
  ['c25_hall_met', 'halls_played', 'c25_inst', 'Money bodies heard'],
  ['c25_decl_job', 'c25_decl_done', 'c25_decl_n', 'Copies delivered'],
  ['c25_port_met', 'chain_played', 'c25_link', 'Workers met'],
  ['c25_sea_met', 'order_played', 'c25_mix', 'Burger stories heard'],
  ['order_played', 'c25_sea_done', 'c25_march', 'Marchers met'],
  ['c25_rise_met', 'lanes_played', 'c25_rise', 'Factory voices heard'],
  ['c25_cement_job', 'c25_cement_done', 'c25_cement_n', 'Cement delivered'],
  ['c25_sky_met', 'valves_played', 'c25_health', 'Voices heard'],
];

function hudText(S) {
  const f = flags(S);
  if (f.carrying) return 'Carrying ' + loadName(S, f.carryItem);
  for (const h of HUD) {
    if (f[h[0]] && !f[h[1]]) return `${h[3]}: ${Math.min(3, f[h[2]] || 0)}/3`;
  }
  return '';
}

function refresh(S) {
  const st = S.c25;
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
  for (const p of st.plates) drawPlate(S, p);
  pickGoal(S);
}

// ---------------------------------------------------------------- areas

export function enterArea(S, id) {
  const st = S.c25;
  const area = S.area || S.world.areas[id];
  const c = area.c25;
  (st.screen || []).forEach(o => o.destroy());
  Object.assign(st, { id, c, people: [], decor: [], stations: [], plates: [], longs: [], carryImg: null, game: null, screen: [], props: {} });
  // pads you held in the last area pop up when you leave it
  for (const job of Object.values(st.missions)) {
    for (const r of Object.keys(job.latch)) {
      if (job.m.get('h:' + r) === stepOf(job)) job.m.setState('h:' + r, -1);
      if (!job.m.isSolo()) job.m.releaseRole(r);
    }
    job.latch = {};
  }
  if (!c) { setHud(S, ''); setCoopHud(S, ''); return; }
  st.screen = build(S, id, c);
  const f = flags(S);

  // A load does not travel between times and places.
  if (f.carrying && f.carryArea !== id) dropLoad(S);

  // Buildings and props. Flat things lie on the ground.
  for (const [key, x, y, opt] of c.decor || []) {
    const img = S.add.image(tx(x) + ((opt && opt.dx) || 0), y * TILE + 16, key).setOrigin(0.5, 1);
    if (opt && opt.flat) img.zy = -5e7;   // everyone walks over it
    S.layer.add(img);
    st.decor.push({ img, key, x, y, opt });
  }

  // People, made exactly like the ones WorldScene makes from the map.
  for (const def of c.people || []) {
    const x = tx(def.at[0]), y = ty(def.at[1]);
    const img = S.add.image(x, y, S.textures.exists(def.sprite) ? def.sprite : 'healer').setOrigin(0.5, 1);
    const mark = txt(S, x, y - 34, '!', { ox: 0.5, color: '#ffd75e', title: true });
    const npc = { def, img, mark, x, y, home: { x, y }, wait: 500 + Math.random() * 2000, goal: null, t: 0, sh: S.shadow(x, y) };
    img.setInteractive({ useHandCursor: true }).on('pointerdown', () => { if (S.near(npc, 34)) S.talk(npc); });
    S.npcs.push(npc);
    st.people.push(npc);
    S.layer.add(img);
    S.topLayer.add(mark);
  }

  // Everyone, you included, casts a long soft shadow away from the light.
  if (S.shadows && S.textures.exists('c25_longsh')) {
    const who = [...st.people, { me: true }];
    for (const n of who) {
      const img = S.add.image(0, 0, 'c25_longsh').setOrigin(0.18, 0.6).setAlpha(id === 'port' || id === 'seattle' ? 0.55 : 0.8);
      S.shadows.add(img);
      st.longs.push({ n, img });
    }
  }

  if (c.stations) st.stations = c.stations.map(s => ({ ...s, x: tx(s.at[0]), y: ty(s.at[1]) }));

  // co-op pads and the thing each job moves
  for (const def of c.plates || []) {
    const job = st.missions[def.mission];
    if (!job) continue;
    const x = tx(def.at[0]), y = def.at[1] * TILE + 12;
    const img = S.add.image(x, y + 4, 'c25_plate').setOrigin(0.5, 0.5);
    img.zy = -5e7;
    S.layer.add(img);
    const label = txt(S, x, y - 22, def.label, { ox: 0.5, size: 10, color: '#8af0e0' }).setVisible(false);
    const labelBg = S.add.rectangle(x, y - 16, label.width + 8, 13, 0x0a1a20, 0.75).setVisible(false);
    S.topLayer.add(labelBg); S.topLayer.add(label);
    const ring = S.add.image(x, y + 4, S.textures.exists('c25_light') ? 'c25_light' : 'c25_plate_on').setBlendMode(1).setTint(0x3ad0c0).setScale(0.5).setAlpha(0);
    S.topLayer.add(ring);
    st.plates.push({ def, job, img, label, labelBg, ring, x, y, on: false, armed: true });
  }
  props(S, id);
  for (const p of st.plates) drawPlate(S, p);

  // what you carry floats over your head
  st.carryImg = S.add.image(S.px, S.py - 30, 'c25_' + (f.carryItem || 'tv')).setVisible(!!f.carrying);
  S.topLayer.add(st.carryImg);
}

// The thing each co-op job moves, set to how far the job has got.
function props(S, id) {
  const st = S.c25, P = st.props;
  const job = Object.values(st.missions).find(j => j.def.area === id);
  if (!job) return;
  const done = !!flags(S)[job.def.flag];
  const n = done ? job.def.steps.length : stepOf(job);
  if (job.id === 'dish') {
    P.dish = S.add.image(tx(9), 4 * TILE + 16, 'c25_bigdish').setOrigin(0.5, 1);
    P.dish.setAngle(-14 + n * 7);
    S.layer.add(P.dish);
    if (S.shadows && S.textures.exists('c25_longsh')) S.shadows.add(S.add.image(tx(9), 4 * TILE + 15, 'c25_longsh').setOrigin(0.18, 0.6).setScale(1.4).setAlpha(0.8));
  } else if (job.id === 'crane') {
    P.hook = S.add.image(tx(36), 17 * TILE, 'c25_hook').setOrigin(0.5, 1);
    P.hook.zy = 20 * TILE + 15;
    S.layer.add(P.hook);
    P.stack = [];
    for (let i = 0; i < n; i++) stackBox(S, i, false);
  } else if (job.id === 'banner') {
    P.banner = S.add.image(tx(21), 12 * TILE + 8, 'c25_banner').setOrigin(0.5, 1);
    P.bannerText = txt(S, tx(21), 12 * TILE - 17, 'TEAMSTERS AND TURTLES\nTOGETHER AT LAST!', { ox: 0.5, oy: 0.5, size: 8, color: '#1c2440', align: 'center', title: true });
    while (P.bannerText.width > 180 && P.bannerText.style.fontSize !== '6px') P.bannerText.setFontSize(parseInt(P.bannerText.style.fontSize, 10) - 1);
    P.banner.zy = 12 * TILE + 8;
    S.layer.add(P.banner); S.topLayer.add(P.bannerText);
    const up = n >= 1;
    P.banner.setScale(1, up ? 1 : 0.12); P.bannerText.setVisible(up);
  }
}

// Lifted containers stack up on the quay beside the crane.
function stackBox(S, i, fly) {
  const P = S.c25.props;
  const x = tx(30) + (i % 2) * 22, y = 20 * TILE + 15 - Math.floor(i / 2) * 13;
  const box = S.add.image(fly ? tx(36) : x, fly ? 17 * TILE : y, 'c25_container').setOrigin(0.5, 1);
  box.zy = 20 * TILE + 14 + i * 0.01;
  S.layer.add(box);
  P.stack.push(box);
  if (fly) {
    S.tweens.add({ targets: box, y: 15 * TILE, duration: 500, ease: 'Sine.easeOut', onComplete: () => {
      S.tweens.add({ targets: box, x, duration: 700, ease: 'Sine.easeInOut', onComplete: () => {
        S.tweens.add({ targets: box, y, duration: 450, ease: 'Bounce.easeOut' });
      } });
    } });
  }
}

// ---------------------------------------------------------------- co-op

const stepOf = job => job.m.get('step', 0) || 0;

function drawPlate(S, p) {
  const done = !!flags(S)[p.job.def.flag];
  p.img.setTexture(p.on || done ? 'c25_plate_on' : 'c25_plate');
  p.img.setAlpha(done ? 0.75 : 1);
}

// Pads: stand on one to press it. A pressed pad stays down for a while (long
// when you are alone, short with a teammate) so the other pad can be reached.
function pads(S, time) {
  const st = S.c25, f = flags(S);
  let hud = '';
  for (const p of st.plates) {
    const job = p.job, m = job.m, role = p.def.role, done = !!f[job.def.flag];
    const near = Math.hypot(p.x - S.px, p.y - S.py);
    const show = near < 46 && !done;
    p.label.setVisible(show); p.labelBg.setVisible(show);
    p.ring.setAlpha(done ? 0 : 0.25 + 0.15 * Math.sin(time / 260 + p.x));
    if (done) { if (p.on) { p.on = false; drawPlate(S, p); } continue; }
    const step = stepOf(job);
    const on = near < 12;
    const L = job.latch;
    if (on) {
      if (!m.hasRole(role) && !m.claimRole(role)) {
        if (!p.blockedSaid) { p.blockedSaid = true; floatText(S, S.sx(p.x), S.sy(p.y - 30), 'Your teammate has this pad', '#8af0e0'); }
      } else if (time >= job.stepAt) {
        p.blockedSaid = false;
        const fresh = !L[role] || L[role].step !== step;
        // a new step needs a fresh press: step off and back on, so two
        // players standing still don't clear every step in a row
        if (!fresh || p.armed) {
          if (fresh) {
            p.armed = false;
            sfx.play('pickup');
            burst(S, S.sx(p.x), S.sy(p.y), 0x3ad0c0, 8, 18);
          }
          L[role] = { step, until: time + (m.isSolo() ? LATCH_SOLO : LATCH_TEAM) };
          if (m.get('h:' + role) !== step) m.setState('h:' + role, step);
        } else if (!flags(S)[job.def.flag] && !p.stepSaid) {
          p.stepSaid = true;
          floatText(S, S.sx(p.x), S.sy(p.y - 30), m.isSolo() ? 'Next step: press both pads again' : 'Step off and back on for the next one', '#8af0e0');
        }
      }
    } else { p.blockedSaid = false; p.armed = true; p.stepSaid = false; }
    // a pad you let go of pops back up when its time runs out
    if (L[role] && time > L[role].until) {
      const stale = L[role].step !== step;   // its step is already done
      delete L[role];
      if (m.get('h:' + role) === step) m.setState('h:' + role, -1);
      if (!m.isSolo()) m.releaseRole(role);
      if (!stale) floatText(S, S.sx(p.x), S.sy(p.y - 26), 'The pad popped back up', '#ff9a8a');
    }
    const down = m.get('h:' + role) === step;
    if (down !== p.on) { p.on = down; drawPlate(S, p); }
    // the countdown: shown from the moment your pad is down (alone, also
    // while you still stand on it), never for a pad from a finished step
    if (L[role] && L[role].step === step && (!on || m.isSolo())) {
      const left = Math.max(0, Math.ceil((L[role].until - time) / 1000));
      const other = p.job.def.roles.find(r => r !== role);
      if (m.get('h:' + other) !== step) hud = `${job.def.steps.length > 1 ? `Step ${step + 1}/${job.def.steps.length}. ` : ''}Get to the other pad: ${left}s`;
    }
  }
  // both pads down for the same step: the step is done. Whoever sees it first
  // says so. Both may, and that is fine: they write the same number.
  for (const job of Object.values(st.missions)) {
    if (job.def.area !== st.id || f[job.def.flag]) continue;
    const step = stepOf(job), [a, b] = job.def.roles;
    if (time >= job.stepAt && job.m.get('h:' + a) === step && job.m.get('h:' + b) === step) job.m.setState('step', step + 1);
  }
  setCoopHud(S, hud);
}

function onStep(S, job, v) {
  const st = S.c25;
  const n = Number(v) || 0;
  job.stepAt = S.time.now + 900;   // a breath before the next step can start
  // pads you are not standing on pop back up for the next step
  for (const r of job.def.roles) if (job.latch[r]) job.latch[r].until = Math.min(job.latch[r].until, S.time.now + 1200);
  if (st.id !== job.def.area) {
    if (n >= job.def.steps.length && !flags(S)[job.def.flag]) finishMission(S, job);
    return;
  }
  const P = st.props;
  const msg = job.def.steps[Math.min(n, job.def.steps.length) - 1];
  sfx.play('phase');
  if (job.id === 'dish' && P.dish) {
    S.tweens.add({ targets: P.dish, angle: -14 + n * 7, duration: 700, ease: 'Back.easeOut' });
    burst(S, S.sx(P.dish.x + 6), S.sy(P.dish.y - 38), 0x3ad0c0, 14, 30);
    if (msg) floatText(S, S.sx(P.dish.x), S.sy(P.dish.y - 48), msg, '#8af0e0');
  } else if (job.id === 'crane' && P.stack) {
    if (P.stack.length < n) stackBox(S, P.stack.length, true);
    if (P.hook) S.tweens.add({ targets: P.hook, y: 15 * TILE, duration: 500, yoyo: true, ease: 'Sine.easeInOut' });
    if (msg) floatText(S, S.sx(tx(33)), S.sy(16 * TILE), msg, '#ffd75e');
  } else if (job.id === 'banner' && P.banner) {
    S.tweens.add({ targets: P.banner, scaleY: 1, duration: 900, ease: 'Back.easeOut', onComplete: () => P.bannerText && P.bannerText.setVisible(true) });
    burst(S, S.sx(P.banner.x), S.sy(P.banner.y - 30), 0xffd75e, 20, 40);
    if (msg) floatText(S, S.sx(P.banner.x), S.sy(P.banner.y - 52), msg, '#ffd75e');
  }
  if (n >= job.def.steps.length && !flags(S)[job.def.flag]) S.time.delayedCall(1100, () => finishMission(S, job));
}

function finishMission(S, job) {
  if (flags(S)[job.def.flag]) return;
  S.apply({ set: [job.def.flag], shards: 1, src: 'coop:' + job.id });
  for (const r of job.def.roles) { delete job.latch[r]; if (!job.m.isSolo()) job.m.releaseRole(r); }
  setCoopHud(S, '');
  if (S.c25.id === job.def.area && !S.busy()) S.dialog.say([{ name: job.def.done[0], text: job.def.done[1] }]);
  if (S.refresh) S.refresh();
}

// ---------------------------------------------------------------- acts

export function act(S, str) {
  const st = S.c25, f = flags(S);
  const [what, arg] = str.split(':');
  if (what === 'carry') {
    f.carrying = 1; f.carryItem = arg; f.carryArea = st.id;
    if (st.carryImg) st.carryImg.setTexture('c25_' + arg).setVisible(true);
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
  if (S.c25.carryImg) S.c25.carryImg.setVisible(false);
  S.speedMul = 1;
}

// ---------------------------------------------------------------- the frame

export function update(S, time, dt) {
  const st = S.c25;
  if (!st || !st.c) return;
  for (const l of st.longs) {
    const x = l.n.me ? S.px : l.n.x, y = l.n.me ? S.py : l.n.y;
    l.img.setVisible(x > -900 && (!l.n.img || l.n.img.visible)).setPosition(Math.round(x), Math.round(y) - 1);
  }
  depthSort(S);
  if (st.game && S.overlay !== st.game.root) st.game = null;   // closed some other way
  if (st.game) return;
  const f = flags(S);
  if (st.carryImg && f.carrying) st.carryImg.setPosition(S.snap(S.px), S.snap(S.py - 30 + Math.sin(time / 200)));
  goalArrow(S, time);
  if (st.plates.length) pads(S, time);
  if (S.busy()) return;
  if (st.stations.length && f.carrying) stations(S);
}

// Draw things lower on the screen in front of things higher up.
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
  const st = S.c25, f = flags(S);
  const job = JOBS[f.carryItem];
  if (!job) return;
  for (const s of st.stations) {
    if (s.id !== STATION_FOR[f.carryItem] || Math.hypot(s.x - S.px, s.y - S.py) > 24) continue;
    dropLoad(S);
    S.apply({ set: [job.done], add: { [job.count]: loadsLeft(S, job) } });
    sfx.play('phase');
    burst(S, S.sx(s.x), S.sy(s.y - 8), job.color, 12, 26);
    floatText(S, S.sx(s.x), S.sy(s.y - 30), `${job.label} (${job.need}/${job.need})`, '#ffd75e');
    S.time.delayedCall(500, () => S.dialog.say([{ name: job.finish[0], text: job.finish[1] }]));
    return;
  }
}

// ---------------------------------------------------------------- minigames

export const OWNERS = { relay: 'tech', halls: 'archivist', chain: 'dispatcher', order: 'writer', lanes: 'trader', valves: 'scientist', rickshaw: 'rickdriver' };
export const TITLES = { relay: 'Link the world', halls: 'Three bodies, three jobs', chain: 'Route the containers', order: 'Live from Space', lanes: 'Three rising giants', valves: 'Shut the right valves', rickshaw: 'Monsoon Rickshaw' };

function minigame(S, kind) {
  const st = S.c25;
  if (!LEARN[kind] && !GAMES[kind]) return;
  const root = S.panel(TITLES[kind] || 'Test');
  skipButton(S, root, () => finish(true));
  // a painted scene inside the panel, above its plain fill and under its title
  if (S.textures.exists('c25_bg_' + kind)) root.addAt(S.add.image(42, 26, 'c25_bg_' + kind).setOrigin(0), 2);
  const g = { kind, root, over: false };
  st.game = g;
  const finish = won => {
    if (g.over) return;
    g.over = true;
    S.time.delayedCall(120, () => {
      st.game = null;
      S.closeOverlay();
      if (won) {
        S.apply({ set: [kind + '_played'] });
        S.time.delayedCall(260, () => {
          const npc = S.npcs.find(n => n.def.id === OWNERS[kind] && S.near(n, 70));
          if (npc && !S.busy()) S.talk(npc);
        });
      } else {
        S.dialog.say([{ name: 'Not this time', text: 'Talk to them again to have another go.' }]);
      }
    });
  };
  g.finish = finish;
  // The history writer's game is a party game now; the old one is kept but not used
  if (kind === 'order') playLearn(S, root, LEARN.live, finish);
  else if (GAMES[kind]) playGame(S, root, kind, finish);
  else playLearn(S, root, LEARN[kind], finish);
}

// ---------------------------------------------------------------- the gold arrow

// Where each quest step happens: [area, what to point at]. "what" is a
// person's id (or a list, nearest wins), a special target, or a function of
// the flags for steps that move around.
const unseen = list => f => list.filter(k => !f['seen_' + k]);
const load = giver => f => (f.carrying ? 'station' : giver);
export const GOALS = {
  c25_ker_met: ['kerala', 'gulfworker'],
  'c25_voices>=3': ['kerala', unseen(['tvowner', 'rider', 'wellkeeper'])],
  relay_played: ['kerala', 'tech'],
  c25_tv_job: ['kerala', 'gulfworker'],
  c25_tv_done: ['kerala', load('courier')],
  c25_ker_done: ['kerala', 'gulfworker'],
  rickshaw_played: ['kerala', 'rickdriver'],
  rickshaw_won: ['kerala', 'rickdriver'],
  c25_hall_met: ['halls', 'delegate'],
  'c25_inst>=3': ['halls', unseen(['imf', 'bank', 'wto'])],
  halls_played: ['halls', 'archivist'],
  c25_decl_job: ['halls', 'delegate'],
  c25_decl_done: ['halls', load('runner')],
  c25_hall_done: ['halls', 'delegate'],
  c25_port_met: ['port', 'exec'],
  'c25_link>=3': ['port', unseen(['autoworker', 'boardmaker', 'callcenter'])],
  chain_played: ['port', 'dispatcher'],
  c25_port_done: ['port', 'exec'],
  c25_sea_met: ['seattle', 'volunteer'],
  'c25_mix>=3': ['seattle', unseen(['tokyo', 'hk', 'cook'])],
  order_played: ['seattle', 'writer'],
  'c25_march>=3': ['seattle', unseen(['turtle', 'bove', 'steel'])],
  c25_sea_done: ['seattle', 'volunteer'],
  c25_rise_met: ['rising', 'foreman'],
  'c25_rise>=3': ['rising', unseen(['toymaker', 'phones', 'smog'])],
  lanes_played: ['rising', 'trader'],
  c25_cement_job: ['rising', 'foreman'],
  c25_cement_done: ['rising', load('mixer')],
  c25_rise_done: ['rising', 'foreman'],
  c25_sky_met: ['sky', 'delegate72'],
  'c25_health>=3': ['sky', unseen(['who', 'nurse', 'amnesty'])],
  valves_played: ['sky', 'scientist'],
  c25_sky_done: ['sky', 'delegate72'],
  c25_coop_dish: ['kerala', 'pad:dish'],
  c25_coop_crane: ['port', 'pad:crane'],
  c25_coop_banner: ['seattle', 'pad:banner'],
  'shards>=18': [null, 'shard'],
  never: ['sky', 'gate'],
};

const stepKey = s => [].concat(s.done)[0];
const goalOf = s => s && (GOALS[stepKey(s)] || s.door);
const COOP = k => k.startsWith('c25_coop_');

// The goal line and arrow follow the first unfinished story step in the area
// you are in, else the first one anywhere. Co-op jobs are side jobs: the arrow
// points at them only in their own area when no story step is there.
function pickGoal(S) {
  const st = S.c25;
  const steps = [];
  for (const q of S.world.quests || []) {
    if (q.start && !S.ok(q.start)) continue;
    const step = q.steps.find(x => !S.ok(x.done));
    if (step) steps.push(step);
  }
  const story = steps.filter(x => !COOP(stepKey(x)));
  const at = list => list.find(x => (goalOf(x) || [])[0] === st.id);
  const here = at(story) || at(steps);
  const pick = here || story.find(x => stepKey(x) !== 'shards>=18' && stepKey(x) !== 'never') || story[0];
  if (pick) { st.goal = goalOf(pick) || null; S.goalText = pick.text; }
  else st.goal = S.state.shards >= S.need ? GOALS.never : GOALS['shards>=18'];
  if (st.goal === GOALS['shards>=18'] && S.state.shards >= S.need) st.goal = GOALS.never;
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
  const st = S.c25, g = st.goal;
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
    const open = st.stations.filter(s => s.id === STATION_FOR[f.carryItem]);
    return near(open.map(s => ({ x: s.x, y: s.y, h: 18 })));
  }
  if (typeof what === 'string' && what.startsWith('pad:')) {
    const job = st.missions[what.slice(4)];
    const step = job ? stepOf(job) : 0;
    // point at a pad that is not down yet
    const open = st.plates.filter(p => p.job === job && job.m.get('h:' + p.def.role) !== step);
    return near((open.length ? open : st.plates.filter(p => p.job === job)).map(p => ({ x: p.x, y: p.y, h: 8 })));
  }
  if (String(what).startsWith('door:')) return doorTarget(S, what);
  if (what === 'gate') return S.gate ? { x: S.gate.x, y: S.gate.y, h: 40 } : null;
  const names = [].concat(what);
  return near(S.npcs.filter(n => names.includes(n.def.id) && n.img.visible && n.x > -900).map(n => ({ x: n.x, y: n.y, h: 34 })));
}

function goalArrow(S, time) {
  const st = S.c25, a = st.goalArrow;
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

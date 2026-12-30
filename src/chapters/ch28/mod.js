// Chapter 28: The Era of Independence (1945 to the 1990s). The chapter's own gameplay.
//
// The world data (data/chapters/ch28-era-of-independence.json, made by
// tools/build_ch28_world.py) puts a "c28" block on each area. This module adds
// what makes each place play differently:
//   (ground, walls, light in world.js, the three new games in games.js)
//   delhi        India, the largest democracy: voices, the five-year plan, the canal
//   megacity     a growing city: shacks and towers, the budget, carry leaflets
//   accra        Ghana, 1957: freedom day, carry cocoa, the new nation's symbols
//   cairo        Egypt under Nasser: the Free Officers and the Aswan Dam
//   tehran       Iran, 1978 to 1979: the bazaar, passing the word, the crowd
//   southafrica  apartheid to the first free vote, 1994
// Co-op quests (canal, bazaar, ballot): one player holds a spot, the other
// runs to three targets. With a partner in the same place they split the
// jobs. Alone, you wedge the spot and run before it slips (src/core/coop.js).
//
import { doorTarget } from '../../core/indoor.js';
import { skipButton } from '../../core/testmode.js';
import { paintArt } from './art.js';
import { TILE } from '../../core/tiles.js';
import { txt, burst, floatText } from '../../core/ui.js';
import { sfx } from '../../core/sfx.js';
import { rand } from '../../core/util.js';
import { W, H } from '../../config.js';
import { playLearn } from '../../minigames/learn.js';
import { LEARN } from '../../minigames/learn/ch28.js';
import { playGame, GAMES } from './games.js';
import { build, parallax } from './world.js';
import { createMission } from '../../core/coop.js';

const ITEM_NAMES = { leaflets: 'a bundle of leaflets', cocoa: 'a sack of cocoa' };
// Each load has one place to go, a counter and a "done" flag.
const STATION_FOR = { leaflets: 'tree', cocoa: 'buying' };
const JOBS = {
  leaflets: { count: 'c28_leaf_n', done: 'c28_leaf_done', need: 3, color: 0xffe08a, label: 'Leaflets at the meeting tree',
              finish: ['Woman Candidate', 'Three bundles at the meeting tree. The whole quarter will hear about the vote. Come and see me.'] },
  cocoa: { count: 'c28_cocoa_n', done: 'c28_cocoa_done', need: 3, color: 0xc08050, label: 'Cocoa at the buying shed',
           finish: ['Cocoa Farmer', 'Three sacks weighed at the shed. Now we wait to hear the price. Come back to my farm.'] },
};
// One trip: a single pickup holds every load the job still needs.
const MANY = { leaflets: 'bundles of leaflets', cocoa: 'sacks of cocoa' };
const loadsLeft = (S, job) => Math.max(1, job.need - (S.state.flags[job.count] || 0));
function loadName(S, item) {
  const n = JOBS[item] ? loadsLeft(S, JOBS[item]) : 1;
  return n > 1 ? `${n} ${MANY[item]}` : ITEM_NAMES[item] || item;
}

const tx = x => x * TILE + 8;
const ty = y => y * TILE + 14;
const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const flags = S => S.state.flags;

export function boot(scene) { paintArt(scene); }

// ---------------------------------------------------------------- set up

export function create(S) {
  paintArt(S);   // already painted at boot; this is a cheap safety net
  const st = S.c28 = { people: [], decor: [], stations: [], coops: [], missions: {} };
  st.hudBg = S.add.rectangle(2, 17, 10, 13, 0x000000, 0.55).setOrigin(0).setDepth(100).setVisible(false);
  st.hud = txt(S, 6, 16, '', { color: '#ffd75e' }).setDepth(101);
  st.goalArrow = S.add.image(0, 0, 'c28_goal').setDepth(102).setVisible(false);
  const orig = S.refresh.bind(S);
  S.refresh = () => { orig(); refresh(S); };
}

function setHud(S, str) {
  const st = S.c28;
  st.hud.setText(str || '');
  st.hudBg.setVisible(!!str).setSize(st.hud.width + 9, 13);
}

function visible(S, def) {
  if (def.showIf && !S.ok(def.showIf)) return false;
  if (def.hideIf && S.ok(def.hideIf)) return false;
  return true;
}

function hudText(S) {
  const f = flags(S);
  if (f.carrying) return 'Carrying ' + loadName(S, f.carryItem);
  const co = activeCoop(S);
  if (co) {
    const n = gotCount(S, co);
    const wedge = co.wedge > 0 ? `  (held for ${Math.ceil(co.wedge / 1000)}s more)` : '';
    return `${cap(co.def.targetName)}s: ${n}/3${wedge}`;
  }
  for (const h of HUD) {
    const need = h[4] || 3;
    if (f[h[0]] && !f[h[1]] && (f[h[2]] || 0) < need) return `${h[3]}: ${Math.min(need, f[h[2]] || 0)}/${need}`;
  }
  return '';
}
const cap = t => t.charAt(0).toUpperCase() + t.slice(1);

// [shown after, hidden after, counter, label, how many]
const HUD = [
  ['c28_in_met', 'india_played', 'c28_in', 'Voices heard'],
  ['c28_mc_met', 'budget_played', 'c28_city', 'Voices heard'],
  ['c28_leaf_job', 'c28_leaf_done', 'c28_leaf_n', 'Leaflets delivered'],
  ['c28_gh_met', 'c28_cocoa_job', 'c28_gh', 'Voices heard'],
  ['c28_cocoa_job', 'c28_cocoa_done', 'c28_cocoa_n', 'Cocoa at the shed'],
  ['c28_eg_met', 'dam_played', 'c28_eg', 'Voices heard'],
  ['c28_ir_met', 'c28_word_job', 'c28_ir', 'Voices heard'],
  ['c28_sa_met', 'africa_played', 'c28_sa', 'Voices heard'],
];

function refresh(S) {
  const st = S.c28;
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
  const st = S.c28;
  const area = S.area || S.world.areas[id];
  const c = area.c28;
  Object.assign(st, { id, c, people: [], decor: [], stations: [], coops: [], carryImg: null, game: null });
  (st.screen || []).forEach(o => o.destroy());
  st.screen = [];
  if (!c) { setHud(S, ''); return; }
  st.screen = build(S, id, c);
  const f = flags(S);

  // A load does not travel between times and places.
  if (f.carrying && f.carryArea !== id) dropLoad(S);

  // Buildings and props. Flat things lie on the ground.
  for (const [key, x, y, opt] of c.decor || []) {
    if (opt && opt.flat) continue;   // flat things are painted into the ground (world.js)
    const img = S.add.image(tx(x) + ((opt && opt.dx) || 0), y * TILE + 16, key).setOrigin(0.5, 1);
    S.layer.add(img);
    st.decor.push({ img, key, x, y, opt });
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

  if (c.stations) st.stations = c.stations.map(s => ({ ...s, x: tx(s.at[0]), y: ty(s.at[1]) }));
  st.coops = (c.coops || []).map(def => makeCoop(S, def));

  // what you carry floats over your head
  st.carryImg = S.add.image(S.px, S.py - 30, 'c28_carry_' + (f.carryItem || 'leaflets')).setVisible(!!f.carrying);
  S.topLayer.add(st.carryImg);
}

// ---------------------------------------------------------------- acts

export function act(S, str) {
  const st = S.c28, f = flags(S);
  const [what, arg] = str.split(':');
  if (what === 'carry') {
    f.carrying = 1; f.carryItem = arg; f.carryArea = st.id;
    if (st.carryImg) st.carryImg.setTexture('c28_carry_' + arg).setVisible(true);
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
  if (S.c28.carryImg) S.c28.carryImg.setVisible(false);
  S.speedMul = 1;
}

// ---------------------------------------------------------------- the frame

export function update(S, time, dt) {
  const st = S.c28;
  if (!st || !st.c) return;
  depthSort(S);
  parallax(S);
  if (st.game && S.overlay !== st.game.root) st.game = null;   // closed some other way
  if (st.game) return;
  const f = flags(S);
  if (st.carryImg && f.carrying) st.carryImg.setPosition(S.snap(S.px), S.snap(S.py - 30 + Math.sin(time / 200)));
  goalArrow(S, time);
  if (st.coops.length) coopTick(S, dt);
  if (S.busy()) return;
  if (st.stations.length && f.carrying) stations(S);
}

// ---------------------------------------------------------------- co-op quests

// Each co-op quest: one spot to hold ("hold") and three targets to reach.
// A target only counts while the spot is held. Held means: you stand on it,
// or another player in this place stands on it, or (no one to help) you
// wedged it a moment ago and the wedge has not slipped yet.
const WEDGE_MS = { canal: 22000, bazaar: 30000, ballot: 26000 };
const HOLD_R = 16, TARGET_R = 14;
const FINISH = {
  canal: 'Water in every plot and the new seed in the ground. Come and see me.',
  bazaar: 'The word reached every stall and the mosque. Nobody saw who carried it. Come back to my shop.',
  ballot: 'Every voter has cast a ballot, and the box was never left alone. Come over here.',
};
const ALL = 7;   // three targets, one bit each

function mission(S, id) {
  const st = S.c28;
  if (st.missions[id]) return st.missions[id];
  const m = st.missions[id] = createMission(S, 'c28_' + id, ['hold', 'run']);
  m.on('got', v => syncGot(S, id, v | 0));
  m.on('done', v => { if (v) coopDone(S, id, false); });
  return m;
}

function makeCoop(S, def) {
  const f = flags(S);
  const co = {
    def, id: def.id,
    hold: { x: tx(def.hold[0]), y: ty(def.hold[1]) },
    targets: def.targets.map(t => ({ x: tx(t[0]), y: ty(t[1]) })),
    wedge: 0, partner: false, warned: 0, t: 0,
  };
  co.holdImg = S.add.image(co.hold.x, co.hold.y, 'c28_hold_' + def.id).setOrigin(0.5, 1).setVisible(false);
  co.ring = S.add.ellipse(co.hold.x, co.hold.y - 2, 26, 11).setStrokeStyle(1, 0xffe6a8, 0.9).setVisible(false);
  co.ring.zy = -4e7;
  co.tgtImgs = co.targets.map(t => S.add.image(t.x, t.y, 'c28_tgt_' + def.id).setOrigin(0.5, 1).setVisible(false));
  S.layer.add([co.ring, co.holdImg, ...co.tgtImgs]);
  // what the room already knows (a partner may have done some while we were away)
  const m = mission(S, def.id);
  const mine = f[gotKey(def.id)] | 0, theirs = m.get('got', 0) | 0;
  if ((mine | theirs) !== theirs && (f[def.start] || f[def.done])) m.setState('got', mine | theirs);
  else if (theirs) syncGot(S, def.id, theirs);
  if (m.get('done', false) && !f[def.done]) S.time.delayedCall(400, () => coopDone(S, def.id, false));
  return co;
}

const gotKey = id => `c28_coop_${id}_got`;
const gotCount = (S, co) => { const g = flags(S)[gotKey(co.id)] | 0; return (g & 1) + (g >> 1 & 1) + (g >> 2 & 1); };
const coopOn = (S, co) => { const f = flags(S); return !!f[co.def.start] && !f[co.def.done]; };
function activeCoop(S) {
  const st = S.c28;
  return (st && st.coops || []).find(co => coopOn(S, co)) || null;
}

// The other players standing in this same place, in world pixels.
function others(S) {
  const peers = S.peers && S.peers.peers;
  if (!peers) return [];
  return Object.values(peers).filter(p => p && p.a === S.c28.id && typeof p.x === 'number');
}

function syncGot(S, id, v) {
  const f = flags(S), k = gotKey(id);
  if (((f[k] | 0) | v) === (f[k] | 0)) return;
  f[k] = (f[k] | 0) | v;
  const co = (S.c28.coops || []).find(c => c.id === id);
  if (co) setHud(S, hudText(S));
  if ((f[k] & ALL) === ALL) coopDone(S, id, true);
  else S.save && S.save();
}

function coopDone(S, id, mine) {
  const f = flags(S);
  const def = (S.c28.coops || []).map(c => c.def).find(d => d.id === id) || findCoop(S, id);
  if (!def || f[def.done]) return;
  f[gotKey(id)] = ALL;
  const m = mission(S, id);
  if (mine) m.setState('done', true);
  S.apply({ set: [def.done], note: def.note });
  sfx.play('phase');
  burst(S, S.sx(S.px), S.sy(S.py - 12), 0xffe6a8, 16, 34);
  const owner = findOwner(S, def);
  S.time.delayedCall(600, () => S.dialog.say([{ name: owner, text: FINISH[id] || 'Done. Come and see me.' }]));
}

function findCoop(S, id) {
  for (const a of Object.values(S.world.areas)) for (const d of (a.c28 && a.c28.coops) || []) if (d.id === id) return d;
  return null;
}
function findOwner(S, def) {
  for (const a of Object.values(S.world.areas)) for (const p of (a.c28 && a.c28.people) || []) if (p.id === def.owner) return p.name;
  return 'Partner';
}

function coopTick(S, dt) {
  const st = S.c28, f = flags(S);
  const me = { x: S.px, y: S.py };
  for (const co of st.coops) {
    const on = coopOn(S, co), done = !!f[co.def.done];
    const g = f[gotKey(co.id)] | 0;
    co.t += dt;
    co.holdImg.setVisible(on || done);
    co.ring.setVisible(on).setAlpha(0.55 + 0.4 * Math.sin(co.t / 160));
    co.tgtImgs.forEach((img, i) => {
      const got = done || (g >> i & 1);
      img.setVisible(on || done).setTexture((got ? 'c28_tgtok_' : 'c28_tgt_') + co.id);
      img.y = co.targets[i].y - (on && !got ? Math.round(1 + Math.sin(co.t / 200 + i)) : 0);
    });
    if (!on || S.busy()) continue;
    const name = co.def.holdName;
    // is the spot held?
    const meOn = dist(me, co.hold) < HOLD_R;
    const partner = others(S).some(p => dist(p, co.hold) < HOLD_R + 2);
    if (partner && !co.partner) floatText(S, S.sx(co.hold.x), S.sy(co.hold.y - 30), `Your partner holds ${name}`, '#9be8ff');
    co.partner = partner;
    if (meOn && !partner) {
      if (co.wedge <= 0) {
        sfx.play('ok');
        const tip = others(S).length ? `Holding ${name}. Your partner can run!` : `You wedge ${name}. Now run!`;
        floatText(S, S.sx(co.hold.x), S.sy(co.hold.y - 30), tip, '#ffd75e');
      }
      co.wedge = WEDGE_MS[co.id] || 25000;
    } else if (co.wedge > 0) {
      const was = co.wedge;
      co.wedge -= dt;
      if (Math.ceil(was / 1000) !== Math.ceil(co.wedge / 1000)) setHud(S, hudText(S));
      if (co.wedge <= 0 && !partner) {
        sfx.play('bad');
        floatText(S, S.sx(S.px), S.sy(S.py - 34), `${cap(name)} slipped. Set it again.`, '#ff9b8a');
      }
    }
    const held = partner || co.wedge > 0;
    co.wedge = partner ? 0 : co.wedge;
    // reach the targets
    co.warned = Math.max(0, co.warned - dt);
    co.targets.forEach((t, i) => {
      if (g >> i & 1 || dist(me, t) > TARGET_R) return;
      if (!held) {
        if (!co.warned) { floatText(S, S.sx(t.x), S.sy(t.y - 28), `Someone has to hold ${name} first`, '#ff9b8a'); co.warned = 2500; }
        return;
      }
      sfx.play('pickup');
      burst(S, S.sx(t.x), S.sy(t.y - 8), 0xffe6a8, 8, 18);
      const m = mission(S, co.id);
      const v = (m.get('got', 0) | 0) | (f[gotKey(co.id)] | 0) | (1 << i);
      f[gotKey(co.id)] = (f[gotKey(co.id)] | 0) | (1 << i);
      const n = gotCount(S, co);
      floatText(S, S.sx(t.x), S.sy(t.y - 28), `${cap(co.def.targetName)} ${n}/3`, '#ffd75e');
      m.setState('got', v);
      if ((v & ALL) === ALL) coopDone(S, co.id, true);
      else { setHud(S, hudText(S)); S.save && S.save(); }
    });
  }
  setHud(S, hudText(S));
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

function stations(S) {
  const st = S.c28, f = flags(S);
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

const OWNERS = { india: 'clerk', budget: 'economist', ghana: 'sculptor', dam: 'dam', crowd: 'worker', africa: 'teacher2', flight: 'pilot' };
const TITLES = { india: 'India after 1947', budget: 'Run the Country', ghana: 'Building a nation', dam: 'The Aswan High Dam', crowd: 'Iran, 1978', africa: 'The long road to 1994', flight: 'Voting Day Flight' };

function minigame(S, kind) {
  const st = S.c28;
  const learn = LEARN[{ budget: 'lead' }[kind] || kind];       // the budget is Run the Country now; saves still say budget_played
  if (!learn && !GAMES[kind]) return;
  const root = S.panel(TITLES[kind] || 'Test');
  skipButton(S, root, () => finish(true));
  // a painted scene inside the panel, above its plain fill and under its title
  if (S.textures.exists('c28_bg_' + kind)) root.addAt(S.add.image(42, 26, 'c28_bg_' + kind).setOrigin(0), 2);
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
  if (GAMES[kind]) playGame(S, root, kind, finish);
  else playLearn(S, root, learn, finish);
}

// ---------------------------------------------------------------- the gold arrow

// Where each quest step happens: [area, what to point at]. "what" is a
// person's id (or a list, nearest wins), a special target, or a function of
// the flags for steps that move around.
const SEEN_NPC = {};   // a heard key that is not the person's id
const unseen = list => f => list.filter(k => !f['seen_' + k]).map(k => SEEN_NPC[k] || k);
const load = (kind, giver) => f => (f.carrying ? 'station' : giver);
const coop = (id, start, owner) => f => (f[start] ? 'coop:' + id : owner);
const GOALS = {
  c28_in_met: ['delhi', 'aide'],
  'c28_in>=3': ['delhi', unseen(['voter', 'engineer', 'veteran'])],
  india_played: ['delhi', 'clerk'],
  c28_coop_canal_done: ['delhi', coop('canal', 'c28_canal_job', 'farmer')],
  c28_in_done: ['delhi', 'aide'],
  c28_mc_met: ['megacity', 'migrant'],
  'c28_city>=3': ['megacity', unseen(['mother', 'vendor', 'ranger'])],
  budget_played: ['megacity', 'economist'],
  c28_leaf_done: ['megacity', load('leaflets', 'candidate')],
  c28_mc_done: ['megacity', 'migrant'],
  c28_gh_met: ['accra', 'cpp'],
  'c28_gh>=3': ['accra', unseen(['cocoa', 'rival', 'mp'])],
  c28_cocoa_done: ['accra', load('cocoa', 'cocoa')],
  ghana_played: ['accra', 'sculptor'],
  c28_gh_done: ['accra', 'cpp'],
  c28_eg_met: ['cairo', 'officer'],
  'c28_eg>=3': ['cairo', unseen(['brother', 'govclerk', 'fellah'])],
  dam_played: ['cairo', 'dam'],
  c28_eg_done: ['cairo', 'officer'],
  c28_ir_met: ['tehran', 'merchant'],
  'c28_ir>=3': ['tehran', unseen(['mullah', 'soldier', 'irstudent'])],
  c28_coop_bazaar_done: ['tehran', coop('bazaar', 'c28_word_job', 'merchant')],
  crowd_played: ['tehran', 'worker'],
  c28_ir_done: ['tehran', 'merchant'],
  c28_sa_met: ['southafrica', 'elder'],
  'c28_sa>=3': ['southafrica', unseen(['miner', 'sastudent', 'prisoner'])],
  africa_played: ['southafrica', 'teacher2'],
  c28_coop_ballot_done: ['southafrica', coop('ballot', 'c28_ballot_job', 'pollofficer')],
  c28_sa_done: ['southafrica', 'elder'],
  flight_played: ['southafrica', 'pilot'],
  flight_won: ['southafrica', 'pilot'],
  'shards>=18': [null, 'shard'],
  never: ['southafrica', 'gate'],
};

const stepKey = s => [].concat(s.done)[0];
const goalOf = s => s && (GOALS[stepKey(s)] || s.door);

// The goal line and arrow follow the first unfinished step that happens in
// the area you are in, else the first unfinished step anywhere.
function pickGoal(S) {
  const st = S.c28;
  const steps = [];
  for (const q of S.world.quests || []) {
    if (q.start && !S.ok(q.start)) continue;
    const step = q.steps.find(x => !S.ok(x.done));
    if (step) steps.push(step);
  }
  const here = steps.find(x => (goalOf(x) || [])[0] === st.id);
  // shards are everywhere: chase them only when nothing else is left
  const pick = here || steps.find(x => stepKey(x) !== 'shards>=18' && stepKey(x) !== 'never') || steps[0];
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
  const st = S.c28, g = st.goal;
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
    const open = st.stations.filter(s => s.id === STATION_FOR[f.carryItem]);
    return near(open.map(s => ({ x: s.x, y: s.y, h: 18 })));
  }
  if (String(what).startsWith('door:')) return doorTarget(S, what);
  if (what === 'gate') return S.gate ? { x: S.gate.x, y: S.gate.y, h: 40 } : null;
  if (typeof what === 'string' && what.startsWith('coop:')) {
    const co = st.coops.find(c => c.id === what.slice(5));
    if (!co) return null;
    const held = co.partner || co.wedge > 0;
    const g = f[gotKey(co.id)] | 0;
    if (!held || dist(me, co.hold) < HOLD_R) {
      if (!held) return { x: co.hold.x, y: co.hold.y, h: 22 };
    }
    return near(co.targets.filter((t, i) => !(g >> i & 1)).map(t => ({ x: t.x, y: t.y, h: 18 })));
  }
  const names = [].concat(what);
  return near(S.npcs.filter(n => names.includes(n.def.id) && n.img.visible && n.x > -900).map(n => ({ x: n.x, y: n.y, h: 34 })));
}

function goalArrow(S, time) {
  const st = S.c28, a = st.goalArrow;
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

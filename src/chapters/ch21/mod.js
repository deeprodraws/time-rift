// Chapter 21: Russia and Japan. The chapter's own gameplay.
//
// The world data (data/chapters/ch21-russia-and-japan.json, made by
// tools/build_ch21_world.py) puts a "c21" block on each area. This module
// reads it and adds what makes each place play differently:
//   crimea      1856: hear three soldiers, then the officer's odd ones out
//   village     1861: carry grain sacks to the payment cart, then rule as tsar
//   petersburg  1906: coal for the engine, lay the line, match who is who
//   edo         1853: hear the town, then row unseen among the black ships
//   tokyo       1890: silk to the steamer, the reel, the Meiji years, Russia and Japan
// games.js has the chapter's own games (rail, ships, reel); the rest use
// src/minigames/learn/ch21.js. scenery.js paints the ground, sky and weather.
//
// launch.js imports this file (world.module) and calls boot. WorldScene calls
// create, enterArea, update and act (an "act" is {mod: "..."} in the data).

import { doorTarget } from '../../core/indoor.js';
import { skipButton } from '../../core/testmode.js';
import { paintArt, paintBackdrop } from './art.js';
import { buildScene, tickScene } from './scenery.js';
import { GAMES } from './games.js';
import { TILE } from '../../core/tiles.js';
import { txt, burst, floatText } from '../../core/ui.js';
import { sfx } from '../../core/sfx.js';
import { rand } from '../../core/util.js';
import { W, H } from '../../config.js';
import { playLearn } from '../../minigames/learn.js';
import { LEARN } from '../../minigames/learn/ch21.js';

const ITEM_NAMES = { sack: 'a grain sack', coal: 'a load of coal', silk: 'a bale of silk' };
// Each load has one place to go, a counter and a "done" flag.
const STATION_FOR = { sack: 'cart', coal: 'engine', silk: 'steamer' };
const JOBS = {
  sack: { count: 'sacks', done: 'sacks_done', need: 3, color: 0xd8c08a, label: 'Grain on the cart',
          finish: ['Village Elder', 'Three sacks on the cart. That is our payment. Come and talk to me.'] },
  coal: { count: 'coals', done: 'coal_done', need: 3, color: 0x8a8a9a, label: 'Coal in the engine',
          finish: ['Railway Engineer', 'Three loads. She has steam again. Come and talk to me.'] },
  silk: { count: 'silks', done: 'silk_done', need: 3, color: 0xf4efe0, label: 'Silk on the steamer',
          finish: ['Ministry Official', 'Three bales aboard. Come back and report.'] },
};

// One trip: a single pickup holds every load the job still needs.
const MANY = { sack: 'grain sacks', coal: 'loads of coal', silk: 'bales of silk' };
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
  const st = S.c21 = { people: [], decor: [], stations: [] };
  st.hudBg = S.add.rectangle(2, 17, 10, 13, 0x000000, 0.55).setOrigin(0).setDepth(100).setVisible(false);
  st.hud = txt(S, 6, 16, '', { color: '#ffd75e' }).setDepth(101);
  st.goalArrow = S.add.image(0, 0, 'c21_goal').setDepth(102).setVisible(false);
  const orig = S.refresh.bind(S);
  S.refresh = () => { orig(); refresh(S); };
}

function setHud(S, str) {
  const st = S.c21;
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
  if (f.colonel_met && !f.war_played) return `Soldiers heard: ${Math.min(3, f.lessons || 0)}/3`;
  if (f.elder_met && !f.sacks_done) return `Grain sacks on the cart: ${f.sacks || 0}/3`;
  if (f.engineer_met && !f.coal_done) return `Coal delivered: ${f.coals || 0}/3`;
  if (f.official_met && !f.ships_played) return `Voices heard: ${Math.min(3, f.voices || 0)}/3`;
  if (f.minister_met && !f.silk_done) return `Silk bales loaded: ${f.silks || 0}/3`;
  return '';
}

function refresh(S) {
  const st = S.c21;
  if (!st || !st.c) return;
  for (const n of st.people) {
    const on = visible(S, n.def);
    if (!on) { n.x = n.y = -999; n.mark.setVisible(false); }
    else if (n.x === -999) { n.x = n.home.x; n.y = n.home.y; }
    n.img.setVisible(on).setPosition(Math.round(n.x), Math.round(n.y));
    if (n.sh) n.sh.setVisible(on).setPosition(Math.round(n.x), Math.round(n.y) - 1);
  }
  const f = flags(S);
  for (const s of st.stations) {
    const on = visible(S, s) && !(JOBS[s.item] && f[JOBS[s.item].done]);
    s.ring.setVisible(on); s.tag.setVisible(on); s.tagBg.setVisible(on);
  }
  setHud(S, hudText(S));
  if (st.carryImg) st.carryImg.setVisible(!!f.carrying);
  pickGoal(S);
}

// ---------------------------------------------------------------- areas

export function enterArea(S, id) {
  const st = S.c21;
  const area = S.area || S.world.areas[id];
  const c = area.c21;
  Object.assign(st, { id, c, people: [], decor: [], stations: [], carryImg: null, game: null });
  if (!c) { setHud(S, ''); return; }
  const f = flags(S);

  // A load does not travel between times and places.
  if (f.carrying && f.carryArea !== id) dropLoad(S);

  const skin = buildScene(S, id, area);   // own ground, sky, props and weather

  // Buildings, ships and props, each with its own shading and shadow.
  for (const [key, x, y, opt] of c.decor || []) {
    const img = S.add.image(tx(x) + ((opt && opt.dx) || 0), y * TILE + 16, skin(key)).setOrigin(0.5, 1);
    if (opt && opt.flat) img.zy = -5e7;   // laid on the ground: everyone walks over it
    S.layer.add(img);
    st.decor.push({ img, key, x, y, opt });
    // ships ride the swell
    if (/warship|blackship|boat|steamer/.test(key)) {
      S.tweens.add({ targets: img, y: img.y + 1, angle: { from: -0.6, to: 0.6 }, duration: 1300 + x * 37, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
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

  // drop spots: a gold ring on the ground with its name over it
  st.stations = (c.stations || []).map(def => {
    const x = tx(def.at[0]), y = ty(def.at[1]);
    const ring = S.add.image(x, y - 3, 'c21_ring');
    ring.zy = -4e7;
    S.layer.add(ring);
    const tag = txt(S, x, y - 24, def.name, { ox: 0.5, color: '#ffd75e' });
    const tagBg = S.add.rectangle(x, y - 24, tag.width + 6, 11, 0x000000, 0.55).setOrigin(0.5, 0);
    S.topLayer.add(tagBg);
    S.topLayer.add(tag);
    return { ...def, x, y, ring, tag, tagBg };
  });

  // what you carry floats over your head
  st.carryImg = S.add.image(S.px, S.py - 30, 'c21_' + (f.carryItem || 'sack')).setVisible(!!f.carrying);
  S.topLayer.add(st.carryImg);
}

// ---------------------------------------------------------------- acts

export function act(S, str) {
  const st = S.c21, f = flags(S);
  const [what, arg] = str.split(':');
  if (what === 'carry') {
    f.carrying = 1; f.carryItem = arg; f.carryArea = st.id;
    if (st.carryImg) st.carryImg.setTexture('c21_' + arg).setVisible(true);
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
  if (S.c21.carryImg) S.c21.carryImg.setVisible(false);
  S.speedMul = 1;
}

// ---------------------------------------------------------------- the frame

export function update(S, time, dt) {
  const st = S.c21;
  if (!st || !st.c) return;
  depthSort(S);
  tickScene(S, time, dt);
  if (st.game && S.overlay !== st.game.root) st.game = null;   // closed some other way
  if (st.game) return;
  const f = flags(S);
  if (st.carryImg && f.carrying) st.carryImg.setPosition(S.snap(S.px), S.snap(S.py - 30 + Math.sin(time / 200)));
  goalArrow(S, time);
  if (S.busy()) return;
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

function stations(S) {
  const st = S.c21, f = flags(S);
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

const OWNERS = { rail: 'engineer', reel: 'minister', war: 'staff', tsar: 'zdoctor', who: 'striker', ships: 'boatman', meiji: 'oldsam', compare: 'fukuzawa' };
const TITLES = { rail: 'Lay the line', reel: 'Silk for machines', war: 'The lost war', tsar: "The tsar's chair", who: 'Who is who?', ships: 'The black ships', meiji: 'The Emperor\'s Rider', compare: 'Lights in the Fog' };

function minigame(S, kind) {
  const st = S.c21;
  if (!GAMES[kind] && !LEARN[kind]) return;
  const root = S.panel(TITLES[kind] || 'Test');
  skipButton(S, root, () => finish(true));
  const g = { kind, root, over: false };
  st.game = g;
  // a painted scene behind the game, with the title kept on top of it
  const title = root.list[2];
  const bg = GAMES[kind] ? null : paintBackdrop(S, kind);
  if (bg) { root.add(S.add.image(W / 2, H / 2, bg)); root.bringToTop(title); }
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
  // The old samurai's ride is a party game now; the old one is kept but not used
  if (kind === 'meiji') playLearn(S, root, LEARN.rider, finish);
  else if (kind === 'compare') playLearn(S, root, LEARN.fog, finish);      // the old sorting cards are kept but not used
  else if (GAMES[kind]) GAMES[kind](S, root, finish);
  else playLearn(S, root, LEARN[kind], finish);
}

// ---------------------------------------------------------------- the gold arrow

// Where each quest step happens: [area, what to point at]. "what" is a
// person's id (or a list, nearest wins), a special target, or a function of
// the flags for steps that move around.
// The people you still have to hear, for the steps that count them.
const SOLDIERS = ['gunner', 'quarter', 'conscript'];
const VOICES = ['sensei', 'dutchsch', 'national'];
const unheard = list => f => list.filter(k => !f['seen_' + k]);
const GOALS = {
  colonel_met: ['crimea', 'colonel'],
  'lessons>=3': ['crimea', unheard(SOLDIERS)],
  war_played: ['crimea', 'staff'],
  war_won: ['crimea', 'colonel'],
  elder_met: ['village', 'elder'],
  sacks_done: ['village', f => f.carrying ? 'station' : 'woman'],
  sacks_won: ['village', 'elder'],
  tsar_played: ['village', 'zdoctor'],
  tsar_won: ['village', 'zdoctor'],
  engineer_met: ['petersburg', 'engineer'],
  coal_done: ['petersburg', f => f.carrying ? 'station' : 'heaver'],
  coal_won: ['petersburg', 'engineer'],
  who_played: ['petersburg', 'striker'],
  who_won: ['petersburg', 'striker'],
  official_met: ['edo', 'official'],
  'voices>=3': ['edo', unheard(VOICES)],
  ships_played: ['edo', 'boatman'],
  ships_won: ['edo', 'official'],
  fuku_met: ['tokyo', 'fukuzawa'],
  minister_met: ['tokyo', 'minister'],
  silk_done: ['tokyo', f => f.carrying ? 'station' : 'silkgirl'],
  silk_won: ['tokyo', 'minister'],
  meiji_played: ['tokyo', 'oldsam'],
  meiji_won: ['tokyo', 'oldsam'],
  compare_played: ['tokyo', 'fukuzawa'],
  compare_won: ['tokyo', 'fukuzawa'],
  'shards>=18': [null, 'shard'],
  never: ['tokyo', 'gate'],
};

const stepKey = s => [].concat(s.done)[0];
const goalOf = s => s && (GOALS[stepKey(s)] || s.door);

// The goal line and arrow follow the first unfinished step that happens in
// the area you are in, else the first unfinished step anywhere.
function pickGoal(S) {
  const st = S.c21;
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
  const st = S.c21, g = st.goal;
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
  const names = [].concat(what);
  return near(S.npcs.filter(n => names.includes(n.def.id) && n.img.visible && n.x > -900).map(n => ({ x: n.x, y: n.y, h: 34 })));
}

function goalArrow(S, time) {
  const st = S.c21, a = st.goalArrow;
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

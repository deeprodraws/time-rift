// Chapter 19: The Consolidation of Latin America, 1810-1920. The chapter's own gameplay.
//
// The world data (data/chapters/ch19-consolidation-of-latin-america.json, made
// by tools/build_ch19_world.py) puts a "c19" block on each area. This module
// reads it and adds what makes each place play differently:
//   hidalgo      Mexico, 1810: hear three people with news of the Atlantic
//                revolutions, then ring the church bell to call the people
//   andes        San Martin's camp, 1817: carry packs to the mule train, then
//                lead the march over the mountains (supplies and morale)
//   mexico       1867: carry pleas for mercy to Juarez's desk, then sort
//                liberal ideas from conservative ones
//   buenosaires  1890: load beef on the refrigerated ship, then work the
//                dock crane while export prices move
//   rio          1888: carry coffee to the wharf, then put Brazil's story in order
//   panama       1914: hear three views of the United States, then match names
// Those three games are this chapter's own (games.js). The other three are
// learning templates (src/minigames/learn/ch19.js).
//
// launch.js imports this file (world.module) and calls boot. WorldScene calls
// create, enterArea, update and act (an "act" is {mod: "..."} in the data).
// Every flag this chapter sets starts with "la_".

import { doorTarget } from '../../core/indoor.js';
import { skipButton } from '../../core/testmode.js';
import { paintArt, paintFx } from './art.js';
import { ground, farLayers, paintScenery, DRAG } from './scenery.js';
import { playGame, GAMES } from './games.js';
import { TILE } from '../../core/tiles.js';
import { txt, burst, floatText } from '../../core/ui.js';
import { sfx } from '../../core/sfx.js';
import { rand } from '../../core/util.js';
import { W, H } from '../../config.js';
import { playLearn } from '../../minigames/learn.js';
import { LEARN } from '../../minigames/learn/ch19.js';
import { buildWorld, tickWorld, paintWorlds } from '../../core/worldkit.js';
import { WORLDS } from './worlds.js';

const ITEM_NAMES = { pack: 'an army pack', letter: 'a plea for mercy', beef: 'a crate of beef', sack: 'a sack of coffee' };
// Each load has one place to go, a counter and a "done" flag.
const STATION_FOR = { pack: 'mules', letter: 'desk', beef: 'ship', sack: 'wharf' };
const JOBS = {
  pack: { count: 'la_packs', done: 'la_packs_done', need: 3, color: 0xa8845a, label: 'Packs on the mules', hud: 'Packs loaded',
          finish: ['Quartermaster', 'Three packs, tied down tight. Go and tell the general.'] },
  letter: { count: 'la_letters', done: 'la_letters_done', need: 3, color: 0xf4f1e8, label: 'Letters on the desk', hud: 'Letters delivered',
            finish: ['Benito Juarez', 'Three letters. I will read them now. Come and speak with me.'] },
  beef: { count: 'la_beef', done: 'la_beef_done', need: 3, color: 0xcfe8ff, label: 'Beef in the cold hold', hud: 'Beef crates loaded',
          finish: ['Ship\'s Mate', 'Three crates in the cold hold. Tell the port master we are ready to sail.'] },
  sack: { count: 'la_coffee', done: 'la_coffee_done', need: 3, color: 0xc9a870, label: 'Coffee on the wharf', hud: 'Coffee sacks carried',
          finish: ['Wharf Porter', 'Three sacks, ready for the ship. The emperor will want to hear.'] },
};
const JOB_STARTS = { pack: 'la_sm_met', letter: 'la_jua_met', beef: 'la_port_met', sack: 'la_ped_met' };

// One trip: a single pickup holds every load the job still needs.
const MANY = { pack: 'army packs', letter: 'pleas for mercy', beef: 'crates of beef', sack: 'sacks of coffee' };
const loadsLeft = (S, job) => Math.max(1, job.need - (S.state.flags[job.count] || 0));
function loadName(S, item) {
  const n = JOBS[item] ? loadsLeft(S, JOBS[item]) : 1;
  return n > 1 ? `${n} ${MANY[item]}` : ITEM_NAMES[item] || item;
}

const tx = x => x * TILE + 8;
const ty = y => y * TILE + 14;
const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const flags = S => S.state.flags;

export function boot(scene) { paintWorlds(scene, WORLDS); paintArt(scene); paintFx(scene); paintScenery(scene); }

// ---------------------------------------------------------------- set up

export function create(S) {
  paintArt(S);   // already painted at boot; this is a cheap safety net
  paintFx(S);
  paintScenery(S);
  const st = S.c19 = { people: [], decor: [], stations: [], marks: [] };
  st.hudBg = S.add.rectangle(2, 17, 10, 13, 0x000000, 0.55).setOrigin(0).setDepth(100).setVisible(false);
  st.hud = txt(S, 6, 16, '', { color: '#ffd75e' }).setDepth(101);
  st.goalArrow = S.add.image(0, 0, 'c19_goal').setDepth(102).setVisible(false);
  // The scene object is reused between visits, so start from the scene's own
  // refresh each time instead of wrapping whatever was left there.
  const base = Object.getPrototypeOf(S).refresh;
  S.refresh = () => { base.call(S); refresh(S); };
}

function setHud(S, str) {
  const st = S.c19;
  st.hud.setText(str || '');
  st.hudBg.setVisible(!!str).setSize(st.hud.width + 9, 13);
}

function hudText(S) {
  const f = flags(S);
  if (f.la_carrying) return 'Carrying ' + loadName(S, f.la_carryItem);
  if (f.la_hid_met && !f.la_sparks_played) return `People heard: ${Math.min(3, f.la_news || 0)}/3`;
  for (const [item, job] of Object.entries(JOBS)) {
    if (f[JOB_STARTS[item]] && !f[job.done]) return `${job.hud}: ${f[job.count] || 0}/${job.need}`;
  }
  if (f.la_eng_met && !f.la_uncle_played) return `Views heard: ${Math.min(3, f.la_voices || 0)}/3`;
  return '';
}

function refresh(S) {
  const st = S.c19;
  if (!st || !st.c) return;
  const f = flags(S);
  setHud(S, hudText(S));
  if (st.carryImg) st.carryImg.setVisible(!!f.la_carrying);
  pickGoal(S);
}

// ---------------------------------------------------------------- areas

export function enterArea(S, id) {
  const st = S.c19;
  const area = S.area || S.world.areas[id];
  const c = area.c19;
  (st.fx || []).forEach(o => { S.tweens.killTweensOf(o); o.destroy(); });
  Object.assign(st, { id, c, people: [], decor: [], stations: [], marks: [], carryImg: null, game: null, fx: [], far: [], bunting: [] });
  if (!c) { setHud(S, ''); return; }
  const f = flags(S);

  // A load does not travel between times and places.
  if (f.la_carrying && f.la_carryArea !== id) dropLoad(S);

  const world = WORLDS[id];   // the painted place, see worlds.js
  st.scene = world ? buildWorld(S, world) : null;
  if (!world) ownGround(S, c, area);

  // Buildings, ships and props, each with its own shading and shadow.
  if (!world) for (const [key, x, y, opt] of c.decor || []) {
    if (!S.textures.exists(key)) continue;
    const img = S.add.image(tx(x) + ((opt && opt.dx) || 0), y * TILE + 16, key).setOrigin(0.5, 1);
    if (opt && opt.flat) img.zy = -5e7;   // laid on the ground: everyone walks over it
    S.layer.add(img);
    st.decor.push({ img, key, x, y, opt });
    // ships ride the swell, fires flicker
    if (/steamer|sailship/.test(key)) {
      S.tweens.add({ targets: img, y: img.y + 1, angle: { from: -0.5, to: 0.5 }, duration: 1400 + x * 37, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
    } else if (/fire/.test(key)) {
      S.tweens.add({ targets: img, scaleY: { from: 1, to: 1.06 }, duration: 260, yoyo: true, repeat: -1 });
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

  // Drop spots: a gold ring on the ground and a label over it.
  if (c.stations) {
    st.stations = c.stations.map(s => ({ ...s, x: tx(s.at[0]), y: ty(s.at[1]) }));
    for (const s of st.stations) {
      const ring = S.add.image(s.x, s.y - 3, 'c19_ring');
      ring.zy = -4e7;                     // on the ground, over the flat decor
      S.layer.add(ring);
      const label = txt(S, s.x, s.y - 24, s.name, { ox: 0.5, color: '#ffd75e', title: true }).setStroke('#120a18', 3);
      S.topLayer.add(label);
      st.marks.push({ ring, label, id: s.id });
    }
  }

  if (!world) atmosphere(S, c.theme);

  // what you carry floats over your head
  st.carryImg = S.add.image(S.px, S.py - 30, 'c19_' + (f.la_carryItem || 'pack')).setVisible(!!f.la_carrying);
  S.topLayer.add(st.carryImg);
  refresh(S);
}

// ---------------------------------------------------------------- the ground

// This chapter's own ground replaces the shared grass and stone, with its far
// mountains or hills in layers above it.
function ownGround(S, c, area) {
  const key = ground(S, c.theme, area.map, c.decor);
  S.groundKey = key;
  S.ground.setTexture(key);
  const old = S.topLayer.list.find(o => o.texture && o.texture.key === 'worldmap_top');
  if (old) old.setTexture(key + '_top');
  farLayers(S, c.theme).forEach((tx_, n) => {
    const img = S.add.image(0, 0, tx_).setOrigin(0);
    img.zy = -9e7 + n;
    S.layer.add(img);
    S.c19.far.push({ img, drag: DRAG[n] });
    S.c19.fx.push(img);
  });
}

// ---------------------------------------------------------------- the air

// Bunting strung from house to house: [left end x, right end x, height], in tiles.
const BUNTING = {
  hidalgo: [[10, 12, 10], [16, 18, 10], [26, 28, 10], [32, 34, 10], [13, 18, 17], [27, 31, 17]],
  mexico: [[8, 11, 16.5], [15, 28, 16], [32, 37, 16.5]],
  buenosaires: [[7, 9, 10], [35, 37, 10]],
  rio: [[7, 9, 13.5], [13, 15, 13.5], [19, 21, 13.5], [37, 38, 13.5]],
  panama: [],
  andes: [],
};

function atmosphere(S, theme) {
  const st = S.c19, mw = S.map.width, mh = S.map.height;
  const add = o => { st.fx.push(o); return o; };
  const top = o => { S.topLayer.add(o); return add(o); };
  (BUNTING[theme] || []).forEach(([x0, x1, y]) => {
    // posts at both ends, so a cord never hangs from nothing
    for (const x of [x0, x1]) top(S.add.rectangle(x * TILE + 8, y * TILE - 2, 2, 8, 0x5a3622).setOrigin(0.5, 0));
    const w = (x1 - x0) * TILE, n = Math.max(1, Math.round(w / 96));
    for (let i = 0; i < n; i++) {
      st.bunting.push(top(S.add.image(x0 * TILE + 8 + i * w / n, y * TILE - 3, 'c19_bunting0').setOrigin(0).setDisplaySize(w / n, 20)));
    }
  });
  // things that fall
  const fall = (key, n, ms, drift, alpha) => {
    for (let i = 0; i < n; i++) {
      const x = rand(0, mw), y = rand(-10, mh), p = top(S.add.image(x, y, key).setAlpha(alpha));
      S.tweens.add({ targets: p, x: x + drift, y: y + 160, duration: ms + rand(0, ms), repeat: -1 });
    }
  };
  if (theme === 'andes') fall('c19_flake', 60, 6000, -90, 0.85);
  if (theme === 'hidalgo' || theme === 'rio' || theme === 'mexico') fall('c19_petal', 30, 6000, 100, 1);
  if (theme === 'panama') fall('c19_drop', 80, 600, -40, 0.45);
  // things that fly across
  const fly = (key, n, ms) => {
    for (let i = 0; i < n; i++) {
      const y = rand(40, mh * 0.6), b = top(S.add.image(-30, y, key));
      S.tweens.add({ targets: b, x: mw + 30, y: y + rand(-60, 60), duration: ms + i * 2500, delay: i * 1800, repeat: -1 });
      S.tweens.add({ targets: b, scaleY: 0.5, duration: key === 'c19_gull' ? 260 : 900, yoyo: true, repeat: -1 });
    }
  };
  if (theme === 'andes') fly('c19_condor', 2, 16000);
  if (theme === 'buenosaires' || theme === 'rio') fly('c19_gull', 4, 11000);
  // smoke and steam
  const smoke = { andes: [[10, 20]], panama: [[30, 6], [14, 19]], buenosaires: [[31, 23]], rio: [[37, 5]] }[theme] || [];
  smoke.forEach(([x, y]) => {
    for (let i = 0; i < 4; i++) {
      const p = top(S.add.image(tx(x), y * TILE, 'c19_puff').setAlpha(0));
      S.tweens.add({ targets: p, y: y * TILE - 56, x: tx(x) + 22, scale: { from: 0.4, to: 1.5 }, alpha: { from: 0.7, to: 0 }, duration: 3200, delay: i * 800, repeat: -1 });
    }
  });
  // the colour of the day, over everything but the interface
  add(S.add.image(0, 0, theme === 'andes' ? 'c19_cold' : 'c19_warm').setOrigin(0).setDepth(60).setAlpha(theme === 'panama' ? 0.06 : theme === 'andes' ? 0.14 : 0.1));
}

// ---------------------------------------------------------------- acts

export function act(S, str) {
  const st = S.c19, f = flags(S);
  const [what, arg] = str.split(':');
  if (what === 'carry') {
    f.la_carrying = 1; f.la_carryItem = arg; f.la_carryArea = st.id;
    if (st.carryImg && S.textures.exists('c19_' + arg)) st.carryImg.setTexture('c19_' + arg).setVisible(true);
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
  delete f.la_carrying; delete f.la_carryItem; delete f.la_carryArea;
  if (S.c19.carryImg) S.c19.carryImg.setVisible(false);
  S.speedMul = 1;
}

// ---------------------------------------------------------------- the frame

export function update(S, time, dt) {
  const st = S.c19;
  if (!st || !st.c) return;
  if (st.scene) tickWorld(S, st.scene, time);
  depthSort(S);
  for (const l of st.far) l.img.x = Math.round(S.camX * l.drag);
  const flap = Math.floor(time / 420) % 2 ? 'c19_bunting1' : 'c19_bunting0';
  for (const b of st.bunting) if (b.texture.key !== flap) b.setTexture(flap).setDisplaySize(b.displayWidth, 20);
  if (st.game && S.overlay !== st.game.root) st.game = null;   // closed some other way
  if (st.game) return;
  const f = flags(S);
  if (st.carryImg && f.la_carrying) st.carryImg.setPosition(S.snap(S.px), S.snap(S.py - 30 + Math.sin(time / 200)));
  // the ring for the load in your hands pulses, the others stay faint
  for (const m of st.marks) {
    const mine = f.la_carrying && STATION_FOR[f.la_carryItem] === m.id;
    m.ring.setAlpha(mine ? 0.75 + 0.25 * Math.sin(time / 160) : 0.4);
    m.label.setAlpha(mine ? 1 : 0.6);
  }
  goalArrow(S, time);
  if (S.busy()) return;
  if (st.stations.length && f.la_carrying) stations(S);
}

// Draw things lower on the screen in front of things higher up, so you can
// walk behind a tent or a church tower and in front of it.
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
  const st = S.c19, f = flags(S);
  const job = JOBS[f.la_carryItem];
  if (!job) return;
  for (const s of st.stations) {
    if (s.id !== STATION_FOR[f.la_carryItem] || Math.hypot(s.x - S.px, s.y - S.py) > 24) continue;
    dropLoad(S);
    S.apply({ set: [job.done], add: { [job.count]: loadsLeft(S, job) } });
    sfx.play('phase');
    burst(S, S.sx(s.x), S.sy(s.y - 8), job.color, 12, 26);
    floatText(S, S.sx(s.x), S.sy(s.y - 30), `${job.label} (${job.need}/${job.need})`, '#ffd75e');
    S.time.delayedCall(500, () => { if (!S.busy()) S.dialog.say([{ name: job.finish[0], text: job.finish[1] }]); });
    return;
  }
}

// ---------------------------------------------------------------- minigames

const OWNERS = { sparks: 'creole', riders: 'scout', sides: 'lawyer', exports: 'british', story: 'officer', uncle: 'reporter' };
const TITLES = {
  sparks: 'The bell of Dolores', riders: 'Over the Andes', sides: 'Liberal or conservative?',
  exports: 'The export docks', story: 'From colony to republic', uncle: 'Uncle Sam goes south',
};

// The march over the pass is now the party game from minigames/party/andes.js. It keeps the old flags, so old saves still count.
const NEW = { riders: 'andes' };

function minigame(S, kind) {
  const st = S.c19;
  if ((!LEARN[kind] && !GAMES[kind]) || S.overlay) return;
  const root = S.panel(TITLES[kind] || 'Test');
  skipButton(S, root, () => finish(true));
  const g = { kind, root, over: false };
  st.game = g;
  const finish = won => {
    if (g.over) return;
    g.over = true;
    S.time.delayedCall(120, () => {
      st.game = null;
      S.closeOverlay();
      if (won) {
        S.apply({ set: ['la_' + kind + '_played'] });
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
  if (GAMES[kind] && !NEW[kind]) playGame(S, root, kind, finish);
  else playLearn(S, root, LEARN[NEW[kind] || kind], finish);
}

// ---------------------------------------------------------------- the gold arrow

// Where each quest step happens: [area, what to point at]. "what" is a
// person's id (or a list, nearest wins), a special target, or a function of
// the flags for steps that move around.
const NEWS = ['sailor', 'student', 'official'];
const VOICES = ['cuban', 'colombian', 'reader'];
const unseen = list => f => list.filter(k => !f['la_seen_' + k]);
const haul = giver => f => (f.la_carrying ? 'station' : giver);
const GOALS = {
  la_hid_met: ['hidalgo', 'hidalgo'],
  'la_news>=3': ['hidalgo', unseen(NEWS)],
  la_sparks_played: ['hidalgo', 'creole'],
  la_sparks_won: ['hidalgo', 'hidalgo'],
  la_sm_met: ['andes', 'sanmartin'],
  la_packs_done: ['andes', haul('quarter')],
  la_packs_won: ['andes', 'sanmartin'],
  la_riders_played: ['andes', 'scout'],
  la_riders_won: ['andes', 'scout'],
  la_jua_met: ['mexico', 'juarez'],
  la_letters_done: ['mexico', haul('envoy')],
  la_letters_won: ['mexico', 'juarez'],
  la_sides_played: ['mexico', 'lawyer'],
  la_sides_won: ['mexico', 'lawyer'],
  la_port_met: ['buenosaires', 'portmaster'],
  la_beef_done: ['buenosaires', haul('rancher')],
  la_beef_won: ['buenosaires', 'portmaster'],
  la_exports_played: ['buenosaires', 'british'],
  la_exports_won: ['buenosaires', 'british'],
  la_ped_met: ['rio', 'pedro2'],
  la_coffee_done: ['rio', haul('planter')],
  la_coffee_won: ['rio', 'pedro2'],
  la_story_played: ['rio', 'officer'],
  la_story_won: ['rio', 'officer'],
  la_eng_met: ['panama', 'engineer'],
  'la_voices>=3': ['panama', unseen(VOICES)],
  la_uncle_played: ['panama', 'reporter'],
  la_uncle_won: ['panama', 'engineer'],
  shards: [null, 'shard'],
  never: ['panama', 'gate'],
};

const stepKey = s => { const k = [].concat(s.done)[0]; return k.startsWith('shards>=') ? 'shards' : k; };
const goalOf = s => s && (GOALS[stepKey(s)] || s.door);

// The goal line and arrow follow the first unfinished step that happens in
// the area you are in, else the first unfinished step anywhere.
function pickGoal(S) {
  const st = S.c19;
  const steps = [];
  for (const q of S.world.quests || []) {
    if (q.start && !S.ok(q.start)) continue;
    const step = q.steps.find(x => !S.ok(x.done));
    if (step) steps.push(step);
  }
  const here = steps.find(x => (goalOf(x) || [])[0] === st.id);
  // shards are everywhere: chase them only when nothing else is left
  const pick = here || steps.find(x => stepKey(x) !== 'shards' && stepKey(x) !== 'never') || steps[0];
  if (pick) { st.goal = goalOf(pick) || null; S.goalText = pick.text; }
  else st.goal = S.state.shards >= S.need ? GOALS.never : GOALS.shards;
  if (st.goal === GOALS.shards && S.state.shards >= S.need) st.goal = GOALS.never;
  // say where a load goes while you hold one
  const f = flags(S);
  if (f.la_carrying && st.goal && typeof st.goal[1] === 'function') {
    const s = st.stations.find(x => x.id === STATION_FOR[f.la_carryItem]);
    if (s) S.goalText = `Take the load to the gold ring: ${s.name}`;
  }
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
  const st = S.c19, g = st.goal;
  if (!g) return null;
  const f = flags(S);
  const [area] = g;
  let what = g[1];
  if (typeof what === 'function') what = what(f);
  const me = { x: S.px, y: S.py };
  const near = list => list.sort((a, b) => dist(a, me) - dist(b, me))[0] || null;
  const exitSpot = to => {
    const ch = nextExit(S, st.id, to), spots = ch && S.exits && S.exits[ch];
    if (!spots || !spots.length) return null;
    const e = spots[Math.floor(spots.length / 2)];
    return { x: e.x, y: e.y, h: 6 };
  };
  if (what === 'shard') {
    const here = near((S.shards || []).filter(s => !S.state.taken[s.eid] && s.img.active !== false).map(s => ({ x: s.x, y: s.y, h: 14 })));
    if (here) return here;
    // none left here: point to the nearest area that still has one
    const left = Object.entries(S.world.areas).filter(([id, a]) => id !== st.id && a.map.some((row, y) => [...row].some((c, x) => c === '*' && !S.state.taken[`${id}:${x},${y}`])));
    return left.length ? exitSpot(left[0][0]) : null;
  }
  if (area && area !== st.id) return exitSpot(area);
  if (what === 'station') {
    const open = st.stations.filter(s => s.id === STATION_FOR[f.la_carryItem]);
    return near(open.map(s => ({ x: s.x, y: s.y, h: 18 })));
  }
  if (String(what).startsWith('door:')) return doorTarget(S, what);
  if (what === 'gate') return S.gate ? { x: S.gate.x, y: S.gate.y, h: 40 } : null;
  const names = [].concat(what);
  return near(S.npcs.filter(n => names.includes(n.def.id) && n.img.visible && n.x > -900).map(n => ({ x: n.x, y: n.y, h: 34 })));
}

function goalArrow(S, time) {
  const st = S.c19, a = st.goalArrow;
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

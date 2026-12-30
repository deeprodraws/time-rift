// Chapter 20: Civilizations in Crisis. The chapter's own gameplay.
//
// The world data (data/chapters/ch20-civilizations-in-crisis.json, made by
// tools/build_ch20_world.py) puts a "c20" block on each area. This module
// reads it and adds what makes each place play differently:
//   istanbul    1826: carry arms to Mahmud II's hidden barracks, then drill the
//               new army while the Janissaries are not looking
//   istanbul08  1908: carry Young Turk tracts to the barracks, then choose which
//               reform props up the cracking palace
//   cairo       1882: carry cotton to the Nile boat, then try to rule Egypt
//   sudan       1898: hear three people of the Mahdist state, then find the
//               odd one out
//   canton      1839: carry opium chests to Lin Zexu's yard, then run the roofs of Canton (party/canton.js)
//   beijing     1900: hear three voices of the late Qing, then match the names
// Three games are made for this chapter (games.js), three use the shared
// learning templates (src/minigames/learn/ch20.js).
//
// launch.js imports this file (world.module) and calls boot. WorldScene calls
// create, enterArea, update and act (an "act" is {mod: "..."} in the data).

import { doorTarget } from '../../core/indoor.js';
import { skipButton } from '../../core/testmode.js';
import { paintArt, gameBackdrop, paintGround, paintPlace, propsOf } from './art.js';
import { GAMES } from './games.js';
import { buildWorld, tickWorld, paintWorlds } from '../../core/worldkit.js';
import { WORLDS } from './worlds.js';
import { TILE } from '../../core/tiles.js';
import { txt, burst, floatText } from '../../core/ui.js';
import { sfx } from '../../core/sfx.js';
import { rand } from '../../core/util.js';
import { W, H } from '../../config.js';
import { playLearn } from '../../minigames/learn.js';
import { LEARN } from '../../minigames/learn/ch20.js';

const ITEM_NAMES = { arms: 'a crate of arms', tracts: 'a bundle of tracts', bale: 'a bale of cotton', chest: 'a chest of opium' };
// Each load has one place to go, a counter and a "done" flag.
const STATION_FOR = { arms: 'armory', tracts: 'barracks', bale: 'boat', chest: 'yard' };
const JOBS = {
  arms: { count: 'arms', done: 'arms_done', need: 3, color: 0x9a6a3a, label: 'Arms in the barracks',
          finish: ['Officer of the New Army', 'Three crates, and not one Janissary looked twice. Go and tell the sultan.'] },
  tracts: { count: 'tracts', done: 'tracts_done', need: 3, color: 0xf4f1e8, label: 'Tracts delivered',
            finish: ['Soldier', 'We have read every page. The barracks is with you. Tell the officer.'] },
  bale: { count: 'cotton', done: 'cotton_done', need: 3, color: 0xf1ece0, label: 'Cotton on the boat',
          finish: ['Boatman', 'Three bales, bound for Europe. The treasurer will want to know.'] },
  chest: { count: 'chests', done: 'chests_done', need: 3, color: 0x5a3a22, label: 'Chests in the yard',
           finish: ["Lin's Guard", 'Three chests, ready to be destroyed. Report to Commissioner Lin.'] },
};

// One trip: a single pickup holds every load the job still needs.
const MANY = { arms: 'crates of arms', tracts: 'bundles of tracts', bale: 'bales of cotton', chest: 'chests of opium' };
const loadsLeft = (S, job) => Math.max(1, job.need - (S.state.flags[job.count] || 0));
function loadName(S, item) {
  const n = JOBS[item] ? loadsLeft(S, JOBS[item]) : 1;
  return n > 1 ? `${n} ${MANY[item]}` : ITEM_NAMES[item] || item;
}

const tx = x => x * TILE + 8;
const ty = y => y * TILE + 14;
const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const flags = S => S.state.flags;

export function boot(scene) { paintWorlds(scene, WORLDS); paintArt(scene); }

// ---------------------------------------------------------------- set up

export function create(S) {
  paintArt(S);   // already painted at boot; this is a cheap safety net
  const st = S.c20 = { people: [], decor: [], stations: [] };
  st.hudBg = S.add.rectangle(2, 17, 10, 13, 0x000000, 0.55).setOrigin(0).setDepth(100).setVisible(false);
  st.hud = txt(S, 6, 16, '', { color: '#ffd75e' }).setDepth(101);
  st.goalArrow = S.add.image(0, 0, 'c20_goal').setDepth(102).setVisible(false);
  const orig = S.refresh.bind(S);
  S.refresh = () => { orig(); refresh(S); };
}

function setHud(S, str) {
  const st = S.c20;
  st.hud.setText(str || '');
  st.hudBg.setVisible(!!str).setSize(st.hud.width + 9, 13);
}

function visible(S, def) {
  if (def.showIf && !S.ok(def.showIf)) return false;
  if (def.hideIf && S.ok(def.hideIf)) return false;
  return true;
}

function hudText(S) {
  const f = flags(S), id = S.c20.id;
  if (f.carrying) return 'Carrying ' + loadName(S, f.carryItem);
  if (id === 'istanbul' && f.mahmud_met && !f.arms_done) return `Crates in the barracks: ${f.arms || 0}/3`;
  if (id === 'istanbul08' && f.yt_met && !f.tracts_done) return `Tracts delivered: ${f.tracts || 0}/3`;
  if (id === 'cairo' && f.abduh_met && !f.cotton_done) return `Cotton on the boat: ${f.cotton || 0}/3`;
  if (id === 'sudan' && f.khalifa_met && !f.mahdi_played) return `People heard: ${Math.min(3, f.voices || 0)}/3`;
  if (id === 'canton' && f.lin_met && !f.chests_done) return `Chests in the yard: ${f.chests || 0}/3`;
  if (id === 'beijing' && f.reformer_met && !f.names_played) return `Voices heard: ${Math.min(3, f.echoes || 0)}/3`;
  return '';
}

function refresh(S) {
  const st = S.c20;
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
  const st = S.c20;
  const area = S.area || S.world.areas[id];
  const c = area.c20;
  if (st.fx) st.fx.forEach(o => o.destroy());
  Object.assign(st, { id, c, people: [], decor: [], stations: [], rings: [], carryImg: null, game: null, fx: [], far: [], dust: [] });
  if (!c) { setHud(S, ''); return; }
  const f = flags(S);

  // A load does not travel between times and places.
  if (f.carrying && f.carryArea !== id) dropLoad(S);

  const world = WORLDS[id];   // the painted place, see worlds.js
  st.scene = world ? buildWorld(S, world) : null;
  const lights = world ? {} : ownWorld(S, id, area);

  // Buildings, boats and props, each with its own shading and shadow.
  if (!world) for (const [key, x, y, opt] of c.decor || []) {
    if (!S.textures.exists(key)) continue;
    const img = S.add.image(tx(x) + ((opt && opt.dx) || 0), y * TILE + 16, key).setOrigin(0.5, 1);
    if (opt && opt.flat) img.zy = -5e7;   // laid on the ground: everyone walks over it
    S.layer.add(img);
    st.decor.push({ img, key, x, y, opt });
    lit(S, img, lights[key]);
    // boats ride the swell (the marble boat, being marble, does not)
    if (/nileboat|junk|gunboat/.test(key)) {
      S.tweens.add({ targets: img, y: img.y + 1, angle: { from: -0.6, to: 0.6 }, duration: 1300 + x * 37, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
    }
  }

  // trees, jars, braziers and the rest, standing where the map puts them
  if (!world) for (const [key, x, y] of propsOf(area.map)) {
    const img = S.add.image(tx(x), y * TILE + 16, key).setOrigin(0.5, 1);
    S.layer.add(img);
    lit(S, img, lights[key]);
    if (/standard|palm|tent/.test(key)) S.tweens.add({ targets: img, angle: { from: -1.2, to: 1.2 }, duration: 1500 + (x % 5) * 200, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
  }
  if (!world) air(S, id);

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
      const ring = S.add.image(s.x, s.y - 2, 'c20_ring');
      ring.zy = -4e7;                    // on the ground, under everyone's feet
      S.layer.add(ring);
      S.tweens.add({ targets: ring, alpha: 0.55, duration: 800, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
      const label = txt(S, s.x, s.y - 30, 'Drop here: ' + s.name, { ox: 0.5, color: '#ffd75e' });
      S.topLayer.add(label);
      st.rings.push({ ring, label, id: s.id });
    }
  }
  showRings(S);

  // what you carry floats over your head
  st.carryImg = S.add.image(S.px, S.py - 30, 'c20_' + (f.carryItem || 'arms')).setVisible(!!f.carrying);
  S.topLayer.add(st.carryImg);
}

// This chapter's own ground and walls replace the shared ones, and three
// layers of far city stand in the evening sky.
function ownWorld(S, id, area) {
  const key = 'c20_ground_' + id;
  const { kind, lights } = paintPlace(S, id);
  paintGround(S, key, area.map, id, 0, area.c20.decor);
  paintGround(S, key + '_b', area.map, id, 1, area.c20.decor);
  S.groundKey = key;
  S.ground.setTexture(key);
  [0.6, 0.38, 0.18].forEach((drag, n) => {
    const img = S.add.image(0, -8 + n * 3, `c20_far_${kind}${n}`).setOrigin(0);
    img.zy = -9e7 + n;
    S.layer.add(img);
    S.c20.far.push({ img, drag });
  });
  return lights;
}

// A lamp or a lit window flickers; some chimneys smoke.
function lit(S, img, g) {
  const key = img.texture.key;
  if (g) {
    const glow = S.add.image(img.x + g[0], img.y - g[1], 'c20_glow').setBlendMode('ADD').setScale(g[2]);
    S.topLayer.add(glow);
    S.tweens.add({ targets: glow, alpha: 0.6, duration: 420 + (img.x % 7) * 110, yoyo: true, repeat: -1 });
  }
  if (!/home|mudhouse|brazier|chouse/.test(key)) return;
  for (let i = 0; i < 2; i++) {
    const p = S.add.image(img.x + 12, img.y - img.height + 10, 'c20_puff').setAlpha(0);
    S.topLayer.add(p);
    S.tweens.add({ targets: p, x: p.x + 24, y: p.y - 34, scale: { from: 0.4, to: 1.6 }, alpha: { from: 0.7, to: 0 }, duration: 3200, delay: i * 1600, repeat: -1 });
  }
}

// Screen-wide layers: evening light and blowing dust.
function air(S, id) {
  const st = S.c20, keep = o => { st.fx.push(o); return o; };
  keep(S.add.rectangle(0, 0, W, H, 0xffc498, 0.5).setOrigin(0).setDepth(61).setBlendMode('MULTIPLY'));
  for (let i = 0; i < 34; i++) {
    const o = keep(S.add.rectangle(rand(0, W), rand(16, H), i % 6 ? 1 : 3, 1, i % 3 ? 0xf0c888 : 0xc99a4a, 0.75).setDepth(63));
    st.dust.push({ o, vx: rand(12, 46), vy: rand(-4, 14) });
  }
  keep(S.add.image(0, 0, 'vignette').setOrigin(0).setDisplaySize(W, H).setDepth(67).setAlpha(0.8));
}

// The ring and its label show only while you carry the load that goes there.
function showRings(S) {
  const st = S.c20, f = flags(S);
  for (const r of st.rings || []) {
    const on = !!f.carrying && STATION_FOR[f.carryItem] === r.id;
    r.ring.setVisible(on); r.label.setVisible(on);
  }
}

// ---------------------------------------------------------------- acts

export function act(S, str) {
  const st = S.c20, f = flags(S);
  const [what, arg] = str.split(':');
  if (what === 'carry') {
    f.carrying = 1; f.carryItem = arg; f.carryArea = st.id;
    if (st.carryImg) st.carryImg.setTexture('c20_' + arg).setVisible(true);
    sfx.play('pickup');
    floatText(S, S.sx(S.px), S.sy(S.py - 34), 'Picked up ' + loadName(S, arg), '#ffd75e');
    setHud(S, hudText(S));
    showRings(S);
    pickGoal(S);
  } else if (what === 'game') {
    S.time.delayedCall(120, () => minigame(S, arg));
  }
}

function dropLoad(S) {
  const f = flags(S);
  delete f.carrying; delete f.carryItem; delete f.carryArea;
  if (S.c20.carryImg) S.c20.carryImg.setVisible(false);
  S.speedMul = 1;
  showRings(S);
}

// ---------------------------------------------------------------- the frame

export function update(S, time, dt) {
  const st = S.c20;
  if (!st || !st.c) return;
  if (st.scene) tickWorld(S, st.scene, time);
  depthSort(S);
  const sec = Math.min(dt, 50) / 1000;
  for (const k of st.far) k.img.x = Math.round(S.camX * k.drag);
  for (const d of st.dust) {
    d.o.x += d.vx * sec; d.o.y += (d.vy + Math.sin((time + d.vx * 90) / 400) * 8) * sec;
    if (d.o.x > W) { d.o.x = 0; d.o.y = rand(16, H); }
    if (d.o.y > H) d.o.y = 16;
  }
  if (st.game && S.overlay !== st.game.root) st.game = null;   // closed some other way
  if (st.game) return;
  const f = flags(S);
  if (st.carryImg && f.carrying) st.carryImg.setPosition(S.snap(S.px), S.snap(S.py - 30 + Math.sin(time / 200)));
  goalArrow(S, time);
  if (S.busy()) return;
  if (st.stations.length && f.carrying) stations(S);
}

// Draw things lower on the screen in front of things higher up, so you can
// walk behind a tent or a hall and in front of it.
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
  const st = S.c20, f = flags(S);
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

const OWNERS = { kettles: 'agent', reforms: 'editor', khedive: 'treasurer', mahdi: 'judge', opium: 'rpilot', names: 'examiner' };
const TITLES = {
  kettles: 'The secret army', reforms: 'The cracking palace', khedive: 'Rule Egypt',
  mahdi: 'The Mahdist state', opium: 'Rooftops of Canton', names: 'Names of the Qing',
};

function minigame(S, kind) {
  const st = S.c20;
  if (!GAMES[kind] && !LEARN[kind]) return;
  const root = S.panel(TITLES[kind] || 'Test');
  skipButton(S, root, () => finish(true));
  // a painted, darkened scene behind the cards (Rooftops of Canton paints its own)
  const bg = gameBackdrop(S, kind);
  if (bg) root.add(S.add.image(42, 48, bg).setOrigin(0));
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
  // Lin's night watch is a party game now; the old river game stays in games.js, not used
  if (kind === 'opium') playLearn(S, root, LEARN.canton, finish);
  else if (GAMES[kind]) GAMES[kind](S, root, finish);
  else playLearn(S, root, LEARN[kind], finish);
}

// ---------------------------------------------------------------- the gold arrow

// Where each quest step happens: [area, what to point at]. "what" is a
// person's id (or a list, nearest wins), a special target, or a function of
// the flags for steps that move around.
const SUDAN_VOICES = ['boat', 'nomad', 'sfarmer'];
const BEIJING_VOICES = ['qveteran', 'boxer', 'student'];
const carryGoal = giver => f => (f.carrying ? 'station' : giver);
const GOALS = {
  mahmud_met: ['istanbul', 'mahmud'],
  arms_done: ['istanbul', carryGoal('advisor')],
  arms_won: ['istanbul', 'mahmud'],
  kettles_played: ['istanbul', 'agent'],
  kettles_won: ['istanbul', 'mahmud'],
  yt_met: ['istanbul08', 'officer'],
  tracts_done: ['istanbul08', carryGoal('printer')],
  tracts_won: ['istanbul08', 'officer'],
  reforms_played: ['istanbul08', 'editor'],
  reforms_won: ['istanbul08', 'officer'],
  abduh_met: ['cairo', 'abduh'],
  cotton_done: ['cairo', carryGoal('farmer')],
  cotton_won: ['cairo', 'treasurer'],
  khedive_played: ['cairo', 'treasurer'],
  khedive_won: ['cairo', 'arabi'],
  khalifa_met: ['sudan', 'khalifa'],
  'voices>=3': ['sudan', f => SUDAN_VOICES.filter(k => !f['seen_' + k])],
  mahdi_played: ['sudan', 'judge'],
  mahdi_won: ['sudan', 'khalifa'],
  lin_met: ['canton', 'lin'],
  chests_done: ['canton', carryGoal('guard')],
  chests_won: ['canton', 'lin'],
  opium_played: ['canton', 'rpilot'],
  opium_won: ['canton', 'lin'],
  reformer_met: ['beijing', 'reformer'],
  'echoes>=3': ['beijing', f => BEIJING_VOICES.filter(k => !f['seen_' + k])],
  names_played: ['beijing', 'examiner'],
  names_won: ['beijing', 'reformer'],
  'shards>=18': [null, 'shard'],
  never: ['beijing', 'gate'],
};
const SHARDS = GOALS['shards>=18'];

const stepKey = s => [].concat(s.done)[0];
const goalOf = s => s && (GOALS[stepKey(s)] || s.door);

// The goal line and arrow follow the first unfinished step that happens in
// the area you are in, else the first unfinished step anywhere.
function pickGoal(S) {
  const st = S.c20;
  const steps = [];
  for (const q of S.world.quests || []) {
    if (q.start && !S.ok(q.start)) continue;
    const step = q.steps.find(x => !S.ok(x.done));
    if (step) steps.push(step);
  }
  const here = steps.find(x => (goalOf(x) || [])[0] === st.id);
  // shards are everywhere: chase them only when nothing else is left
  const pick = here || steps.find(x => GOALS[stepKey(x)] !== SHARDS && stepKey(x) !== 'never') || steps[0];
  if (pick) { st.goal = goalOf(pick) || null; S.goalText = pick.text; }
  else st.goal = S.state.shards >= S.need ? GOALS.never : SHARDS;
  if (st.goal === SHARDS && S.state.shards >= S.need) st.goal = GOALS.never;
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
  const st = S.c20, g = st.goal;
  if (!g) return null;
  const f = flags(S);
  const [area] = g;
  let what = g[1];
  if (typeof what === 'function') what = what(f);
  const me = { x: S.px, y: S.py };
  const near = list => list.sort((a, b) => dist(a, me) - dist(b, me))[0] || null;
  const exitTo = to => {
    const ch = nextExit(S, st.id, to), spots = ch && S.exits[ch];
    if (!spots || !spots.length) return null;
    const e = spots[Math.floor(spots.length / 2)];
    return { x: e.x, y: e.y, h: 6 };
  };
  if (what === 'shard') {
    const here = near((S.shards || []).filter(s => !S.state.taken[s.eid] && s.img.active !== false).map(s => ({ x: s.x, y: s.y, h: 14 })));
    if (here) return here;
    // none left here: point to the nearest area that still has one
    const left = Object.entries(S.world.areas).filter(([id, a]) => id !== st.id && a.map.some((row, y) => [...row].some((c, x) => c === '*' && !S.state.taken[`${id}:${x},${y}`])));
    return left.length ? exitTo(left[0][0]) : null;
  }
  if (area && area !== st.id) return exitTo(area);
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
  const st = S.c20, a = st.goalArrow;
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

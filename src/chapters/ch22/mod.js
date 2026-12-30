// Chapter 22: Descent into the Abyss (World War I). The chapter's own gameplay.
//
// The world data (data/chapters/ch22-world-war-one.json, made by
// tools/build_ch22_world.py) puts a "c22" block on each area. This module adds
// what makes each place play differently:
//   (ground, walls, weather in world.js, the three new games in games.js)
//   sarajevo  1914: hear the pressures, sort the alliances, carry the news
//   front     1916: carry supplies to the dugout, then a trench quiz
//   home      1917: carry shells to the rail wagon, run the home front
//   paris     1919: hear the peacemakers and petitioners, match them
//   bombay    1919: carry homespun to Gandhi's ground, order the story
//   cairo     1919: hear the grievances, sail the Nile of new nations
// All six games are learning games (src/minigames/learn/ch22.js).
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
import { LEARN } from '../../minigames/learn/ch22.js';
import { playGame, GAMES } from './games.js';
import { build } from './world.js';
import { buildWorld, tickWorld, paintWorlds } from '../../core/worldkit.js';
import { WORLDS } from './worlds.js';

const ITEM_NAMES = { news: 'a bundle of newspapers', supply: 'a supply crate', shell: 'an artillery shell', cloth: 'homespun cloth' };
// Each load has one place to go, a counter and a "done" flag.
const STATION_FOR = { news: 'train', supply: 'dugout', shell: 'wagon', cloth: 'ground' };
const JOBS = {
  news: { count: 'c22_news_n', done: 'c22_news_done', need: 3, color: 0xe8e0cc, label: 'News on the train',
          finish: ['Newspaper Editor', 'All three bundles are on the train. Come back and see me.'] },
  supply: { count: 'c22_supply_n', done: 'c22_supply_done', need: 3, color: 0x8aa86a, label: 'Supplies in the dugout',
            finish: ['British Sergeant', 'Three crates, safe underground. Come and have a word.'] },
  shell: { count: 'c22_shell_n', done: 'c22_shell_done', need: 3, color: 0xe8b84a, label: 'Shells on the wagon',
           finish: ['Munitions Worker', 'The wagon is loaded. Come back to my bench.'] },
  cloth: { count: 'c22_cloth_n', done: 'c22_cloth_done', need: 3, color: 0xf4eedc, label: 'Homespun delivered',
           finish: ['Gandhi', 'Three bundles of our own cloth. Come, sit with me.'] },
};
// One trip: a single pickup holds every load the job still needs.
const MANY = { news: 'bundles of newspapers', supply: 'supply crates', shell: 'artillery shells', cloth: 'bundles of homespun cloth' };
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
  const st = S.c22 = { people: [], decor: [], stations: [] };
  st.hudBg = S.add.rectangle(2, 17, 10, 13, 0x000000, 0.55).setOrigin(0).setDepth(100).setVisible(false);
  st.hud = txt(S, 6, 16, '', { color: '#ffd75e' }).setDepth(101);
  st.goalArrow = S.add.image(0, 0, 'c22_goal').setDepth(102).setVisible(false);
  const orig = S.refresh.bind(S);
  S.refresh = () => { orig(); refresh(S); };
}

function setHud(S, str) {
  const st = S.c22;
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
  for (const h of HUD) {
    if (f[h[0]] && !f[h[1]]) return `${h[3]}: ${Math.min(3, f[h[2]] || 0)}/3`;
  }
  return '';
}

// [shown after, hidden after, counter, label]
const HUD = [
  ['c22_ed_met', 'sides_played', 'c22_causes', 'Pressures heard'],
  ['c22_news_job', 'c22_news_done', 'c22_news_n', 'Bundles on the train'],
  ['c22_wf_met', 'c22_supply_done', 'c22_supply_n', 'Crates in the dugout'],
  ['c22_home_met', 'c22_shell_done', 'c22_shell_n', 'Shells loaded'],
  ['c22_paris_met', 'c22_three_done', 'c22_three', 'Peacemakers heard'],
  ['peace_played', 'c22_paris_done', 'c22_pet', 'Petitioners heard'],
  ['c22_gandhi_met', 'c22_cloth_done', 'c22_cloth_n', 'Cloth delivered'],
  ['c22_cairo_met', 'nile_played', 'c22_griev', 'Grievances heard'],
];

function refresh(S) {
  const st = S.c22;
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
  const st = S.c22;
  const area = S.area || S.world.areas[id];
  const c = area.c22;
  Object.assign(st, { id, c, people: [], decor: [], stations: [], carryImg: null, game: null });
  (st.screen || []).forEach(o => o.destroy());
  st.screen = [];
  if (!c) { setHud(S, ''); return; }
  const world = WORLDS[id];   // the painted place, see worlds.js
  st.screen = build(S, id, c, !!world);
  st.scene = world ? buildWorld(S, world) : null;
  const f = flags(S);

  // A load does not travel between times and places.
  if (f.carrying && f.carryArea !== id) dropLoad(S);

  // Buildings and props. Flat things lie on the ground.
  if (!world) for (const [key, x, y, opt] of c.decor || []) {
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
    const npc = { def, img, mark, x, y, home: { x, y }, wait: rand(500, 2500), goal: null, t: 0, sh: S.shadow(x, y) };
    img.setInteractive({ useHandCursor: true }).on('pointerdown', () => { if (S.near(npc, 34)) S.talk(npc); });
    S.npcs.push(npc);
    st.people.push(npc);
    S.layer.add(img);
    S.topLayer.add(mark);
  }

  if (c.stations) st.stations = c.stations.map(s => ({ ...s, x: tx(s.at[0]), y: ty(s.at[1]) }));

  // what you carry floats over your head
  st.carryImg = S.add.image(S.px, S.py - 30, 'c22_' + (f.carryItem || 'news')).setVisible(!!f.carrying);
  S.topLayer.add(st.carryImg);
}

// ---------------------------------------------------------------- acts

export function act(S, str) {
  const st = S.c22, f = flags(S);
  const [what, arg] = str.split(':');
  if (what === 'carry') {
    f.carrying = 1; f.carryItem = arg; f.carryArea = st.id;
    if (st.carryImg) st.carryImg.setTexture('c22_' + arg).setVisible(true);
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
  if (S.c22.carryImg) S.c22.carryImg.setVisible(false);
  S.speedMul = 1;
}

// ---------------------------------------------------------------- the frame

export function update(S, time, dt) {
  const st = S.c22;
  if (!st || !st.c) return;
  if (st.scene) tickWorld(S, st.scene, time);
  depthSort(S);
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
  const st = S.c22, f = flags(S);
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

const OWNERS = { sides: 'diplomat', trench: 'french', home: 'minister', peace: 'envoy', raj: 'lawyer', nile: 'zaghlul', mapcut: 'arabofficer' };
const TITLES = { sides: 'Two alliances', trench: 'Taxis of Paris', home: 'Run the home front', peace: 'Who wanted what?', raj: 'India rises', nile: 'Three roads to freedom', mapcut: 'The Map Cutters' };

function minigame(S, kind) {
  const st = S.c22;
  if (!LEARN[kind] && !GAMES[kind]) return;
  const root = S.panel(TITLES[kind] || 'Test');
  skipButton(S, root, () => finish(true));
  // a painted scene inside the panel, above its plain fill and under its title
  root.addAt(S.add.image(42, 26, 'c22_bg_' + (kind === 'mapcut' ? 'nile' : kind)).setOrigin(0), 2);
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
  // The French runner's story is a party game now; the old one is kept but not used
  if (kind === 'trench') playLearn(S, root, LEARN.taxi, finish);
  else if (GAMES[kind]) playGame(S, root, kind, finish);
  else playLearn(S, root, LEARN[kind], finish);
}

// ---------------------------------------------------------------- the gold arrow

// Where each quest step happens: [area, what to point at]. "what" is a
// person's id (or a list, nearest wins), a special target, or a function of
// the flags for steps that move around.
const unseen = list => f => list.filter(k => !f['seen_' + k]);
const load = (kind, giver) => f => (f.carrying ? 'station' : giver);
const GOALS = {
  c22_ed_met: ['sarajevo', 'editor'],
  'c22_causes>=3': ['sarajevo', unseen(['admiral', 'worker', 'clerk'])],
  sides_played: ['sarajevo', 'diplomat'],
  c22_news_job: ['sarajevo', 'editor'],
  c22_news_done: ['sarajevo', load('news', 'student')],
  c22_sar_done: ['sarajevo', 'editor'],
  c22_wf_met: ['front', 'sergeant'],
  c22_supply_done: ['front', load('supply', 'quarter')],
  trench_played: ['front', 'french'],
  c22_wf_done: ['front', 'sergeant'],
  c22_home_met: ['home', 'munitions'],
  c22_shell_done: ['home', load('shell', 'union')],
  home_played: ['home', 'minister'],
  c22_home_done: ['home', 'munitions'],
  c22_paris_met: ['paris', 'envoy'],
  'c22_three>=3': ['paris', unseen(['wilson', 'clemenceau', 'lloyd'])],
  peace_played: ['paris', 'envoy'],
  'c22_pet>=3': ['paris', unseen(['feisal', 'ho', 'china'])],
  c22_paris_done: ['paris', 'envoy'],
  c22_gandhi_met: ['bombay', 'gandhi'],
  c22_cloth_done: ['bombay', load('cloth', 'spinner')],
  raj_played: ['bombay', 'lawyer'],
  c22_raj_done: ['bombay', 'gandhi'],
  c22_cairo_met: ['cairo', 'hamida'],
  'c22_griev>=3': ['cairo', unseen(['fellah', 'baker', 'journalist'])],
  nile_played: ['cairo', 'zaghlul'],
  c22_cairo_done: ['cairo', 'hamida'],
  mapcut_played: ['cairo', 'arabofficer'],
  mapcut_won: ['cairo', 'arabofficer'],
  'shards>=18': [null, 'shard'],
  never: ['cairo', 'gate'],
};

const stepKey = s => [].concat(s.done)[0];
const goalOf = s => s && (GOALS[stepKey(s)] || s.door);

// The goal line and arrow follow the first unfinished step that happens in
// the area you are in, else the first unfinished step anywhere.
function pickGoal(S) {
  const st = S.c22;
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
  const st = S.c22, g = st.goal;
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
  const st = S.c22, a = st.goalArrow;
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

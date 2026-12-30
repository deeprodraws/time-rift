// Chapter 26: Western Society and Eastern Europe in the Decades of the Cold War.
// The chapter's own gameplay.
//
// The world data (data/chapters/ch26-cold-war-west-east.json, made by
// tools/build_ch26_world.py) puts a "c26" block on each area. This module adds
// what makes each place play differently:
//   (ground, walls, light and weather in world.js, the two new games in
//    games.js, the three co-op quests in missions.js)
//   ruins    1945: hear the hungry and the homeless, rebuild the rail bridge (co-op)
//   berlin   1948: hear how Europe split, sort the two camps, run the airlift (co-op)
//   boom     1950s: hear the welfare state, work the Common Market border
//   protest  1960s: hear the marchers, match the causes
//   wall     1961: hear the neighbors, run the state plan, queue for goods (co-op)
//   moscow   1957: hear the thaw, order the years, launch Sputnik
// The learning games are in src/minigames/learn/ch26.js.
//
import { doorTarget } from '../../core/indoor.js';
import { skipButton } from '../../core/testmode.js';
import { paintArt } from './art.js';
import { TILE } from '../../core/tiles.js';
import { txt } from '../../core/ui.js';
import { rand } from '../../core/util.js';
import { W, H } from '../../config.js';
import { playLearn } from '../../minigames/learn.js';
import { LEARN } from '../../minigames/learn/ch26.js';
import { playGame, GAMES } from './games.js';
import { build } from './world.js';
import { setupMissions, missionEnter, missionAct, missionUpdate, missionHud, missionGoal } from './missions.js';

const tx = x => x * TILE + 8;
const ty = y => y * TILE + 14;
const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const flags = S => S.state.flags;

export function boot(scene) { paintArt(scene); }

// ---------------------------------------------------------------- set up

export function create(S) {
  paintArt(S);   // already painted at boot; this is a cheap safety net
  const st = S.c26 = { people: [], decor: [], stations: [], screen: [] };
  st.hudBg = S.add.rectangle(2, 17, 10, 13, 0x000000, 0.55).setOrigin(0).setDepth(100).setVisible(false);
  st.hud = txt(S, 6, 16, '', { color: '#ffd75e' }).setDepth(101);
  st.goalArrow = S.add.image(0, 0, 'c26_goal').setDepth(102).setVisible(false);
  setupMissions(S);
  const orig = S.refresh.bind(S);
  S.refresh = () => { orig(); refresh(S); };
}

function setHud(S, str) {
  const st = S.c26;
  st.hud.setText(str || '');
  st.hudBg.setVisible(!!str).setSize(st.hud.width + 9, 13);
}

function visible(S, def) {
  if (def.showIf && !S.ok(def.showIf)) return false;
  if (def.hideIf && S.ok(def.hideIf)) return false;
  return true;
}

// [shown after, hidden after, counter, label]
const HUD = [
  ['c26_ruin_met', 'c26_ruin>=3', 'c26_ruin', 'People heard'],
  ['c26_ber_met', 'c26_ber>=3', 'c26_ber', 'People heard'],
  ['c26_boom_met', 'c26_boom>=3', 'c26_boom', 'People heard'],
  ['c26_pro_met', 'c26_pro>=3', 'c26_pro', 'Protesters heard'],
  ['c26_wall_met', 'c26_wall>=3', 'c26_wall', 'Neighbors heard'],
  ['c26_mos_met', 'c26_mos>=3', 'c26_mos', 'Muscovites heard'],
];
const AREA_OF = { c26_ruin: 'ruins', c26_ber: 'berlin', c26_boom: 'boom', c26_pro: 'protest', c26_wall: 'wall', c26_mos: 'moscow' };

function hudText(S) {
  const f = flags(S);
  if (f.carrying && f.carryItem === 'crate') return 'Carrying a crate of flour to the depot';
  const m = missionHud(S);
  if (m) return m;
  for (const h of HUD) {
    if (S.ok(h[0]) && !S.ok(h[1]) && AREA_OF[h[2]] === S.c26.id) return `${h[3]}: ${Math.min(3, f[h[2]] || 0)}/3`;
  }
  return '';
}

function refresh(S) {
  const st = S.c26;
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
  const st = S.c26;
  const area = S.area || S.world.areas[id];
  const c = area.c26;
  (st.screen || []).forEach(o => { if (o && o.destroy) o.destroy(); });
  if (st.waitBar) st.waitBar = null;
  Object.assign(st, { id, c, people: [], decor: [], stations: [], carryImg: null, game: null, screen: [], mx: null });
  if (!c) { setHud(S, ''); return; }
  st.screen = build(S, id, c);
  const f = flags(S);

  // A crate does not travel between times and places.
  if (f.carrying && f.carryArea !== id) dropLoad(S);

  // Buildings and props. Flat things lie on the ground.
  for (const [key, x, y, opt] of c.decor || []) {
    const img = S.add.image(tx(x) + ((opt && opt.dx) || 0), y * TILE + 16, key).setOrigin(0.5, 1);
    if (opt && opt.flat) img.zy = -5e7;   // everyone walks over it
    S.layer.add(img);
    st.decor.push({ img, key, x, y, opt });
  }

  // People and fixtures, made exactly like the ones WorldScene makes from the map.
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
  st.carryImg = S.add.image(S.px, S.py - 30, 'c26_crate').setVisible(!!f.carrying);
  S.topLayer.add(st.carryImg);
  st.screen.push(st.carryImg);

  missionEnter(S, id);
}

// ---------------------------------------------------------------- acts

export function act(S, str) {
  const [what, arg, more] = str.split(':');
  if (what === 'coop') missionAct(S, arg, more);
  else if (what === 'game') S.time.delayedCall(120, () => minigame(S, arg));
  setHud(S, hudText(S));
  pickGoal(S);
}

function dropLoad(S) {
  const f = flags(S);
  delete f.carrying; delete f.carryItem; delete f.carryArea;
  if (S.c26.carryImg) S.c26.carryImg.setVisible(false);
}

// ---------------------------------------------------------------- the frame

export function update(S, time, dt) {
  const st = S.c26;
  if (!st || !st.c) return;
  depthSort(S);
  if (st.game && S.overlay !== st.game.root) st.game = null;   // closed some other way
  if (st.game) return;
  const f = flags(S);
  if (st.carryImg && f.carrying) st.carryImg.setPosition(S.snap(S.px), S.snap(S.py - 30 + Math.sin(time / 200)));
  missionUpdate(S, time, dt);
  st.hudT = (st.hudT || 0) - dt;
  if (st.hudT <= 0) { st.hudT = 400; setHud(S, hudText(S)); }   // co-op values change on their own
  goalArrow(S, time);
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

// ---------------------------------------------------------------- minigames

const OWNERS = { bloc: 'mapper', tariff: 'customs', rights: 'books', plan: 'eplanner', thaw: 'archivist', sputnik: 'engineer', berlin: 'catcher' };
const TITLES = { bloc: 'Save the City', tariff: 'The Common Market', rights: 'Who stood for what?', plan: 'The state plan', thaw: 'Put the years in order', sputnik: 'Launch Sputnik', berlin: 'Jump to Freedom' };

function minigame(S, kind) {
  const st = S.c26;
  const learn = LEARN[{ bloc: 'airlift' }[kind] || kind];       // the map game is Save the City now; saves still say bloc_played
  if (!learn && !GAMES[kind]) return;
  const root = S.panel(TITLES[kind] || 'Test');
  skipButton(S, root, () => finish(true));
  // a painted scene inside the panel, above its plain fill and under its title
  if (S.textures.exists('c26_bg_' + kind)) root.addAt(S.add.image(42, 26, 'c26_bg_' + kind).setOrigin(0), 2);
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
const unseen = list => f => list.filter(k => !f['seen_' + k]);
const mission = key => (f, S) => missionGoal(S, key);
const GOALS = {
  c26_ruin_met: ['ruins', 'officer'],
  'c26_ruin>=3': ['ruins', unseen(['refugee', 'mother', 'railman'])],
  c26_bridge_done: ['ruins', mission('bridge')],
  c26_ruin_done: ['ruins', 'officer'],
  c26_ber_met: ['berlin', 'pilot'],
  'c26_ber>=3': ['berlin', unseen(['diplomat', 'marshall', 'banker'])],
  bloc_played: ['berlin', 'mapper'],
  c26_air_done: ['berlin', mission('airlift')],
  c26_ber_done: ['berlin', 'pilot'],
  c26_boom_met: ['boom', 'mayor'],
  'c26_boom>=3': ['boom', unseen(['nurse', 'planner', 'parent'])],
  tariff_played: ['boom', 'customs'],
  c26_boom_done: ['boom', 'mayor'],
  c26_pro_met: ['protest', 'leader'],
  'c26_pro>=3': ['protest', unseen(['marcher', 'feminist', 'antiwar'])],
  rights_played: ['protest', 'books'],
  c26_pro_done: ['protest', 'leader'],
  c26_wall_met: ['wall', 'teacher'],
  'c26_wall>=3': ['wall', unseen(['striker', 'hungarian', 'party'])],
  plan_played: ['wall', 'eplanner'],
  c26_queue_done: ['wall', mission('queue')],
  c26_wall_done: ['wall', 'teacher'],
  berlin_played: ['wall', 'catcher'],
  berlin_won: ['wall', 'catcher'],
  c26_mos_met: ['moscow', 'engineer'],
  'c26_mos>=3': ['moscow', unseen(['speech', 'writer', 'doctor'])],
  thaw_played: ['moscow', 'archivist'],
  sputnik_played: ['moscow', 'engineer'],
  c26_mos_done: ['moscow', 'engineer'],
  'shards>=18': [null, 'shard'],
  never: ['moscow', 'gate'],
};

const stepKey = s => [].concat(s.done)[0];
const goalOf = s => s && (GOALS[stepKey(s)] || s.door);

// The goal line and arrow follow the first unfinished step that happens in
// the area you are in, else the first unfinished step anywhere.
function pickGoal(S) {
  const st = S.c26;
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

// How many doorways each area is from area "from".
function hopsFrom(S, from) {
  const A = S.world.areas, d = { [from]: 0 }, queue = [from];
  while (queue.length) {
    const a = queue.shift();
    for (const e of Object.values(A[a].exits || {})) if (!(e.to in d)) { d[e.to] = d[a] + 1; queue.push(e.to); }
  }
  return d;
}

// The spot to point at, in world pixels: feet (x, y) and how tall it is (h).
export function goalTarget(S) {
  const st = S.c26, g = st.goal;
  if (!g) return null;
  const f = flags(S);
  const [area] = g;
  let what = g[1];
  const me = { x: S.px, y: S.py };
  const near = list => list.sort((a, b) => dist(a, me) - dist(b, me))[0] || null;
  if (area && area !== st.id) {
    const ch = nextExit(S, st.id, area), spots = ch && S.exits[ch];
    if (!spots || !spots.length) return null;
    const e = spots[Math.floor(spots.length / 2)];
    return { x: e.x, y: e.y, h: 6 };
  }
  if (typeof what === 'function') what = what(f, S);
  if (what === 'shard') {
    const here = near((S.shards || []).filter(s => !S.state.taken[s.eid] && s.img.active !== false).map(s => ({ x: s.x, y: s.y, h: 14 })));
    if (here) return here;
    // none left here: point to the nearest area that still has one
    const left = Object.entries(S.world.areas).filter(([id, a]) => id !== st.id && a.map.some((row, y) => [...row].some((c, x) => c === '*' && !S.state.taken[`${id}:${x},${y}`])));
    if (!left.length) return null;
    const hops = hopsFrom(S, st.id);
    left.sort((a, b) => (hops[a[0]] ?? 99) - (hops[b[0]] ?? 99));
    const ch = nextExit(S, st.id, left[0][0]), spots = ch && S.exits[ch];
    return spots && spots.length ? { x: spots[Math.floor(spots.length / 2)].x, y: spots[Math.floor(spots.length / 2)].y, h: 6 } : null;
  }
  if (what === 'station') return near(st.stations.filter(s => s.id === 'depot').map(s => ({ x: s.x, y: s.y, h: 18 })));
  if (String(what).startsWith('door:')) return doorTarget(S, what);
  if (what === 'gate') return S.gate ? { x: S.gate.x, y: S.gate.y, h: 40 } : null;
  if (typeof what === 'string' && what.startsWith('line:')) {
    const shop = st.people.find(n => n.def.id === 'shop' + (+what.slice(5) + 1));
    return shop ? { x: shop.x + 59, y: shop.y + 4, h: 30 } : null;
  }
  const names = [].concat(what);
  return near(S.npcs.filter(n => names.includes(n.def.id) && n.img.visible && n.x > -900).map(n => ({ x: n.x, y: n.y, h: 34 })));
}

function goalArrow(S, time) {
  const st = S.c26, a = st.goalArrow;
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

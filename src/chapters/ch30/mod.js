// Chapter 30: Power, Politics, and Conflict in World History, 1990 to the
// present. The chapter's own gameplay.
//
// The world data (data/chapters/ch30-power-conflict.json, made by
// tools/build_ch30_world.py) puts a "c30" block on each area. This module adds
// what makes each place play differently:
//   (ground, walls, lights in world.js, the three new games in games.js,
//    the three co-op quests in coop30.js)
//   summit     Paris, 2016: the climate summit, the hub with four doors
//   berlin     Berlin, 1989: the bloc changes, the Wall comes down (co-op)
//   moscow     Moscow, 1990 and 1991: the first McDonald's (co-op), the coup
//   guatemala  Guatemala City, 1998: the stories sent abroad (co-op), Gerardi
//   newyork    New York, 2001 to 2008: September 11, the wars, the recession
// At the end the delegates sign at the summit table.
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
import { LEARN } from '../../minigames/learn/ch30.js';
import { playGame, GAMES } from './games.js';
import { build, NIGHT } from './world.js';
import { updateChart } from './chart.js';
import * as coop from './coop30.js';

const tx = x => x * TILE + 8;
const ty = y => y * TILE + 14;
const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const flags = S => S.state.flags;

export function boot(scene) { paintArt(scene); }

// ---------------------------------------------------------------- set up

export function create(S) {
  paintArt(S);   // already painted at boot; this is a cheap safety net
  const st = S.c30 = { people: [], decor: [] };
  st.hudBg = S.add.rectangle(2, 17, 10, 13, 0x000000, 0.55).setOrigin(0).setDepth(100).setVisible(false);
  st.hud = txt(S, 6, 16, '', { color: '#ffd75e' }).setDepth(101);
  st.goalArrow = S.add.image(0, 0, 'c30_goal').setDepth(102).setVisible(false);
  const orig = S.refresh.bind(S);
  S.refresh = () => { orig(); refresh(S); };
  coop.create(S);
}

function setHud(S, str) {
  const st = S.c30;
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
  const c = coop.hud(S);
  if (c) return c;
  for (const [after, until, counter, label, need] of HUD) {
    if (f[after] && !S.ok(until)) return `${label}: ${Math.min(need, f[counter] || 0)}/${need}`;
  }
  return '';
}

// [shown after, hidden once, counter, label, how many]
const HUD = [
  ['c30_chair_met', 'c30_delegates>=2', 'c30_delegates', 'Delegates heard', 2],
  ['c30_be_met', 'c30_bloc_voices>=3', 'c30_bloc_voices', 'Visitors heard', 3],
  ['c30_mo_met', 'c30_mo_voices>=2', 'c30_mo_voices', 'Muscovites heard', 2],
  ['c30_ny_met', 'c30_ny_voices>=3', 'c30_ny_voices', 'New Yorkers heard', 3],
];

function refresh(S) {
  const st = S.c30;
  if (!st || !st.c) return;
  for (const n of st.people) {
    const on = visible(S, n.def);
    if (!on) { n.x = n.y = -999; n.mark.setVisible(false); }
    else if (n.x === -999) { n.x = n.home.x; n.y = n.home.y; }
    n.img.setVisible(on).setPosition(Math.round(n.x), Math.round(n.y));
    if (n.sh) n.sh.setVisible(on).setPosition(Math.round(n.x), Math.round(n.y) - 1);
  }
  // props that come and go: the open Wall, the tanks and crowds of the coup, the candles
  for (const d of st.decor) if (d.opt && d.opt.if) d.img.setVisible(S.ok(d.opt.if));
  coop.refresh(S);
  setHud(S, hudText(S));
  pickGoal(S);
}

// ---------------------------------------------------------------- areas

export function enterArea(S, id) {
  const st = S.c30;
  const area = S.area || S.world.areas[id];
  const c = area.c30;
  Object.assign(st, { id, c, people: [], decor: [], game: null });
  (st.screen || []).forEach(o => o.destroy());
  st.screen = [];
  if (!c) { setHud(S, ''); coop.enter(S, id, null); if (S.playerSh) S.playerSh.setTexture('shadow').setOrigin(0.5); return; }
  st.screen = build(S, id, c);
  if (S.playerSh) S.playerSh.setTexture('c30_pshadow').setOrigin(7 / 30, 4 / 14);   // long shadow away from the light

  // Buildings and props. Flat things lie on the ground.
  for (const [key, x, y, opt] of c.decor || []) {
    const img = S.add.image(tx(x) + ((opt && opt.dx) || 0), y * TILE + 16, key).setOrigin(0.5, 1);
    if (opt && opt.flat) img.zy = -5e7;   // everyone walks over it
    if (S.textures.exists(key) && !S.textures.exists(key + '_u') && !/candles/.test(key)) img.setTint(NIGHT[id]);   // night falls on things, not on people
    if (opt && opt.if) img.setVisible(S.ok(opt.if));
    S.layer.add(img);
    st.decor.push({ img, key, x, y, opt });
  }

  // People, made exactly like the ones WorldScene makes from the map.
  for (const def of c.people || []) {
    const x = tx(def.at[0]), y = ty(def.at[1]);
    const img = S.add.image(x, y, S.textures.exists(def.sprite) ? def.sprite : 'healer').setOrigin(0.5, 1);
    const mark = txt(S, x, y - 34, '!', { ox: 0.5, color: '#ffd75e', title: true });
    const npc = { def, img, mark, x, y, home: { x, y }, wait: rand(500, 2500), goal: null, t: 0, sh: S.shadow(x, y, 'c30_pshadow').setOrigin(7 / 30, 4 / 14) };
    img.setInteractive({ useHandCursor: true }).on('pointerdown', () => { if (S.near(npc, 34)) S.talk(npc); });
    S.npcs.push(npc);
    st.people.push(npc);
    S.layer.add(img);
    S.topLayer.add(mark);
  }

  coop.enter(S, id, c);
}

// ---------------------------------------------------------------- acts

export function act(S, str) {
  const [what, arg] = str.split(':');
  if (what === 'game') S.time.delayedCall(120, () => minigame(S, arg));
}

// ---------------------------------------------------------------- the frame

export function update(S, time, dt) {
  const st = S.c30;
  if (!st || !st.c) return;
  depthSort(S);
  updateChart(S, time);
  if (st.game && S.overlay !== st.game.root) st.game = null;   // closed some other way
  if (st.game) return;
  goalArrow(S, time);
  coop.update(S, time, dt);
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

// ---------------------------------------------------------------- minigames

const OWNERS = { bloc: 'berliner', square: 'yeltsin', vote: 'voter', chains: 'visitor', dike: 'dutch', table: 'chair', moscow: 'manager', oil: 'captain' };
const TITLES = { bloc: 'Eastern Europe, 1989', square: 'Hold the square', vote: 'New democracies', chains: 'What led to what', dike: 'Hold back the sea', table: 'The summit table', moscow: 'First Burger in Moscow', oil: 'Black Tide' };

function minigame(S, kind) {
  const st = S.c30;
  if (!LEARN[kind] && !GAMES[kind]) return;
  const root = S.panel(TITLES[kind] || 'Test');
  skipButton(S, root, () => finish(true));
  // a painted scene inside the panel, above its plain fill and under its title
  if (S.textures.exists('c30_bg_' + kind)) root.addAt(S.add.image(42, 26, 'c30_bg_' + kind).setOrigin(0), 2);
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
  else playLearn(S, root, LEARN[kind], finish);
}

// ---------------------------------------------------------------- the gold arrow

// Where each quest step happens: [area, what to point at]. "what" is a
// person's id (or a list, nearest wins), a special target, or a function of
// the flags for steps that move around.
const unseen = pairs => f => pairs.filter(([, k]) => !f['seen_' + k]).map(([id]) => id);
const job = (flag, giver, mission) => f => (f[flag] ? 'coop:' + mission : giver);
const GOALS = {
  c30_chair_met: ['summit', 'chair'],
  'c30_delegates>=2': ['summit', unseen([['scientist', 'sci'], ['island', 'island']])],
  c30_summit_done: ['summit', 'chair'],
  c30_be_met: ['berlin', 'berliner'],
  'c30_bloc_voices>=3': ['berlin', unseen([['pole', 'pole'], ['hungarian', 'hun'], ['czech', 'czech'], ['bulgarian', 'bul']])],
  bloc_played: ['berlin', 'berliner'],
  c30_wall_done: ['berlin', job('c30_wall_job', 'berliner', 'c30_wall')],
  c30_berlin_done: ['berlin', 'berliner'],
  c30_mo_met: ['moscow', 'gorbachev'],
  'c30_mo_voices>=2': ['moscow', unseen([['farmer', 'farmer'], ['economist', 'econ']])],
  c30_burger_done: ['moscow', job('c30_burger_job', 'cook', 'c30_burger')],
  c30_coup_job: ['moscow', 'gorbachev'],
  square_played: ['moscow', 'yeltsin'],
  c30_moscow_done: ['moscow', 'yeltsin'],
  moscow_played: ['moscow', 'manager'],
  moscow_won: ['moscow', 'manager'],
  c30_gt_met: ['guatemala', 'activist'],
  c30_report_done: ['guatemala', job('c30_report_job', 'activist', 'c30_report')],
  vote_played: ['guatemala', 'voter'],
  c30_gerardi_heard: ['guatemala', 'gerardi'],
  c30_guate_done: ['guatemala', 'activist'],
  c30_ny_met: ['newyork', 'neighbor'],
  'c30_ny_voices>=3': ['newyork', unseen([['firefighter', 'fire'], ['veteran', 'vet'], ['protester', 'march'], ['banker', 'bank'], ['jobless', 'job']])],
  chains_played: ['newyork', f => (f.c30_ny_heard ? 'visitor' : 'neighbor')],
  c30_ny_done: ['newyork', 'neighbor'],
  oil_played: ['newyork', 'captain'],
  oil_won: ['newyork', 'captain'],
  dike_played: ['summit', 'dutch'],
  table_played: ['summit', 'chair'],
  c30_final: ['summit', 'chair'],
  'shards>=18': [null, 'shard'],
  never: ['summit', 'gate'],
};

const stepKey = s => [].concat(s.done)[0];
const goalOf = s => s && (GOALS[stepKey(s)] || s.door);

// The goal line and arrow follow the first unfinished step that happens in
// the area you are in, else the first unfinished step anywhere.
function pickGoal(S) {
  const st = S.c30;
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
  const st = S.c30, g = st.goal;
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
  if (String(what).startsWith('door:')) return doorTarget(S, what);
  if (what === 'gate') return S.gate ? { x: S.gate.x, y: S.gate.y, h: 40 } : null;
  if (typeof what === 'string' && what.startsWith('coop:')) return coop.target(S, what.slice(5));
  const names = [].concat(what);
  return near(S.npcs.filter(n => names.includes(n.def.id) && n.img.visible && n.x > -900).map(n => ({ x: n.x, y: n.y, h: 34 })));
}

function goalArrow(S, time) {
  const st = S.c30, a = st.goalArrow;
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

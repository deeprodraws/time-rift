// Chapter 27: Latin America, Revolution and Reaction into the Twenty-First
// Century. The chapter's own gameplay.
//
// The world data (data/chapters/ch27-latin-america.json, made by
// tools/build_ch27_world.py) puts a "c27" block on each area. This module adds
// what makes each place play differently:
//   (ground, walls, weather in world.js, the four new games in games.js,
//    the three co-op quests in coop27.js)
//   plaza     Mexico City, 2000: hear three voices, carry paint to the scaffold
//   coast     Guatemala, 1953: the coffee market, stake out unused land, land reform
//   cuba      Cuba, 1959: rebels in the hills, posters (co-op), a new school (co-op)
//   santiago  Chile, 1973: three worried voices, the radio, the pendulum
//   favela    Rio, the 2000s: bring water up the hill (co-op), many voices
// At the end the muralist's wall is painted with what you learned.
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
import { LEARN } from '../../minigames/learn/ch27.js';
import { playGame, GAMES } from './games.js';
import { build } from './world.js';
import * as coop from './coop27.js';

const ITEM_NAMES = { paint: 'a pot of paint', stake: 'a boundary stake' };
// Each load has one place to go, a counter and a "done" flag.
const STATION_FOR = { paint: 'scaffold', stake: 'fallow' };
const JOBS = {
  paint: { count: 'c27_paint_n', done: 'c27_paint_done', need: 3, color: 0xf2b134, label: 'Paint at the scaffold',
           finish: ['Muralist', 'Three pots of paint, right where I need them. Come and talk to me.'] },
  stake: { count: 'c27_stake_n', done: 'c27_stake_done', need: 3, color: 0xc4572e, label: 'Stakes in the unused land',
           finish: ['Campesino', 'The stakes are in. This land lay unused for years. Go and tell President Arbenz.'] },
};
// One trip: a single pickup holds every load the job still needs.
const MANY = { paint: 'pots of paint', stake: 'boundary stakes' };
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
  const st = S.c27 = { people: [], decor: [], stations: [] };
  st.hudBg = S.add.rectangle(2, 17, 10, 13, 0x000000, 0.55).setOrigin(0).setDepth(100).setVisible(false);
  st.hud = txt(S, 6, 16, '', { color: '#ffd75e' }).setDepth(101);
  st.goalArrow = S.add.image(0, 0, 'c27_goal').setDepth(102).setVisible(false);
  const orig = S.refresh.bind(S);
  S.refresh = () => { orig(); refresh(S); };
  coop.create(S);
}

function setHud(S, str) {
  const st = S.c27;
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
  const c = coop.hud(S);
  if (c) return c;
  for (const h of HUD) {
    if (f[h[0]] && !f[h[1]]) return `${h[3]}: ${Math.min(3, f[h[2]] || 0)}/3`;
  }
  return '';
}

// [shown after, hidden after, counter, label]
const HUD = [
  ['c27_mur_met', 'c27_paint_job', 'c27_voices', 'Voices of Mexico heard'],
  ['c27_cl_met', 'radio_played', 'c27_fear', 'Chileans heard'],
];

function refresh(S) {
  const st = S.c27;
  if (!st || !st.c) return;
  for (const n of st.people) {
    const on = visible(S, n.def);
    if (!on) { n.x = n.y = -999; n.mark.setVisible(false); }
    else if (n.x === -999) { n.x = n.home.x; n.y = n.home.y; }
    n.img.setVisible(on).setPosition(Math.round(n.x), Math.round(n.y));
    if (n.sh) n.sh.setVisible(on).setPosition(Math.round(n.x), Math.round(n.y) - 1);
  }
  // props that come and go: the blank wall and its scaffold, the tank in Santiago
  for (const d of st.decor) if (d.opt && d.opt.if) d.img.setVisible(S.ok(d.opt.if));
  coop.refresh(S);
  const f = flags(S);
  setHud(S, hudText(S));
  if (st.carryImg) st.carryImg.setVisible(!!f.carrying);
  pickGoal(S);
}

// ---------------------------------------------------------------- areas

export function enterArea(S, id) {
  const st = S.c27;
  const area = S.area || S.world.areas[id];
  const c = area.c27;
  Object.assign(st, { id, c, people: [], decor: [], stations: [], carryImg: null, game: null });
  (st.screen || []).forEach(o => o.destroy());
  st.screen = [];
  if (!c) { setHud(S, ''); coop.enter(S, id, null); if (S.playerSh) S.playerSh.setTexture('shadow').setOrigin(0.5); return; }
  st.screen = build(S, id, c);
  if (S.playerSh) S.playerSh.setTexture('c27_pshadow').setOrigin(7 / 30, 4 / 14);   // long late-day shadow
  const f = flags(S);

  // A load does not travel between times and places.
  if (f.carrying && f.carryArea !== id) dropLoad(S);

  // Buildings and props. Flat things lie on the ground.
  for (const [key, x, y, opt] of c.decor || []) {
    const img = S.add.image(tx(x) + ((opt && opt.dx) || 0), y * TILE + 16, key).setOrigin(0.5, 1);
    if (opt && opt.flat) img.zy = -5e7;   // everyone walks over it
    if (opt && opt.if) img.setVisible(S.ok(opt.if));
    S.layer.add(img);
    st.decor.push({ img, key, x, y, opt });
  }

  // People, made exactly like the ones WorldScene makes from the map.
  for (const def of c.people || []) {
    const x = tx(def.at[0]), y = ty(def.at[1]);
    const img = S.add.image(x, y, S.textures.exists(def.sprite) ? def.sprite : 'healer').setOrigin(0.5, 1);
    const mark = txt(S, x, y - 34, '!', { ox: 0.5, color: '#ffd75e', title: true });
    const npc = { def, img, mark, x, y, home: { x, y }, wait: rand(500, 2500), goal: null, t: 0, sh: S.shadow(x, y, 'c27_pshadow').setOrigin(7 / 30, 4 / 14) };
    img.setInteractive({ useHandCursor: true }).on('pointerdown', () => { if (S.near(npc, 34)) S.talk(npc); });
    S.npcs.push(npc);
    st.people.push(npc);
    S.layer.add(img);
    S.topLayer.add(mark);
  }

  if (c.stations) st.stations = c.stations.map(s => ({ ...s, x: tx(s.at[0]), y: ty(s.at[1]) }));

  // what you carry floats over your head
  st.carryImg = S.add.image(S.px, S.py - 30, 'c27_' + (f.carryItem || 'paint')).setVisible(!!f.carrying);
  S.topLayer.add(st.carryImg);
  coop.enter(S, id, c);
}

// ---------------------------------------------------------------- acts

export function act(S, str) {
  const st = S.c27, f = flags(S);
  const [what, arg] = str.split(':');
  if (what === 'carry') {
    f.carrying = 1; f.carryItem = arg; f.carryArea = st.id;
    if (st.carryImg) st.carryImg.setTexture('c27_' + arg).setVisible(true);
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
  if (S.c27.carryImg) S.c27.carryImg.setVisible(false);
  S.speedMul = 1;
}

// ---------------------------------------------------------------- the frame

export function update(S, time, dt) {
  const st = S.c27;
  if (!st || !st.c) return;
  depthSort(S);
  if (st.game && S.overlay !== st.game.root) st.game = null;   // closed some other way
  if (st.game) return;
  const f = flags(S);
  if (st.carryImg && f.carrying) st.carryImg.setPosition(S.snap(S.px), S.snap(S.py - 30 + Math.sin(time / 200)));
  goalArrow(S, time);
  coop.update(S, time, dt);
  // keep the HUD in step with the shared counts: a print (yours or your
  // partner's) changes them without a refresh, so check every frame
  const t = hudText(S);
  if (st.hud && t !== st.hud.text) setHud(S, t);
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
  const st = S.c27, f = flags(S);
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

const OWNERS = { mural: 'muralist', market: 'coffee', radio: 'announcer', pendulum: 'priest', reform: 'arbenz', barbudos: 'che', regimes: 'reporter', culture: 'drummer', midnight: 'rider', havana: 'cubadriver' };
const TITLES = { mural: 'Paint the mural', market: 'The coffee market', radio: 'Morning bulletins', pendulum: 'The pendulum swings', reform: 'Land reform', barbudos: 'From the hills to Havana', regimes: 'Who ruled how?', culture: 'Many voices', midnight: 'The Midnight Ride', havana: 'Road to Havana' };

function minigame(S, kind) {
  const st = S.c27;
  if (!LEARN[kind] && !GAMES[kind]) return;
  const root = S.panel(TITLES[kind] || 'Test');
  skipButton(S, root, () => finish(true));
  // a painted scene inside the panel, above its plain fill and under its title
  if (S.textures.exists('c27_bg_' + kind)) root.addAt(S.add.image(42, 26, 'c27_bg_' + kind).setOrigin(0), 2);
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
const unseen = list => f => list.filter(k => !f['seen_' + k]);
const load = (kind, giver) => f => (f.carrying ? 'station' : giver);
const job = (flag, giver, mission) => f => (f[flag] ? 'coop:' + mission : giver);
const GOALS = {
  c27_mur_met: ['plaza', 'muralist'],
  'c27_voices>=3': ['plaza', unseen(['pri', 'student', 'zapatista'])],
  c27_paint_job: ['plaza', 'muralist'],
  c27_paint_done: ['plaza', load('paint', 'vendor')],
  c27_plaza_done: ['plaza', 'muralist'],
  c27_gt_met: ['coast', 'arbenz'],
  market_played: ['coast', 'coffee'],
  c27_stake_done: ['coast', load('stake', 'campesino')],
  reform_played: ['coast', 'arbenz'],
  c27_coast_done: ['coast', 'arbenz'],
  midnight_played: ['coast', 'rider'],
  midnight_won: ['coast', 'rider'],
  c27_cu_met: ['cuba', 'castro'],
  barbudos_played: ['cuba', 'che'],
  c27_poster_done: ['cuba', job('c27_poster_job', 'printer', 'c27_poster')],
  c27_class_done: ['cuba', job('c27_class_job', 'alfa', 'c27_class')],
  c27_cuba_done: ['cuba', 'castro'],
  havana_played: ['cuba', 'cubadriver'],
  havana_won: ['cuba', 'cubadriver'],
  c27_cl_met: ['santiago', 'allende'],
  'c27_fear>=3': ['santiago', unseen(['obrero', 'lady', 'soldier'])],
  radio_played: ['santiago', 'announcer'],
  pendulum_played: ['santiago', 'priest'],
  c27_chile_done: ['santiago', 'priest'],
  c27_rio_met: ['favela', 'organizer'],
  c27_water_done: ['favela', f => (f.c27_water_job ? 'coop:c27_water' : 'organizer')],
  c27_water_rep: ['favela', 'organizer'],
  culture_played: ['favela', 'drummer'],
  c27_rio_done: ['favela', 'organizer'],
  mural_played: ['plaza', 'muralist'],
  c27_final: ['plaza', 'muralist'],
  'shards>=18': [null, 'shard'],
  never: ['plaza', 'gate'],
};

const stepKey = s => [].concat(s.done)[0];
const goalOf = s => s && (GOALS[stepKey(s)] || s.door);

// The goal line and arrow follow the first unfinished step that happens in
// the area you are in, else the first unfinished step anywhere.
function pickGoal(S) {
  const st = S.c27;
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
  const st = S.c27, g = st.goal;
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
  if (typeof what === 'string' && what.startsWith('coop:')) return coop.target(S, what.slice(5));
  const names = [].concat(what);
  return near(S.npcs.filter(n => names.includes(n.def.id) && n.img.visible && n.x > -900).map(n => ({ x: n.x, y: n.y, h: 34 })));
}

function goalArrow(S, time) {
  const st = S.c27, a = st.goalArrow;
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

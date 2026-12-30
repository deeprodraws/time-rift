// Chapter 24: A Second Global Conflict and the End of the European World
// Order. The chapter's own gameplay.
//
// The world data (data/chapters/ch24-second-world-war.json, made by
// tools/build_ch24_world.py) puts a "c24" block on each area. This module adds
// what makes each place play differently:
//   (ground, light and shade in world.js and light.js, games in games.js)
//   london     1940: hear why Britain fights, fly in the Battle of Britain, then the
//                    radar and searchlight co-op job
//   stalingrad 1942: carry felt boots to the line, drive the factory train
//                    east, then cross the tracks with the partisans (co-op)
//   pacific    1942: hear the sailors, hunt the carriers, then steer the
//                    landing craft through the reef (co-op)
//   yalta      1945: hear the Big Three, match the agreements, carry the
//                    maps, and remember the Holocaust
//   delhi      1947: hear three voices, order the road to freedom, carry
//                    water to the refugee camp
//   accra      1957: carry party flags to the stage, sort two roads to
//                    freedom in Africa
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
import { LEARN } from '../../minigames/learn/ch24.js';
import { playGame, GAMES } from './games.js';
import { build, PARALLAX } from './world.js';
import { castShadow } from './light.js';
import { COOP, makeMissions, playCoop } from './coop24.js';

const ITEM_NAMES = { boots: 'a load of felt boots', maps: 'a case of maps', water: 'a water jar', flags: 'a bundle of party flags' };
// Each load has one place to go, a counter and a "done" flag.
const STATION_FOR = { boots: 'line', maps: 'table', water: 'camp', flags: 'stage' };
const JOBS = {
  boots: { count: 'c24_boots_n', done: 'c24_boots_done', need: 3, color: 0xd8dce8, label: 'Boots at the line',
           finish: ['Factory Director', 'Warm feet at the front. Now come and help me save the factories.'] },
  maps: { count: 'c24_maps_n', done: 'c24_maps_done', need: 3, color: 0xe8d8a8, label: 'Maps on the table',
          finish: ['Conference Aide', 'The zones are drawn. Someone by the candles is waiting to speak to you.'] },
  water: { count: 'c24_water_n', done: 'c24_water_done', need: 3, color: 0x8ac8e8, label: 'Water at the camp',
           finish: ['Congress Volunteer', 'The families have water. Come back and talk with me.'] },
  flags: { count: 'c24_flags_n', done: 'c24_flags_done', need: 3, color: 0xe8c040, label: 'Flags at the stage',
           finish: ['Kwame Nkrumah', 'The flags are up. Now hear the visitors from the rest of Africa.'] },
};
// One trip: a single pickup holds every load the job still needs.
const MANY = { boots: 'loads of felt boots', maps: 'cases of maps', water: 'water jars', flags: 'bundles of party flags' };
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
  const st = S.c24 = { people: [], decor: [], stations: [], fg: [] };
  st.hudBg = S.add.rectangle(2, 17, 10, 13, 0x000000, 0.55).setOrigin(0).setDepth(100).setVisible(false);
  st.hud = txt(S, 6, 16, '', { color: '#ffd75e' }).setDepth(101);
  st.goalArrow = S.add.image(0, 0, 'c24_goal').setDepth(102).setVisible(false);
  // the three co-op jobs, shared with everyone in the room
  st.missions = makeMissions(S, flag => { if (!flags(S)[flag]) S.apply({ set: [flag] }); });
  const orig = S.refresh.bind(S);
  S.refresh = () => { orig(); refresh(S); };
}

function setHud(S, str) {
  const st = S.c24;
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
    if (f[h[0]] && !f[h[1]]) return `${h[3]}: ${Math.min(h[4] || 3, f[h[2]] || 0)}/${h[4] || 3}`;
  }
  return '';
}

// [shown after, hidden after, counter, label, out of]
const HUD = [
  ['c24_ldn_met', 'blackout_played', 'c24_why', 'Reasons heard'],
  ['c24_stl_met', 'c24_boots_done', 'c24_boots_n', 'Boots at the line'],
  ['c24_pac_met', 'carrier_played', 'c24_pac', 'Stories heard'],
  ['c24_yal_met', 'zones_played', 'c24_big', 'Leaders heard'],
  ['c24_maps_job', 'c24_maps_done', 'c24_maps_n', 'Maps on the table'],
  ['c24_del_met', 'quit_played', 'c24_voices', 'Voices heard'],
  ['c24_water_job', 'c24_water_done', 'c24_water_n', 'Water at the camp'],
  ['c24_acc_met', 'c24_flags_done', 'c24_flags_n', 'Flags at the stage'],
  ['c24_flags_done', 'roads_played', 'c24_roads', 'Visitors heard'],
];

function refresh(S) {
  const st = S.c24;
  if (!st || !st.c) return;
  for (const n of st.people) {
    const on = visible(S, n.def);
    if (!on) { n.x = n.y = -999; n.mark.setVisible(false); }
    else if (n.x === -999) { n.x = n.home.x; n.y = n.home.y; }
    n.img.setVisible(on).setPosition(Math.round(n.x), Math.round(n.y));
    if (n.sh) n.sh.setVisible(on).setPosition(Math.round(n.x), Math.round(n.y) - 1);
    if (n.cs) n.cs.setVisible(on);
  }
  const f = flags(S);
  setHud(S, hudText(S));
  if (st.carryImg) st.carryImg.setVisible(!!f.carrying);
  pickGoal(S);
}

// ---------------------------------------------------------------- areas

export function enterArea(S, id) {
  const st = S.c24;
  const area = S.area || S.world.areas[id];
  const c = area.c24;
  (st.screen || []).forEach(o => o.destroy());
  Object.assign(st, { id, c, people: [], decor: [], stations: [], carryImg: null, game: null, screen: [], fg: [], heroCs: null });
  if (!c) { setHud(S, ''); return; }
  st.screen = build(S, id, c);
  st.fg = st.screen.fg || [];
  const f = flags(S);

  // A load does not travel between times and places.
  if (f.carrying && f.carryArea !== id) dropLoad(S);

  // Buildings and props. Flat things lie on the ground. Their shadows are
  // already painted into the ground by light.js.
  for (const [key, x, y, opt] of c.decor || []) {
    const img = S.add.image(tx(x) + ((opt && opt.dx) || 0), y * TILE + 16, key).setOrigin(0.5, 1);
    if (opt && opt.flat) img.zy = -5e7;   // everyone walks over it
    S.layer.add(img);
    st.decor.push({ img, key, x, y, opt });
  }

  // People, made exactly like the ones WorldScene makes from the map, plus a
  // long shadow that leans away from the light.
  for (const def of c.people || []) {
    const x = tx(def.at[0]), y = ty(def.at[1]);
    const key = S.textures.exists(def.sprite) ? def.sprite : 'healer';
    const img = S.add.image(x, y, key).setOrigin(0.5, 1);
    const mark = txt(S, x, y - 34, '!', { ox: 0.5, color: '#ffd75e', title: true });
    const npc = { def, img, mark, x, y, home: { x, y }, wait: rand(500, 2500), goal: null, t: 0, sh: S.shadow(x, y) };
    const ck = castShadow(S, key, id);
    if (ck && S.shadows) {
      const w = S.textures.get(key).getSourceImage().width;
      npc.cs = S.add.image(x - w / 2, y - 1, ck).setOrigin(0);
      npc.csW = w;
      S.shadows.add(npc.cs);
    }
    img.setInteractive({ useHandCursor: true }).on('pointerdown', () => { if (S.near(npc, 34)) S.talk(npc); });
    S.npcs.push(npc);
    st.people.push(npc);
    S.layer.add(img);
    S.topLayer.add(mark);
  }

  // The hero's long shadow: shaped like a person of this place.
  const proto = (c.people || []).map(p => p.sprite).find(k => S.textures.exists(k));
  const hk = proto && castShadow(S, proto, id);
  if (hk && S.shadows) {
    st.heroCs = S.add.image(S.px, S.py, hk).setOrigin(0);
    st.heroW = S.textures.get(proto).getSourceImage().width;
    S.shadows.add(st.heroCs);
  }

  if (c.stations) st.stations = c.stations.map(s => ({ ...s, x: tx(s.at[0]), y: ty(s.at[1]) }));

  // what you carry floats over your head
  st.carryImg = S.add.image(S.px, S.py - 30, 'c24_' + (f.carryItem || 'boots')).setVisible(!!f.carrying);
  S.topLayer.add(st.carryImg);
  placeForeground(S);
}

// ---------------------------------------------------------------- acts

export function act(S, str) {
  const st = S.c24, f = flags(S);
  const [what, arg, role] = str.split(':');
  if (what === 'carry') {
    f.carrying = 1; f.carryItem = arg; f.carryArea = st.id;
    if (st.carryImg) st.carryImg.setTexture('c24_' + arg).setVisible(true);
    sfx.play('pickup');
    floatText(S, S.sx(S.px), S.sy(S.py - 34), 'Picked up ' + loadName(S, arg), '#ffd75e');
    setHud(S, hudText(S));
    pickGoal(S);
  } else if (what === 'game') {
    S.time.delayedCall(120, () => minigame(S, arg));
  } else if (what === 'coop') {
    S.time.delayedCall(120, () => coopJob(S, arg, role));
  }
}

function dropLoad(S) {
  const f = flags(S);
  delete f.carrying; delete f.carryItem; delete f.carryArea;
  if (S.c24.carryImg) S.c24.carryImg.setVisible(false);
  S.speedMul = 1;
}

// ---------------------------------------------------------------- the frame

export function update(S, time, dt) {
  const st = S.c24;
  if (!st || !st.c) return;
  depthSort(S);
  shadows(S);
  placeForeground(S);
  if (st.game && S.overlay !== st.game.root) st.game = null;   // closed some other way
  if (st.game) return;
  const f = flags(S);
  if (st.carryImg && f.carrying) st.carryImg.setPosition(S.snap(S.px), S.snap(S.py - 30 + Math.sin(time / 200)));
  goalArrow(S, time);
  if (S.busy()) return;
  if (st.stations.length && f.carrying) stations(S);
}

// Long shadows follow the people who cast them.
function shadows(S) {
  const st = S.c24;
  for (const n of st.people) if (n.cs && n.x > -900) n.cs.setPosition(Math.round(n.x - n.csW / 2), Math.round(n.y) - 1);
  if (st.heroCs && S.player) {
    st.heroCs.setPosition(Math.round(S.px - st.heroW / 2), Math.round(S.py) - 1).setVisible(S.player.visible !== false);
  }
}

// Dark shapes close to the camera slide past faster than the map.
function placeForeground(S) {
  const st = S.c24, Z = S.Z || 1.5;
  for (const f of st.fg || []) {
    if (!f.img || !f.img.active) continue;
    f.img.setPosition(Math.round((f.x - (S.camX || 0) * PARALLAX) * Z), Math.round((f.y - (S.camY || 0) * PARALLAX) * Z));
  }
}

// Draw things lower on the screen in front of things higher up, so you can
// walk behind a house or a tank and in front of it.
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
  const st = S.c24, f = flags(S);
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

// The Battle of Britain took the place of the old blackout game but keeps its flag, so old saves still count.
const FLAG = { britain: 'blackout_played' };
const OWNERS = { britain: 'warden', rail: 'engineer', carrier: 'admiral', zones: 'aide', quit: 'volunteer', roads: 'teacher' };
const TITLES = { britain: 'Battle of Britain', rail: 'Factories east', carrier: 'Carrier hunt', zones: 'Who agreed what?', quit: 'Freedom and partition', roads: 'The Shadow Speaker' };

function minigame(S, kind) {
  const st = S.c24;
  if (!LEARN[kind] && !GAMES[kind]) return;
  const root = S.panel(TITLES[kind] || 'Test');
  skipButton(S, root, () => finish(true));
  // a painted scene inside the panel, above its plain fill and under its title
  if (S.textures.exists('c24_bg_' + kind)) root.addAt(S.add.image(42, 26, 'c24_bg_' + kind).setOrigin(0), 2);
  const g = { kind, root, over: false };
  st.game = g;
  const finish = won => {
    if (g.over) return;
    g.over = true;
    S.time.delayedCall(120, () => {
      st.game = null;
      S.closeOverlay();
      if (won) {
        S.apply({ set: [FLAG[kind] || kind + '_played'] });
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
  // The teacher's game is a party game now; the old one is kept but not used
  if (kind === 'roads') playLearn(S, root, LEARN.wayang, finish);
  else if (GAMES[kind] && !(LEARN[kind] && LEARN[kind].party)) playGame(S, root, kind, finish);
  else playLearn(S, root, LEARN[kind], finish);
}

// A co-op job: two seats, two jobs. Alone, you sit in both.
function coopJob(S, key, role) {
  const st = S.c24, spec = COOP[key], m = st.missions && st.missions[key];
  if (!spec || !m) return;
  if (flags(S)[spec.flag]) { S.dialog.say([{ name: spec.title, text: 'This job is already done.' }]); return; }
  const root = S.panel(spec.title);
  if (S.textures.exists('c24_bg_' + key)) root.addAt(S.add.image(42, 26, 'c24_bg_' + key).setOrigin(0), 2);
  const g = { kind: key, root, over: false };
  st.game = g;
  const finish = won => {
    if (g.over) return;
    g.over = true;
    S.time.delayedCall(120, () => {
      st.game = null;
      S.closeOverlay();
      if (won && !flags(S)[spec.flag]) S.apply({ set: [spec.flag] });
    });
  };
  g.finish = finish;
  skipButton(S, root, () => { m.setState('done', true); finish(true); });
  playCoop(S, root, m, key, role, finish);
}

// ---------------------------------------------------------------- the gold arrow

// Where each quest step happens: [area, what to point at]. "what" is a
// person's id (or a list, nearest wins), a special target, or a function of
// the flags for steps that move around.
const unseen = list => f => list.filter(k => !f['seen_' + k]);
const load = giver => f => (f.carrying ? 'station' : giver);
const GOALS = {
  c24_ldn_met: ['london', 'warden'],
  'c24_why>=3': ['london', unseen(['churchill', 'czech', 'pole'])],
  blackout_played: ['london', 'warden'],
  c24_raid_done: ['london', ['radar', 'light']],
  c24_ldn_done: ['london', 'warden'],
  c24_stl_met: ['stalingrad', 'sergeant'],
  c24_boots_done: ['stalingrad', load('quarter')],
  rail_played: ['stalingrad', 'engineer'],
  c24_line_done: ['stalingrad', ['lookout', 'guide']],
  c24_stl_done: ['stalingrad', 'sergeant'],
  c24_pac_met: ['pacific', 'admiral'],
  'c24_pac>=3': ['pacific', unseen(['sailor', 'aussie', 'pilot'])],
  carrier_played: ['pacific', 'admiral'],
  c24_land_done: ['pacific', ['spotter', 'cox']],
  c24_pac_done: ['pacific', 'admiral'],
  c24_yal_met: ['yalta', 'aide'],
  'c24_big>=3': ['yalta', unseen(['fdr', 'pm', 'stalin'])],
  zones_played: ['yalta', 'aide'],
  c24_maps_job: ['yalta', 'aide'],
  c24_maps_done: ['yalta', load('clerk')],
  c24_witness: ['yalta', 'witness'],
  c24_yal_done: ['yalta', 'aide'],
  c24_del_met: ['delhi', 'volunteer'],
  'c24_voices>=3': ['delhi', unseen(['gandhi', 'jinnah', 'officer'])],
  quit_played: ['delhi', 'volunteer'],
  c24_water_job: ['delhi', 'volunteer'],
  c24_water_done: ['delhi', load('well')],
  c24_del_done: ['delhi', 'volunteer'],
  c24_acc_met: ['accra', 'nkrumah'],
  c24_flags_done: ['accra', load('trader')],
  'c24_roads>=3': ['accra', unseen(['kenyan', 'algerian', 'congolese', 'senegal'])],
  roads_played: ['accra', 'teacher'],
  c24_acc_done: ['accra', 'nkrumah'],
  'shards>=20': [null, 'shard'],
  never: ['accra', 'gate'],
};

const stepKey = s => [].concat(s.done)[0];
const goalOf = s => s && (GOALS[stepKey(s)] || s.door);

// The goal line and arrow follow the first unfinished step that happens in
// the area you are in, else the first unfinished step anywhere.
function pickGoal(S) {
  const st = S.c24;
  const steps = [];
  for (const q of S.world.quests || []) {
    if (q.start && !S.ok(q.start)) continue;
    const step = q.steps.find(x => !S.ok(x.done));
    if (step) steps.push(step);
  }
  const here = steps.find(x => (goalOf(x) || [])[0] === st.id);
  // shards are everywhere: chase them only when nothing else is left
  const pick = here || steps.find(x => stepKey(x) !== 'shards>=20' && stepKey(x) !== 'never') || steps[0];
  if (pick) { st.goal = goalOf(pick) || null; S.goalText = pick.text; }
  else st.goal = S.state.shards >= S.need ? GOALS.never : GOALS['shards>=20'];
  if (st.goal === GOALS['shards>=20'] && S.state.shards >= S.need) st.goal = GOALS.never;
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
  const st = S.c24, g = st.goal;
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
  const st = S.c24, a = st.goalArrow;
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

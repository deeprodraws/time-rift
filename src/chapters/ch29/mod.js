// Chapter 29: Rebirth and Revolution: Nation-Building in East Asia and the
// Pacific Rim. The chapter's own gameplay.
//
// The world data (data/chapters/ch29-east-asia-pacific-rim.json, made by
// tools/build_ch29_world.py) puts a "c29" block on each area. This module adds
// what makes each place play differently:
//   (ground, light and shade in world.js and light.js, games in games.js)
//   tokyo     1950: hear the reforms, split a landlord's estate, carry the
//                   ballots to the polling station
//   quemoy    1958: hear how the Nationalists reached Taiwan, sort the
//                   Pacific Rim, land supplies on a quiet day (co-op)
//   shipyard  1970s: hear the Korean War, load the car ship evenly, build a
//                   hull with the crane (co-op)
//   commune   1958: hear the Great Leap, run a year of the plan, water the
//                   terraces (co-op)
//   beijing   1966: hear the square, order the Cultural Revolution, talk to
//                   Zhou Enlai
//   vietnam   1954: carry rice to the kitchen, hear the camp, match the
//                   leaders, then the rift on the ridge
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
import { LEARN } from '../../minigames/learn/ch29.js';
import { playGame, GAMES } from './games.js';
import { build, PARALLAX } from './world.js';
import { castShadow } from './light.js';
import { COOP, makeMissions, playCoop } from './coop29.js';

const ITEM_NAMES = { ballots: 'a bundle of ballots', rice: 'a sack of rice' };
// Each load has one place to go, a counter and a "done" flag.
const STATION_FOR = { ballots: 'poll', rice: 'kitchen' };
const JOBS = {
  ballots: { count: 'c29_ballot_n', done: 'c29_ballot_done', need: 3, color: 0xf0ead8, label: 'Ballots at the school',
             finish: ['Reform Office Clerk', 'The ballots are in place. Come back and see me.'] },
  rice: { count: 'c29_rice_n', done: 'c29_rice_done', need: 3, color: 0xe8dcb0, label: 'Rice in the kitchen',
          finish: ['Vo Nguyen Giap', 'The kitchen is fed. Now listen to the people of the camp.'] },
};
// One trip: a single pickup holds every load the job still needs.
const MANY = { ballots: 'bundles of ballots', rice: 'sacks of rice' };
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
  const st = S.c29 = { people: [], decor: [], stations: [], fg: [] };
  st.hudBg = S.add.rectangle(2, 17, 10, 13, 0x000000, 0.55).setOrigin(0).setDepth(100).setVisible(false);
  st.hud = txt(S, 6, 16, '', { color: '#ffd75e' }).setDepth(101);
  st.goalArrow = S.add.image(0, 0, 'c29_goal').setDepth(102).setVisible(false);
  // the three co-op jobs, shared with everyone in the room
  st.missions = makeMissions(S, flag => { if (!flags(S)[flag]) S.apply({ set: [flag] }); });
  const orig = S.refresh.bind(S);
  S.refresh = () => { orig(); refresh(S); };
}

function setHud(S, str) {
  const st = S.c29;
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
  ['c29_tok_met', 'estate_played', 'c29_ref', 'Reforms heard'],
  ['c29_ballot_job', 'c29_ballot_done', 'c29_ballot_n', 'Ballots at the school'],
  ['c29_que_met', 'rim_played', 'c29_tw', 'Stories heard'],
  ['c29_yard_met', 'launch_played', 'c29_kor', 'Stories heard'],
  ['c29_com_met', 'harvest_played', 'c29_leap', 'Voices heard'],
  ['c29_bei_met', 'purge_played', 'c29_cr', 'Voices heard'],
  ['c29_vn_met', 'c29_rice_done', 'c29_rice_n', 'Rice in the kitchen'],
  ['c29_rice_done', 'people_played', 'c29_viet', 'Stories heard'],
]

function refresh(S) {
  const st = S.c29;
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
  const st = S.c29;
  const area = S.area || S.world.areas[id];
  const c = area.c29;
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
  st.carryImg = S.add.image(S.px, S.py - 30, 'c29_' + (f.carryItem || 'ballots')).setVisible(!!f.carrying);
  S.topLayer.add(st.carryImg);
  placeForeground(S);
}

// ---------------------------------------------------------------- acts

export function act(S, str) {
  const st = S.c29, f = flags(S);
  const [what, arg, role] = str.split(':');
  if (what === 'carry') {
    f.carrying = 1; f.carryItem = arg; f.carryArea = st.id;
    if (st.carryImg) st.carryImg.setTexture('c29_' + arg).setVisible(true);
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
  if (S.c29.carryImg) S.c29.carryImg.setVisible(false);
  S.speedMul = 1;
}

// ---------------------------------------------------------------- the frame

export function update(S, time, dt) {
  const st = S.c29;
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
  const st = S.c29;
  for (const n of st.people) if (n.cs && n.x > -900) n.cs.setPosition(Math.round(n.x - n.csW / 2), Math.round(n.y) - 1);
  if (st.heroCs && S.player) {
    st.heroCs.setPosition(Math.round(S.px - st.heroW / 2), Math.round(S.py) - 1).setVisible(S.player.visible !== false);
  }
}

// Dark shapes close to the camera slide past faster than the map.
function placeForeground(S) {
  const st = S.c29, Z = S.Z || 1.5;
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
  const st = S.c29, f = flags(S);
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

const OWNERS = { estate: 'clerk', rim: 'officer', launch: 'foreman', harvest: 'leader', purge: 'yun', people: 'giap', korea: 'trucker', sparrows: 'birdgirl' };
const TITLES = { estate: 'Land to the tiller', rim: 'Around the Pacific Rim', launch: 'Load the car ship', harvest: 'A year of the plan', purge: 'The Cultural Revolution', people: 'Who led Vietnam?', korea: 'Last Truck South', sparrows: 'The Last Sparrows' };

function minigame(S, kind) {
  const st = S.c29;
  if (!LEARN[kind] && !GAMES[kind]) return;
  const root = S.panel(TITLES[kind] || 'Test');
  skipButton(S, root, () => finish(true));
  // a painted scene inside the panel, above its plain fill and under its title
  if (S.textures.exists('c29_bg_' + kind)) root.addAt(S.add.image(42, 26, 'c29_bg_' + kind).setOrigin(0), 2);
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

// A co-op job: two seats, two jobs. Alone, you sit in both.
function coopJob(S, key, role) {
  const st = S.c29, spec = COOP[key], m = st.missions && st.missions[key];
  if (!spec || !m) return;
  if (flags(S)[spec.flag]) { S.dialog.say([{ name: spec.title, text: 'This job is already done.' }]); return; }
  const root = S.panel(spec.title);
  if (S.textures.exists('c29_bg_' + key)) root.addAt(S.add.image(42, 26, 'c29_bg_' + key).setOrigin(0), 2);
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
  c29_tok_met: ['tokyo', 'clerk'],
  'c29_ref>=3': ['tokyo', unseen(['farmer', 'voter', 'union'])],
  estate_played: ['tokyo', 'clerk'],
  c29_ballot_job: ['tokyo', 'clerk'],
  c29_ballot_done: ['tokyo', load('printer')],
  c29_tok_done: ['tokyo', 'clerk'],
  c29_que_met: ['quemoy', 'officer'],
  'c29_tw>=3': ['quemoy', unseen(['vet', 'twfarmer', 'ussailor'])],
  rim_played: ['quemoy', 'officer'],
  c29_supply_done: ['quemoy', ['watcher', 'pilot']],
  c29_que_done: ['quemoy', 'officer'],
  c29_yard_met: ['shipyard', 'foreman'],
  'c29_kor>=3': ['shipyard', unseen(['grandma', 'korvet', 'student'])],
  launch_played: ['shipyard', 'foreman'],
  c29_crane_done: ['shipyard', ['plan', 'lift']],
  c29_yard_done: ['shipyard', 'foreman'],
  korea_played: ['shipyard', 'trucker'],
  korea_won: ['shipyard', 'trucker'],
  c29_com_met: ['commune', 'leader'],
  'c29_leap>=3': ['commune', unseen(['elder', 'driver', 'boy'])],
  harvest_played: ['commune', 'leader'],
  c29_water_done: ['commune', ['watch', 'gate']],
  c29_com_done: ['commune', 'leader'],
  sparrows_played: ['commune', 'birdgirl'],
  sparrows_won: ['commune', 'birdgirl'],
  c29_bei_met: ['beijing', 'yun'],
  'c29_cr>=3': ['beijing', unseen(['guard', 'prof', 'worker'])],
  purge_played: ['beijing', 'yun'],
  c29_zhou: ['beijing', 'zhou'],
  c29_bei_done: ['beijing', 'yun'],
  c29_vn_met: ['vietnam', 'giap'],
  c29_rice_done: ['vietnam', load('keeper')],
  'c29_viet>=3': ['vietnam', unseen(['scholar', 'planter', 'cadre'])],
  people_played: ['vietnam', 'giap'],
  c29_vn_done: ['vietnam', 'giap'],
  'shards>=20': [null, 'shard'],
  never: ['vietnam', 'gate'],
};

const stepKey = s => [].concat(s.done)[0];
const goalOf = s => s && (GOALS[stepKey(s)] || s.door);

// The goal line and arrow follow the first unfinished step that happens in
// the area you are in, else the first unfinished step anywhere.
function pickGoal(S) {
  const st = S.c29;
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
  const st = S.c29, g = st.goal;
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
  const st = S.c29, a = st.goalArrow;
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

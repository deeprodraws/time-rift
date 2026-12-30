// Chapter 17: The Emergence of Industrial Society in the West. The chapter's own gameplay.
//
// The world data (data/chapters/ch17-industrial-west.json, made by
// tools/build_ch17_world.py) puts a "c17" block on each area. This module
// reads it and adds what makes each place play differently:
//   paris    1789 to 1794: learn the three forces of change, then put the
//            crowd to the Bastille for Robespierre
//   mill     a British mill town, 1830s: carry coal to the steam engine, then
//            run the engineer's factory floor
//   berlin   the 1880s: hear three sides of German politics, then run
//            Bismarck's alliances
//   london   1908: carry petitions to Mrs. Pankhurst's platform, then find the
//            odd one out for the schoolteacher
//   sydney   1901: load wool on the steamer, then sail the mail ship
//   station  August 1914: hang flowers on the troop train, then sort the
//            diplomat's papers into the two alliances
// Three games are this chapter's own (games.js), three are learning templates
// (src/minigames/learn/ch17.js).
//
// launch.js imports this file (world.module) and calls boot. WorldScene calls
// create, enterArea, update and act (an "act" is {mod: "..."} in the data).

export { overseer as arena } from './overseer.js';
import { doorTarget } from '../../core/indoor.js';
import { skipButton } from '../../core/testmode.js';
import { paintArt, gameBackdrop, paintGround } from './art.js';
import { buildWorld, tickWorld, paintWorlds } from '../../core/worldkit.js';
import { WORLDS } from './worlds.js';
import { dressPanel } from '../ch4/gamepanel.js';
import { TILE } from '../../core/tiles.js';
import { txt, burst, floatText } from '../../core/ui.js';
import { sfx } from '../../core/sfx.js';
import { music } from '../../core/music.js';
import { rand } from '../../core/util.js';
import { W, H } from '../../config.js';
import { playLearn } from '../../minigames/learn.js';
import { LEARN } from '../../minigames/learn/ch17.js';
import { playGame, GAMES } from './games.js';
import { playLine, lineCall } from './line.js';

const P = 'c17_';   // every flag of this chapter starts with this
const ITEM_NAMES = { coal: 'a load of coal', petition: 'a petition', wool: 'a bale of wool', flowers: 'a bunch of flowers' };
// Each load has one place to go, a counter and a "done" flag.
const STATION_FOR = { coal: 'engine', petition: 'platform', wool: 'steamer', flowers: 'train' };
const JOBS = {
  coal: { count: P + 'coal', done: P + 'coal_done', need: 3, color: 0x5a5a70, label: 'Coal in the engine house',
          finish: ['Engineer', 'Three loads. She has steam up now. Go and tell the mill owner.'] },
  petition: { count: P + 'pet', done: P + 'pet_done', need: 3, color: 0xc9b8ff, label: 'Petitions on the platform',
              finish: ['Emmeline Pankhurst', 'Three petitions, and every name on them a woman who wants the vote. Come and speak to me.'] },
  wool: { count: P + 'wool', done: P + 'wool_done', need: 3, color: 0xf1ece0, label: 'Wool on the steamer',
          finish: ['Wool Grower', 'Three bales aboard, bound for Britain. Go and tell the speaker.'] },
  flowers: { count: P + 'fl', done: P + 'fl_done', need: 3, color: 0xf08fb0, label: 'Flowers on the train',
             finish: ['Flower Seller', 'The whole train is in bloom. Go and tell the stationmaster.'] },
};

// One trip: a single pickup holds every load the job still needs.
const MANY = { coal: 'loads of coal', petition: 'petitions', wool: 'bales of wool', flowers: 'bunches of flowers' };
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
  const st = S.c17 = { people: [], decor: [], stations: [] };
  st.hudBg = S.add.rectangle(2, 17, 10, 13, 0x000000, 0.55).setOrigin(0).setDepth(100).setVisible(false);
  st.hud = txt(S, 6, 16, '', { color: '#ffd75e' }).setDepth(101);
  st.goalArrow = S.add.image(0, 0, 'c17_goal').setDepth(102).setVisible(false);
  const orig = S.refresh.bind(S);
  S.refresh = () => { orig(); refresh(S); };
}

function setHud(S, str) {
  const st = S.c17;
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
  const on = (a, b) => f[P + a] && !f[P + b];
  if (f[P + 'carrying']) return 'Carrying ' + loadName(S, f[P + 'carryItem']);
  if (on('dep_met', 'crowd_played')) return `Forces of change: ${Math.min(3, f[P + 'forces'] || 0)}/3`;
  if (on('own_met', 'coal_done')) return `Coal for the engine: ${f[P + 'coal'] || 0}/3`;
  if (on('bis_met', 'alliance_played')) return `Sides heard: ${Math.min(3, f[P + 'sides'] || 0)}/3`;
  if (on('pank_met', 'pet_done')) return `Petitions delivered: ${f[P + 'pet'] || 0}/3`;
  if (on('fed_met', 'wool_done')) return `Wool bales loaded: ${f[P + 'wool'] || 0}/3`;
  if (on('st_met', 'fl_done')) return `Flowers on the train: ${f[P + 'fl'] || 0}/3`;
  return '';
}

function refresh(S) {
  const st = S.c17;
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
  if (st.carryImg) st.carryImg.setVisible(!!f[P + 'carrying']);
  showDropSpots(S);
  pickGoal(S);
}

// The gold ring and its label show only while you carry the load that goes there.
function showDropSpots(S) {
  const st = S.c17, f = flags(S);
  for (const s of st.stations) {
    const on = !!f[P + 'carrying'] && s.id === STATION_FOR[f[P + 'carryItem']];
    if (s.ring) s.ring.setVisible(on);
    if (s.tag) s.tag.setVisible(on);
  }
}

// ---------------------------------------------------------------- areas

export function enterArea(S, id) {
  const st = S.c17;
  const area = S.area || S.world.areas[id];
  const c = area.c17;
  if (st.fx) st.fx.forEach(o => o.destroy());
  Object.assign(st, { id, c, people: [], decor: [], stations: [], carryImg: null, game: null, fx: [], sky: [], fog: [], drops: [] });
  if (!c) { setHud(S, ''); return; }
  const f = flags(S);

  // A load does not travel between times and places.
  if (f[P + 'carrying'] && f[P + 'carryArea'] !== id) dropLoad(S);

  const world = WORLDS[id];   // the painted place, see worlds.js
  st.scene = world ? buildWorld(S, world) : null;
  if (!world) ownGround(S, id, area);

  // Buildings, machines and props, each with its own shading and shadow.
  if (!world) for (const [key, x, y, opt] of c.decor || []) {
    const img = S.add.image(tx(x) + ((opt && opt.dx) || 0), y * TILE + 16, key).setOrigin(0.5, 1);
    if (opt && opt.flat) img.zy = -5e7;   // laid on the ground: everyone walks over it
    S.layer.add(img);
    st.decor.push({ img, key, x, y, opt });
    live(S, img, key);
    // the steamer rides the swell
    if (key === 'c17_steamer') S.tweens.add({ targets: img, y: img.y + 1, angle: { from: -0.4, to: 0.4 }, duration: 1700, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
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

  if (!world) for (const [x, y] of c.over || []) S.topLayer.add(S.add.image(tx(x), ty(y) - 40, 'c17_overpipe').setAlpha(0.92));
  if (!world || world.smog) weather(S, id);

  // Drop spots: a gold ring on the ground and a label over it.
  if (c.stations) st.stations = c.stations.map(s => {
    const x = tx(s.at[0]), y = ty(s.at[1]);
    const ring = S.add.image(x, y - 2, 'c17_ring').setVisible(false);
    ring.zy = -4e7;   // on the ground, over the paving and the rails
    S.layer.add(ring);
    S.tweens.add({ targets: ring, alpha: 0.55, scaleX: 1.12, scaleY: 1.12, duration: 600, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
    const tag = txt(S, x, y - 44, 'Drop here: ' + s.name, { ox: 0.5, color: '#ffd75e' }).setVisible(false);
    S.topLayer.add(tag);
    return { ...s, x, y, ring, tag };
  });

  // what you carry floats over your head
  st.carryImg = S.add.image(S.px, S.py - 30, 'c17_' + (f[P + 'carryItem'] || 'coal')).setVisible(!!f[P + 'carrying']);
  S.topLayer.add(st.carryImg);
  showDropSpots(S);
}

// ---------------------------------------------------------------- the world around you

// This chapter's own ground and walls replace the shared ones, and three
// layers of grey city stand far off above the roofs.
function ownGround(S, id, area) {
  const key = 'c17_ground_' + id;
  paintGround(S, key, area.map, id, 0);
  paintGround(S, key + '_b', area.map, id, 1);
  S.groundKey = key;
  S.ground.setTexture(key);
  [0.6, 0.38, 0.18].forEach((drag, n) => {
    const img = S.add.image(0, 0, 'c17_sky' + n).setOrigin(0);
    img.zy = -9e7 + n;
    S.layer.add(img);
    S.c17.sky.push({ img, drag });
  });
}

// Where smoke and steam leave each big picture: [right of centre, above the foot].
const SMOKE = { c17_mill: [88, 112], c17_engine: [20, 74], c17_rowhouse: [-40, 70], c17_loco: [-36, 56], c17_train: [-96, 58],
  c17_steamer: [-4, 96], c17_bigstack: [0, 214], c17_bigpipe: [-6, 150] };
const GLOWS = { c17_lamp: [0, 40, 0.8], c17_bigdoor: [0, 6, 1], c17_engine: [16, 16, 0.9], c17_townhouse: [0, 24, 1.1], c17_musichall: [0, 26, 1.4], c17_station: [0, 40, 1.8] };

// Lamps glow, chimneys smoke and the great wheels turn.
function live(S, img, key) {
  const x = img.x, y = img.y;
  if (key === 'c17_bigwheel') {
    img.setOrigin(0.5).setY(y - 46);
    img.zy = y;
    S.tweens.add({ targets: img, angle: 360, duration: 9000, repeat: -1 });
  }
  const g = GLOWS[key];
  if (g) {
    const glow = S.add.image(x + g[0], y - g[1], 'c17_glow').setBlendMode('ADD').setScale(g[2]);
    S.topLayer.add(glow);
    S.tweens.add({ targets: glow, alpha: 0.7, duration: 500 + (x % 7) * 130, yoyo: true, repeat: -1 });
  }
  const m = SMOKE[key];
  if (!m) return;
  for (let i = 0; i < 3; i++) {
    const p = S.add.image(x + m[0], y - m[1], 'c17_puff').setAlpha(0);
    S.topLayer.add(p);
    S.tweens.add({ targets: p, x: p.x + 26, y: p.y - 44, scale: { from: 0.5, to: 2 }, alpha: { from: 0.75, to: 0 }, duration: 3300, delay: i * 1100, repeat: -1 });
  }
}

// Screen-wide layers: drifting smog, rain or soot, and iron hanging in front.
function weather(S, id) {
  const st = S.c17, keep = o => { st.fx.push(o); return o; };
  for (let i = 0; i < 3; i++) st.fog.push({ x: i * 280, y: 60 + i * 66, img: keep(S.add.image(0, 0, 'c17_fog').setScale(1.6).setDepth(62).setAlpha(0.6)) });
  const rain = id === 'mill' || id === 'london' || id === 'station';
  for (let i = 0; i < (rain ? 46 : 28); i++) {
    const o = keep(rain ? S.add.rectangle(rand(0, W), rand(16, H), 1, 6, 0xaab8d0, 0.45).setAngle(14)
      : S.add.rectangle(rand(0, W), rand(16, H), 2, 2, i % 5 ? 0x141019 : 0xffb454, 0.7));
    o.setDepth(63);
    st.drops.push({ o, vx: rain ? -55 : -9, vy: rain ? rand(210, 270) : rand(10, 26) });
  }
  keep(S.add.image(0, 0, 'vignette').setOrigin(0).setDisplaySize(W, H).setDepth(67).setAlpha(0.8));
}

function animate(S, dt) {
  const st = S.c17, s = Math.min(dt, 50) / 1000;
  for (const k of st.sky) k.img.x = Math.round(S.camX * k.drag);
  // banks of fog sit over the streets and drift, so walking moves you past them
  const around = (v, span) => ((v % span) + span) % span;
  st.fog.forEach((f, i) => {
    f.x -= (7 + i * 4) * s;
    f.img.setPosition(Math.round(around(f.x - S.camX * S.Z, W + 420) - 210), Math.round(around(f.y - S.camY * S.Z + 80, H + 160) - 80));
  });
  for (const d of st.drops) {
    d.o.x += d.vx * s; d.o.y += d.vy * s;
    if (d.o.y > H - 14) { d.o.y = 16; d.o.x = rand(0, W + 40); }
    if (d.o.x < 0) d.o.x += W;
  }
}

// ---------------------------------------------------------------- acts

export function act(S, str) {
  const st = S.c17, f = flags(S);
  const [what, arg] = str.split(':');
  if (what === 'carry') {
    f[P + 'carrying'] = 1; f[P + 'carryItem'] = arg; f[P + 'carryArea'] = st.id;
    if (st.carryImg) st.carryImg.setTexture('c17_' + arg).setVisible(true);
    sfx.play('pickup');
    floatText(S, S.sx(S.px), S.sy(S.py - 34), 'Picked up ' + loadName(S, arg), '#ffd75e');
    setHud(S, hudText(S));
    showDropSpots(S);
    pickGoal(S);
  } else if (what === 'game') {
    S.time.delayedCall(120, () => minigame(S, arg));
  }
}

function dropLoad(S) {
  const f = flags(S);
  delete f[P + 'carrying']; delete f[P + 'carryItem']; delete f[P + 'carryArea'];
  if (S.c17.carryImg) S.c17.carryImg.setVisible(false);
  S.speedMul = 1;
  showDropSpots(S);
}

// ---------------------------------------------------------------- the frame

export function update(S, time, dt) {
  const st = S.c17;
  if (!st || !st.c) return;
  depthSort(S);
  animate(S, dt);
  if (st.scene) tickWorld(S, st.scene, time);
  lineCall(S);
  if (st.game && S.overlay !== st.game.root) st.game = null;   // closed some other way
  if (st.game) return;
  const f = flags(S);
  if (st.carryImg && f[P + 'carrying']) st.carryImg.setPosition(S.snap(S.px), S.snap(S.py - 30 + Math.sin(time / 200)));
  goalArrow(S, time);
  if (S.busy()) return;
  if (st.stations.length && f[P + 'carrying']) stations(S);
}

// Draw things lower on the screen in front of things higher up, so you can
// walk behind a lamp post or a mill and in front of it.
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
  const st = S.c17, f = flags(S);
  const item = f[P + 'carryItem'], job = JOBS[item];
  if (!job) return;
  for (const s of st.stations) {
    if (s.id !== STATION_FOR[item] || Math.hypot(s.x - S.px, s.y - S.py) > 24) continue;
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

const OWNERS = { line: 'foreman', crowd: 'robespierre', factory: 'engineer', alliance: 'bismarck', spot: 'cyclist', lanes: 'customs', sort: 'diplomat' };
const GAME_MUSIC = { line: 'battle', factory: 'battle', crowd: 'caravan', alliance: 'bazaar', spot: 'tavern', lanes: 'tavern', sort: 'tavern' };
// new games that took an old game's place. They keep its flags, so old saves count
const NEW = { spot: 'bikes', crowd: 'bastille' };
const TITLES = { line: 'The Factory Line', crowd: 'Storm the Bastille', factory: 'The factory floor', alliance: "Bismarck's alliances", spot: 'The Bicycle Craze', lanes: 'The settler societies', sort: 'Two alliances' };

function minigame(S, kind) {
  const st = S.c17;
  if (kind !== 'line' && !LEARN[kind] && !GAMES[kind]) return;
  const root = S.panel(TITLES[kind] || 'Test');
  skipButton(S, root, () => finish(true));
  dressPanel(S, root);            // a shaded panel with a header band
  if (LEARN[NEW[kind] || kind]) gameBackdrop(S, root, kind);    // the painted place behind the game
  const g = { kind, root, over: false };
  st.game = g;
  // each game has its own track from the existing set; the area's music returns afterwards
  const back = S.world && S.world.music || 'world';
  music.play(GAME_MUSIC[kind] || 'tavern');
  const finish = won => {
    if (g.over) return;
    g.over = true;
    music.play(back);
    S.time.delayedCall(120, () => {
      st.game = null;
      S.closeOverlay();
      if (won) {
        S.apply({ set: [P + kind + '_played'] });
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
  if (kind === 'line') playLine(S, root, finish);
  else if (GAMES[kind] && !NEW[kind]) playGame(S, root, kind, finish);
  else playLearn(S, root, LEARN[NEW[kind] || kind], finish);
}

// ---------------------------------------------------------------- the gold arrow

// Where each quest step happens: [area, what to point at]. The keys are the
// steps' "done" flags without the c17_ prefix. "what" is a person's id (or a
// list, nearest wins), a special target, or a function of the flags for steps
// that move around.
const unseen = list => f => list.filter(k => !f[P + 'seen_' + k]);
const carryTo = giver => f => (f[P + 'carrying'] ? 'station' : giver);
const GOALS = {
  dep_met: ['paris', 'deputy'],
  'forces>=3': ['paris', unseen(['pamphlet', 'potato', 'weaver'])],
  crowd_played: ['paris', 'robespierre'],
  crowd_won: ['paris', 'deputy'],
  own_met: ['mill', 'owner'],
  coal_done: ['mill', carryTo('coalman')],
  coal_won: ['mill', 'owner'],
  factory_played: ['mill', 'engineer'],
  factory_won: ['mill', 'engineer'],
  bis_met: ['berlin', 'bismarck'],
  'sides>=3': ['berlin', unseen(['liberal', 'junker', 'socialist'])],
  alliance_played: ['berlin', 'bismarck'],
  alliance_won: ['berlin', 'bismarck'],
  pank_met: ['london', 'pankhurst'],
  pet_done: ['london', carryTo('organizer')],
  pet_won: ['london', 'pankhurst'],
  spot_played: ['london', 'cyclist'],
  spot_won: ['london', 'cyclist'],
  fed_met: ['sydney', 'speaker'],
  wool_done: ['sydney', carryTo('grower')],
  wool_won: ['sydney', 'speaker'],
  lanes_played: ['sydney', 'customs'],
  lanes_won: ['sydney', 'customs'],
  st_met: ['station', 'master'],
  fl_done: ['station', carryTo('flower')],
  fl_won: ['station', 'master'],
  sort_played: ['station', 'diplomat'],
  sort_won: ['station', 'diplomat'],
  shards: [null, 'shard'],
  never: ['station', 'gate'],
};

// "c17_coal_done" -> "coal_done", "c17_forces>=3" -> "forces>=3", "shards>=18" -> "shards"
const stepKey = s => { const k = [].concat(s.done)[0].replace(P, ''); return k.startsWith('shards') ? 'shards' : k; };
const goalOf = s => s && (GOALS[stepKey(s)] || s.door);

// The goal line and arrow follow the first unfinished step that happens in
// the area you are in, else the first unfinished step anywhere.
function pickGoal(S) {
  const st = S.c17;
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
  const st = S.c17, g = st.goal;
  if (!g) return null;
  const f = flags(S);
  const [area] = g;
  let what = g[1];
  if (typeof what === 'function') what = what(f);
  const me = { x: S.px, y: S.py };
  const near = list => list.sort((a, b) => dist(a, me) - dist(b, me))[0] || null;
  const exitSpot = to => {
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
    return left.length ? exitSpot(left[0][0]) : null;
  }
  if (area && area !== st.id) return exitSpot(area);
  if (what === 'station') {
    const open = st.stations.filter(s => s.id === STATION_FOR[f[P + 'carryItem']]);
    return near(open.map(s => ({ x: s.x, y: s.y, h: 18 })));
  }
  if (String(what).startsWith('door:')) return doorTarget(S, what);
  if (what === 'gate') return S.gate ? { x: S.gate.x, y: S.gate.y, h: 40 } : null;
  const names = [].concat(what);
  return near(S.npcs.filter(n => names.includes(n.def.id) && n.img.visible && n.x > -900).map(n => ({ x: n.x, y: n.y, h: 34 })));
}

function goalArrow(S, time) {
  const st = S.c17, a = st.goalArrow;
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

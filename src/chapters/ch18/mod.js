// Chapter 18: Industrialization and Imperialism. The chapter's own gameplay.
//
// The world data (data/chapters/ch18-industrialization-imperialism.json, made
// by tools/build_ch18_world.py) puts a "c18" block on each area. This module
// reads it and adds what makes each place play differently:
//   batavia   the Dutch headquarters on Java, 1750s: hear three witnesses, put
//             the mapmaker's story in order, carry chests out to the villa
//   plassey   Bengal, 1757: walk Clive's camp, then buy the nawab's commanders
//   calcutta  the 1830s: carry English books to the school, then the
//             schoolmaster's matching lesson
//   delhi     1857: hear three sides of the rebellion, then spot the odd one out
//   natal     South Africa, 1879: Zulu, Boer and British, then hold the border
//   honolulu  Hawaii, 1893: carry cane to the sugar mill, then sail the steamer
//             between the two kinds of colony. The rift gate is here.
// Three games are this chapter's own (games.js: the camp at Plassey, the Natal
// border map, the Honolulu steamer), three are learning templates
// (src/minigames/learn/ch18.js).
//
// launch.js imports this file (world.module) and calls boot. WorldScene calls
// create, enterArea, update and act (an "act" is {mod: "..."} in the data).
// Every flag this chapter keeps starts with "c18_".

import { doorTarget } from '../../core/indoor.js';
import { skipButton } from '../../core/testmode.js';
import { paintArt, paintGround, PAL } from './art.js';
import { TILE } from '../../core/tiles.js';
import { txt, burst, floatText } from '../../core/ui.js';
import { sfx } from '../../core/sfx.js';
import { rand } from '../../core/util.js';
import { W, H } from '../../config.js';
import { playLearn } from '../../minigames/learn.js';
import { LEARN } from '../../minigames/learn/ch18.js';
import { playGame, GAMES } from './games.js';
import { buildWorld, tickWorld, paintWorlds } from '../../core/worldkit.js';
import { WORLDS } from './worlds.js';

const ITEM_NAMES = { chest: 'a sea chest', book: 'English books', cane: 'a bundle of sugar cane' };
// Each load has one place to go, a counter, a "done" flag and the flag that starts the job.
const STATION_FOR = { chest: 'villa', book: 'school', cane: 'mill' };
const JOBS = {
  chest: { count: 'c18_chests_n', done: 'c18_chests_done', start: 'c18_merchant_met', need: 3, color: 0x9a6a3a, label: 'Chests at the villa',
           finish: ["Merchant's Wife", 'All three chests are here, and nothing is broken. Go and tell my husband.'] },
  book: { count: 'c18_books_n', done: 'c18_books_done', start: 'c18_mac_met', need: 3, color: 0x6fa8ff, label: 'Books on the school shelf',
          finish: ['Schoolmaster', 'Three English books. Mister Macaulay will want to know they arrived.'] },
  cane: { count: 'c18_cane_n', done: 'c18_cane_done', start: 'c18_planter_met', need: 3, color: 0x9aa84a, label: 'Cane at the mill',
          finish: ['Mill Hand', 'That is three bundles in the crusher. The planter owes you a word.'] },
};

// One trip: a single pickup holds every load the job still needs.
const MANY = { chest: 'sea chests', book: 'English books', cane: 'bundles of sugar cane' };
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
  const st = S.c18 = { people: [], decor: [], stations: [], marks: [] };
  st.hudBg = S.add.rectangle(2, 17, 10, 13, 0x000000, 0.55).setOrigin(0).setDepth(100).setVisible(false);
  st.hud = txt(S, 6, 16, '', { color: '#ffd75e' }).setDepth(101);
  st.goalArrow = S.add.image(0, 0, 'c18_goal').setDepth(102).setVisible(false);
  const orig = S.refresh.bind(S);
  S.refresh = () => { orig(); refresh(S); };
}

function setHud(S, str) {
  const st = S.c18;
  st.hud.setText(str || '');
  st.hudBg.setVisible(!!str).setSize(st.hud.width + 9, 13);
}

function visible(S, def) {
  if (def.showIf && !S.ok(def.showIf)) return false;
  if (def.hideIf && S.ok(def.hideIf)) return false;
  return true;
}

// The job you are in the middle of in this area, if any.
function openJob(S) {
  const st = S.c18, f = flags(S);
  for (const s of st.stations) {
    const item = Object.keys(STATION_FOR).find(k => STATION_FOR[k] === s.id), job = JOBS[item];
    if (job && f[job.start] && !f[job.done]) return { item, job, station: s };
  }
  return null;
}

function hudText(S) {
  const f = flags(S), st = S.c18;
  if (f.c18_carrying) return 'Carrying ' + loadName(S, f.c18_carryItem);
  const open = openJob(S);
  if (open) return `${open.job.label}: ${Math.min(open.job.need, f[open.job.count] || 0)}/${open.job.need}`;
  const heard = (n, start, done, what) => (f[start] && !f[done] && (f[n] || 0) < 3 ? `${what}: ${f[n] || 0}/3` : '');
  if (st.id === 'batavia') return heard('c18_java', 'c18_agent_met', 'c18_java_played', 'Witnesses heard');
  if (st.id === 'plassey') return heard('c18_plassey', 'c18_clive_met', 'c18_plan_played', "Clive's camp");
  if (st.id === 'delhi') return heard('c18_rising', 'c18_sub_met', 'c18_rising_played', 'Voices heard');
  if (st.id === 'natal') return heard('c18_natal', 'c18_zulu_met', 'c18_veld_played', 'Sides heard');
  return '';
}

function refresh(S) {
  const st = S.c18;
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
  if (st.carryImg) st.carryImg.setVisible(!!f.c18_carrying);
  // the gold ring, its sign and its label show only while there is something to bring
  const open = openJob(S);
  for (const m of st.marks) m.obj.setVisible(!!open && open.station.id === m.id);
  pickGoal(S);
}

// ---------------------------------------------------------------- areas

export function enterArea(S, id) {
  const st = S.c18;
  const area = S.area || S.world.areas[id];
  const c = area.c18;
  Object.assign(st, { id, c, people: [], decor: [], stations: [], marks: [], carryImg: null, game: null });
  if (st.fx) st.fx.forEach(o => o.destroy());
  Object.assign(st, { fx: [], drops: [], flash: null, flashT: rand(3, 9) });
  if (!c) { setHud(S, ''); return; }
  const f = flags(S);

  const world = WORLDS[id];   // the painted place, see worlds.js
  if (!world) ownGround(S, id, area);
  st.scene = world ? buildWorld(S, world) : null;
  weather(S, id);

  // A load does not travel between times and places.
  if (f.c18_carrying && f.c18_carryArea !== id) dropLoad(S);

  // Buildings, ships and props, each with its own shading and shadow.
  if (!world) for (const [key, x, y, opt] of c.decor || []) {
    const img = S.add.image(tx(x) + ((opt && opt.dx) || 0), y * TILE + 16, key).setOrigin(0.5, 1);
    if (opt && opt.flat) img.zy = -5e7;   // laid on the ground: everyone walks over it
    S.layer.add(img);
    st.decor.push({ img, key, x, y, opt });
    if (SMOKE[key]) smoke(S, img.x + SMOKE[key][0], img.y - SMOKE[key][1]);
    // ships ride the swell
    if (/ship/.test(key)) {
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

  // Places to bring a load: a gold ring on the ground, a signpost and a name.
  if (c.stations) {
    st.stations = c.stations.map(s => ({ ...s, x: tx(s.at[0]), y: ty(s.at[1]) }));
    for (const s of st.stations) {
      const ring = S.add.image(s.x, s.y - 3, 'c18_ring');
      S.shadows.add(ring);
      S.tweens.add({ targets: ring, alpha: { from: 1, to: 0.55 }, duration: 700, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
      const sign = S.add.image(s.x + 22, s.at[1] * TILE + 15, 'c18_sign').setOrigin(0.5, 1);
      S.layer.add(sign);
      const label = txt(S, s.x, s.y - 30, s.name, { ox: 0.5, color: '#ffd75e', title: true });
      label.setStroke('#120a18', 3);
      S.topLayer.add(label);
      for (const obj of [ring, sign, label]) st.marks.push({ id: s.id, obj });
    }
  }

  // what you carry floats over your head
  st.carryImg = S.add.image(S.px, S.py - 30, 'c18_' + (f.c18_carryItem || 'chest')).setVisible(!!f.c18_carrying);
  S.topLayer.add(st.carryImg);
}

// ---------------------------------------------------------------- the world around you

// This chapter's own ground and walls replace the shared ones.
function ownGround(S, id, area) {
  const key = 'c18_ground_' + id;
  paintGround(S, key, area.map, id);
  for (const o of [...S.topLayer.list]) if (o.texture && o.texture.key === S.groundKey + '_top') o.destroy();
  S.groundKey = key;
  S.ground.setTexture(key);
  S.topLayer.addAt(S.add.image(0, 0, key + '_top').setOrigin(0), 0);
  // banner cloth on every pole
  area.map.forEach((row, y) => [...row].forEach((ch, x) => {
    if (ch !== 'Z' && ch !== '"') return;
    const flag = S.add.image(x * TILE + 9, y * TILE - 22, ch === 'Z' ? 'c18_flag_uk' : 'c18_flag_na').setOrigin(0, 0);
    S.topLayer.add(flag);
    S.tweens.add({ targets: flag, scaleX: 0.72, duration: 420 + x * 9, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
  }));
}

// Where smoke leaves a big picture: [right of centre, above the foot].
const SMOKE = { c18_steamship: [0, 62], c18_mill: [14, 78], c18_hut: [0, 34], c18_barracks: [30, 50] };
function smoke(S, x, y) {
  for (let i = 0; i < 3; i++) {
    const p = S.add.image(x, y, 'c18_puff').setAlpha(0);
    S.topLayer.add(p);
    S.tweens.add({ targets: p, x: x + 24, y: y - 40, scale: { from: 0.5, to: 1.9 }, alpha: { from: 0.8, to: 0 }, duration: 3000, delay: i * 1000, repeat: -1 });
  }
}

// Screen-wide layers: light, monsoon rain or blown dust and palm fronds hanging
// in front. Cloud shadows come from the shared world, so they stay on the land.
const SKY = {
  batavia: { tint: 0xffb46a, a: 0.04, n: 22 }, plassey: { tint: 0x14283c, a: 0.13, n: 55 },
  calcutta: { tint: 0x2a5a70, a: 0.06, n: 40 }, delhi: { tint: 0xff6a2a, a: 0.05, n: 22, dust: 0xffb46a },
  natal: { tint: 0xffd27a, a: 0.07, n: 22, dust: 0xe8d09a }, honolulu: { tint: 0x6ad0ff, a: 0.05, n: 18, dust: 0xffb0c4 },
};
function weather(S, id) {
  const st = S.c18, k = SKY[id] || SKY.batavia, keep = o => { st.fx.push(o); return o; };
  keep(S.add.rectangle(0, 0, W, H, k.tint, k.a).setOrigin(0).setDepth(61));
  for (let i = 0; i < k.n; i++) {
    const o = keep(!k.dust ? S.add.rectangle(rand(0, W), rand(16, H), 1, 7, 0xbfe0ea, 0.45).setAngle(16)
      : S.add.rectangle(rand(0, W), rand(16, H), 2, id === 'honolulu' ? 2 : 1, k.dust, 0.75));
    o.setDepth(63);
    st.drops.push({ o, vx: k.dust ? rand(18, 48) : -70, vy: k.dust ? rand(-4, 16) : rand(230, 300) });
  }
  if (!k.dust) st.flash = keep(S.add.rectangle(0, 0, W, H, 0xdff0ff, 0).setOrigin(0).setDepth(64));
  keep(S.add.image(0, 0, 'vignette').setOrigin(0).setDisplaySize(W, H).setDepth(67).setAlpha(0.7));
  keep(S.add.rectangle(0, 0, W, 2, parseInt(PAL.iron.slice(1), 16)).setOrigin(0).setDepth(68));
}

function animate(S, dt) {
  const st = S.c18, s = Math.min(dt, 50) / 1000;
  for (const d of st.drops) {
    d.o.x += d.vx * s; d.o.y += d.vy * s;
    if (d.o.y > H - 8 || d.o.y < 14) { d.o.y = d.vy > 100 ? 16 : rand(16, H - 8); d.o.x = rand(0, W + 40); }
    if (d.o.x < 0) d.o.x += W;
    if (d.o.x > W + 40) d.o.x -= W;
  }
  if (st.flash) {
    st.flashT -= s;
    if (st.flashT <= 0) { st.flashT = rand(7, 15); st.flash.setAlpha(0.35); S.tweens.add({ targets: st.flash, alpha: 0, duration: 350 }); }
  }
}

// ---------------------------------------------------------------- acts

export function act(S, str) {
  const st = S.c18, f = flags(S);
  const [what, arg] = str.split(':');
  if (what === 'carry') {
    if (!JOBS[arg]) return;
    f.c18_carrying = 1; f.c18_carryItem = arg; f.c18_carryArea = st.id;
    if (st.carryImg) st.carryImg.setTexture('c18_' + arg).setVisible(true);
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
  delete f.c18_carrying; delete f.c18_carryItem; delete f.c18_carryArea;
  if (S.c18.carryImg) S.c18.carryImg.setVisible(false);
  S.speedMul = 1;
}

// ---------------------------------------------------------------- the frame

export function update(S, time, dt) {
  const st = S.c18;
  if (!st || !st.c) return;
  if (st.scene) tickWorld(S, st.scene, time);
  depthSort(S);
  animate(S, dt);
  if (st.game && S.overlay !== st.game.root) st.game = null;   // closed some other way
  if (st.game) return;
  const f = flags(S);
  if (st.carryImg && f.c18_carrying) st.carryImg.setPosition(S.snap(S.px), S.snap(S.py - 30 + Math.sin(time / 200)));
  goalArrow(S, time);
  if (S.busy()) return;
  if (st.stations.length && f.c18_carrying) stations(S);
}

// Draw things lower on the screen in front of things higher up, so you can
// walk behind a house or a tent and in front of it.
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
  const st = S.c18, f = flags(S);
  const job = JOBS[f.c18_carryItem];
  if (!job) return;
  for (const s of st.stations) {
    if (s.id !== STATION_FOR[f.c18_carryItem] || Math.hypot(s.x - S.px, s.y - S.py) > 24) continue;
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

// Who runs each game, its title, and the painting behind it.
const OWNERS = { java: 'mapmaker', plan: 'clive', reform: 'teacher', rising: 'scribe', veld: 'elder', kinds: 'mteacher', congo: 'boatman' };
const TITLES = {
  java: 'How a company took an island', plan: 'Plassey: won before it began', reform: "The schoolmaster's lesson",
  rising: 'The rising of 1857', veld: 'Hold the border of Zululand', kinds: 'The steamer and the two colonies', congo: "The Rubber King's Secret",
};
const BACKDROPS = { java: 'c18_bg_java', reform: 'c18_bg_reform', rising: 'c18_bg_rising' };

function minigame(S, kind) {
  const st = S.c18;
  if (!(GAMES[kind] || LEARN[kind]) || S.overlay) return;
  const root = S.panel(TITLES[kind] || 'Test');
  skipButton(S, root, () => finish(true));
  // a painted backdrop behind the learning games (games.js paints its own fields)
  const bg = BACKDROPS[kind];
  if (bg && S.textures.exists(bg)) root.add(S.add.image(44, 46, bg).setOrigin(0));
  const g = { kind, root, over: false };
  st.game = g;
  const finish = won => {
    if (g.over) return;
    g.over = true;
    S.time.delayedCall(120, () => {
      st.game = null;
      S.closeOverlay();
      if (won) {
        S.apply({ set: ['c18_' + kind + '_played'] });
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
const unheard = (...ids) => f => ids.filter(k => !f['c18_seen_' + k]);
const haul = giver => f => (f.c18_carrying ? 'station' : giver);
const GOALS = {
  c18_agent_met: ['batavia', 'agent'],
  'c18_java>=3': ['batavia', unheard('envoy', 'soldier', 'clerk')],
  c18_java_played: ['batavia', 'mapmaker'],
  c18_java_won: ['batavia', 'agent'],
  c18_merchant_met: ['batavia', 'merchant'],
  c18_chests_done: ['batavia', haul('porter')],
  c18_chests_won: ['batavia', 'merchant'],
  c18_clive_met: ['plassey', 'clive'],
  'c18_plassey>=3': ['plassey', unheard('sepoy', 'spy', 'banker')],
  c18_plan_played: ['plassey', 'clive'],
  c18_plan_won: ['plassey', 'clive'],
  c18_mac_met: ['calcutta', 'macaulay'],
  c18_books_done: ['calcutta', haul('docker')],
  c18_books_won: ['calcutta', 'macaulay'],
  c18_reform_played: ['calcutta', 'teacher'],
  c18_reform_won: ['calcutta', 'teacher'],
  c18_sub_met: ['delhi', 'subedar'],
  'c18_rising>=3': ['delhi', unheard('prince', 'weaver', 'sikh')],
  c18_rising_played: ['delhi', 'scribe'],
  c18_rising_won: ['delhi', 'scribe'],
  c18_zulu_met: ['natal', 'induna'],
  'c18_natal>=3': ['natal', unheard('redcoat', 'boer', 'engineer')],
  c18_veld_played: ['natal', 'elder'],
  c18_veld_won: ['natal', 'induna'],
  c18_congo_played: ['natal', 'boatman'],
  c18_congo_won: ['natal', 'boatman'],
  c18_planter_met: ['honolulu', 'planter'],
  c18_cane_done: ['honolulu', haul('worker')],
  c18_cane_won: ['honolulu', 'planter'],
  c18_kinds_played: ['honolulu', 'mteacher'],
  c18_kinds_won: ['honolulu', 'mteacher'],
  'shards>=18': [null, 'shard'],
  c18_never: ['honolulu', 'gate'],
};
const SHARDS = 'shards>=18', GATE = 'c18_never';

const stepKey = s => [].concat(s.done)[0];
const goalOf = s => s && (GOALS[stepKey(s)] || s.door);

// The goal line and arrow follow the first unfinished step that happens in
// the area you are in, else the first unfinished step anywhere.
function pickGoal(S) {
  const st = S.c18, f = flags(S);
  const steps = [];
  for (const q of S.world.quests || []) {
    if (q.start && !S.ok(q.start)) continue;
    const step = q.steps.find(x => !S.ok(x.done));
    if (step) steps.push(step);
  }
  const here = steps.find(x => (goalOf(x) || [])[0] === st.id);
  // shards are everywhere: chase them only when nothing else is left
  const pick = here || steps.find(x => stepKey(x) !== SHARDS && stepKey(x) !== GATE) || steps[0];
  if (pick) { st.goal = goalOf(pick) || null; S.goalText = pick.text; }
  else st.goal = S.state.shards >= S.need ? GOALS[GATE] : GOALS[SHARDS];
  if (st.goal === GOALS[SHARDS] && S.state.shards >= S.need) { st.goal = GOALS[GATE]; S.goalText = 'Enter the rift in Honolulu'; }
  // with a load in your arms the only goal is the gold ring
  if (f.c18_carrying && f.c18_carryArea === st.id) {
    const s = st.stations.find(x => x.id === STATION_FOR[f.c18_carryItem]);
    if (s) { st.goal = [st.id, 'station']; S.goalText = `Take ${loadName(S, f.c18_carryItem)} to the gold ring: ${s.name}`; }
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
  const st = S.c18, g = st.goal;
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
    const open = st.stations.filter(s => s.id === STATION_FOR[f.c18_carryItem]);
    return near(open.map(s => ({ x: s.x, y: s.y, h: 18 })));
  }
  if (String(what).startsWith('door:')) return doorTarget(S, what);
  if (what === 'gate') return S.gate ? { x: S.gate.x, y: S.gate.y, h: 40 } : null;
  const names = [].concat(what);
  return near(S.npcs.filter(n => names.includes(n.def.id) && n.img.visible && n.x > -900).map(n => ({ x: n.x, y: n.y, h: 34 })));
}

function goalArrow(S, time) {
  const st = S.c18, a = st.goalArrow;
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

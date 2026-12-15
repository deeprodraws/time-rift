// The bots for the watch page (see watch.js). Kept apart so node can run them
// (tools/watch/sim.mjs) against the real bosses.
import { admiral, __ST as admST } from '../../src/chapters/ch16/admiral.js';
import { overseer, __ST as ovST } from '../../src/chapters/ch17/overseer.js';
import { dirOf } from '../../src/core/heroanim.js';
import { Emitter } from '../../src/core/util.js';
import { W } from '../../src/config.js';

const REACH = 130;
let say = () => {};

export const FIGHTS = [
  {
    script: admiral, st: admST, bot: admiralBot, friend: admiralFriend,
    intro: 'Chapter 16: the Iron Admiral. YOU are the knight, FRIEND is the archer.',
    phase: {
      1: 'Phase 1: his gun crew runs to the side with more heroes. FRIEND stays right, so the left hatch opens for YOU.',
      2: 'Phase 2: a tower shoots until it runs out of powder, then its hatch opens. Sink the supply boats.',
      3: 'Phase 3: he drags merchant ships in. Shoot the rope and they sail for you.'
    },
    won: 'The Admiral limps away. Next: chapter 17.'
  },
  {
    script: overseer, st: ovST, bot: overseerBot, friend: overseerFriend,
    intro: 'Chapter 17: the Iron Overseer. Same two heroes.',
    phase: {
      1: 'Phase 1: the belt pulls you right. Dodge the steam and break the three valves together.',
      2: 'Phase 2: shoot the gear on his arm to jam it, so workers get out the gate.',
      3: 'Phase 3: hold all five levers at once. The heroes take two, workers take three.'
    },
    won: 'The furnace goes dark. Back to chapter 16.'
  }
];

// ---------------------------------------------------------------- pretend room

let db = {};
export function fakeRoom(uid) {
  const r = new Emitter();
  r.uid = uid; r.migrating = false; r.ref = p => p;
  Object.defineProperty(r, 'players', { get: () => db });
  r.fb = { api: {
    set: async (path, v) => { const u = path.split('/')[1]; (db[u] = db[u] || {}).fight = JSON.parse(JSON.stringify(v)); },
    remove: async path => { const u = path.split('/')[1]; if (db[u]) delete db[u].fight; }
  } };
  return r;
}

// ---------------------------------------------------------------- helpers

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const inReach = (from, t) => Math.hypot(t.x - from.x, t.y - (from.y - 14)) <= REACH - 4;

// Where it is unsafe to stand soon: shells about to land, steam, the arm.
function danger(G, F, x, y) {
  let ax = 0, ay = 0, hot = false, soon = false;
  for (const s of G.shells) {
    const t = s.left + Math.max(0, s.fly);
    if (t > 1300) continue;
    const dx = x - s.x, dy = (y - s.y) * 1.7, d = Math.hypot(dx, dy);
    if (d < 30) { hot = true; ax += (dx || 1) / (d || 1); ay += dy / (d || 1); if (t < 420) soon = true; }
  }
  const ST = F.st();
  if (F.script === overseer && ST) {
    (ST.jets || []).forEach(j => {
      if (Math.abs(x - j.x) < 22 && (j.left < 1000)) { hot = true; ax += x >= j.x ? 1 : -1; if (j.left < 320) soon = true; }
    });
    const a = ST.arm;
    if (a && (a.state === 'warn' || a.state === 'down') && a.at && Math.abs(x - a.at.x) < 30 && Math.abs(y - a.at.y) < 22) {
      hot = true; ax += x >= a.at.x ? 1 : -1; ay += y >= a.at.y ? 0.6 : -0.6; if (a.state === 'down' || a.warnLeft < 320) soon = true;
    }
  }
  return hot ? { ax, ay, soon } : null;
}

// Steer the real hero toward a spot, dodging, and shoot what is open in reach.
function drive(G, F, goal) {
  const h = G.hero, A = G.script.area;
  const risk = danger(G, F, h.x, h.y);
  if (risk) {
    const n = Math.hypot(risk.ax, risk.ay) || 1;
    goal = { x: h.x + risk.ax / n * 44, y: h.y + risk.ay / n * 44 };
  }
  G.target = { x: clamp(goal.x, 18, W - 18), y: clamp(goal.y, A.top, A.bottom) };
  if (Math.hypot(G.target.x - h.x, G.target.y - h.y) < 4) G.target = null;
  if (risk && risk.soon && G.dashCool <= 0) {
    const n = Math.hypot(risk.ax, risk.ay) || 1;
    G.face = { x: risk.ax / n, y: risk.ay / n };
    G.dash();
  }
  if (G.shotCool <= 0 && G.script.targets(G).some(t => t.open && inReach(h, t))) G.shoot();
}

// ---------------------------------------------------------------- ch16 bots

function admiralBot(G, F) {
  const h = G.hero, ST = F.st();
  const open = G.script.targets(G).filter(t => t.open);
  const pick = open.find(t => t.rope) || open.find(t => t.supply) ||
    open.find(t => t.escort && dist(t, h) < 110) ||
    open.filter(t => t.side).sort((a, b) => dist(a, h) - dist(b, h))[0];
  let goal;
  if (!pick) {
    if (G.phase === 2 && ST) {   // stand under the tower with powder left, so it wastes it
      const side = ST.ammo.L > 0 ? 'L' : 'R';
      goal = { x: side === 'L' ? 96 : 384, y: 200 + Math.sin(G.clock / 700) * 20 };
    } else goal = { x: 120, y: 200 + Math.sin(G.clock / 900) * 18 };
  } else if (pick.side) goal = { x: pick.x + (pick.side === 'L' ? 26 : -26), y: 186 };
  else if (pick.rope) goal = { x: pick.x, y: 204 };
  else if (pick.supply) goal = { x: pick.x + (pick.x < 240 ? 46 : -46), y: pick.y + 10 };
  else goal = { x: h.x, y: h.y };
  drive(G, F, goal);
}

function admiralFriend(G, F, f, dt) {
  const wob = G.clock / 800;
  f.goal = { x: 372 + Math.sin(wob) * 28, y: 204 + Math.cos(wob * 1.3) * 18 };
  f.shotIn -= dt;
  if (f.shotIn > 0) return;
  const right = G.script.targets(G).filter(t => t.x > 240 && inReach(f, t));
  const t = right.find(t => t.open) || right.find(t => t.side);
  if (!t) return;
  f.shotIn = 600;
  shootFrom(f, t);
  if (t.side && t.open) f.dl += { 1: 4, 2: 5, 3: 4 }[G.phase];
}

// ---------------------------------------------------------------- ch17 bots

function overseerBot(G, F) {
  const ST = F.st(), h = G.hero;
  let goal = { x: 240, y: 224 };
  if (G.phase === 1) {
    const valves = G.script.targets(G).filter(t => t.valve).sort((a, b) => a.x - b.x);
    const v = valves[0];
    if (v) goal = { x: v.x - 10, y: 186 };
  } else if (G.phase === 2) {
    const gear = G.script.targets(G).find(t => t.gear);
    if (gear) goal = { x: gear.x - 20, y: 238 };
  } else {
    // hold the middle lever, but run to jam the arm when it goes for a worker
    goal = { x: 240, y: 224 };
    const gear = G.script.targets(G).find(t => t.gear);
    const a = ST && ST.arm;
    if (gear && gear.open && a && a.state === 'warn' && a.at) {
      goal = { x: a.at.x + clamp(240 - a.at.x, -105, 105), y: 224 };
      if (Math.abs(goal.x - h.x) > 50 && G.dashCool <= 0) { G.target = goal; G.face = { x: Math.sign(goal.x - h.x), y: 0 }; G.dash(); }
    }
  }
  drive(G, F, goal);
}

function overseerFriend(G, F, f, dt) {
  const ST = F.st();
  if (!ST) return;
  f.shotIn -= dt;
  if (G.phase === 1) {
    f.x = clamp(f.x + (ST.beltV || 0) * dt / 1000, 16, W - 16);   // the belt takes them too
    const valves = G.script.targets(G).filter(t => t.valve).sort((a, b) => b.x - a.x);
    const v = valves[0];
    f.goal = v ? { x: v.x + 8, y: 196 } : { x: f.x, y: 200 };
    const risk = danger(G, F, f.x, f.y);
    if (risk) f.goal = { x: f.x + Math.sign(risk.ax || 1) * 44, y: f.y };
    if (v && f.shotIn <= 0 && inReach(f, v)) {
      f.shotIn = 520;
      shootFrom(f, v);
      const i = ST.valves.indexOf(v.valve);
      f.o.vh = f.o.vh || [0, 0, 0];
      f.o.vh[i]++;
    }
  } else if (G.phase === 2) {
    f.x = clamp(f.x + (ST.beltV || 0) * dt / 1000, 16, W - 16);
    const gear = G.script.targets(G).find(t => t.gear);
    f.goal = gear ? { x: clamp(gear.x + 26, 30, 450), y: 222 } : { x: 300, y: 222 };
    const risk = danger(G, F, f.x, f.y);
    if (risk) f.goal = { x: f.x + Math.sign(risk.ax || 1) * 44, y: f.y };
    if (gear && gear.open && f.shotIn <= 0 && inReach(f, gear)) { f.shotIn = 900; shootFrom(f, gear); }
    f.saveIn -= dt;   // their own workers get out on their own computer
    if (f.saveIn <= 0) { f.saveIn = 9000; f.o.s = (f.o.s || 0) + 1; }
  } else {
    f.goal = { x: 330, y: 224 };
    f.dl = G.dealt;   // they hold too, so their computer counts the same hold
    const gear = G.script.targets(G).find(t => t.gear);
    if (gear && gear.open && f.shotIn <= 0 && inReach(f, gear)) { f.shotIn = 900; shootFrom(f, gear); }
  }
}

function shootFrom(f, t) {
  f.k++;
  f.tx = Math.round(t.x); f.ty = Math.round(t.y);
}

// ---------------------------------------------------------------- the friend

function newFriend() {
  return { x: 330, y: 214, d: 2, m: 0, h: 5, dn: 0, ph: 1, dl: 0, k: 0, tx: 0, ty: 0, o: {}, n: 0, shotIn: 1000, saveIn: 7000, goal: null };
}

function stepFriend(G, F, f, dt) {
  if (f.ph !== G.phase) { f.ph = G.phase; f.dl = 0; f.o = {}; f.saveIn = 7000; }
  if (!G.frozen && !G.over) F.friend(G, F, f, dt);
  f.m = 0;
  if (f.goal && !G.frozen && !G.over) {
    const dx = f.goal.x - f.x, dy = f.goal.y - f.y, d = Math.hypot(dx, dy), step = 100 * dt / 1000;
    if (d > 3) {
      f.x += dx / d * Math.min(step, d); f.y += dy / d * Math.min(step, d);
      f.d = dirOf(dx, dy); f.m = 1;
    }
  }
  f.y = clamp(f.y, G.script.area.top, G.script.area.bottom);
  f.n++;
  const { goal, shotIn, saveIn, ...pub } = f;
  pub.x = Math.round(pub.x); pub.y = Math.round(pub.y);
  if (G.over && G.won) pub.ph = G.script.phases + 1;
  db.friend.fight = JSON.parse(JSON.stringify(pub));
}

// ---------------------------------------------------------------- patches

let fightNo = 0, F = FIGHTS[0], friend = null;

// A fresh fight: the room, both seats, and what to start the arena with.
export function newFight() {
  F = FIGHTS[fightNo];
  db = { me: { name: 'YOU', cls: 'knight', tone: 0 }, friend: { name: 'FRIEND', cls: 'archer', tone: 2 } };
  friend = newFriend();
  const { goal, shotIn, saveIn, ...pub } = friend;
  db.friend.fight = { ...pub, n: 1 };   // the friend is in the room before the fight starts
  const room = fakeRoom('me');
  const players = [{ id: 'me', name: 'YOU', cls: 'knight', tone: 0 }, { id: 'friend', name: 'FRIEND', cls: 'archer', tone: 2 }];
  return { mode: 'firebase', room, players, localPlayerId: 'me', chapter: { title: F.intro, code: { arena: F.script } } };
}
export const current = () => ({ F, friend, db, fightNo });

export function install(ArenaScene, caption) {
say = caption;
const origUpdate = ArenaScene.prototype.update;
ArenaScene.prototype.update = function (time, delta) {
  const dt = Math.min(delta, 50);
  if (!this.over && !this.frozen && !this.down) F.bot(this, F);
  if (friend) stepFriend(this, F, friend, dt);
  if (this.over) say(this.won ? F.won : 'Lost this time. Trying again.');
  else if (this.phase === 1 && this.clock < 6000) say(F.intro);
  else say(F.phase[this.phase] || '');
  return origUpdate.call(this, time, delta);
};

// Cards go on by themselves after a moment.
const origBanner = ArenaScene.prototype.banner;
ArenaScene.prototype.banner = function (title, sub, then) {
  origBanner.call(this, title, sub, then);
  const wait = this.over ? 8000 : 2600;
  this.time.delayedCall(wait, () => this.input.keyboard && this.input.keyboard.emit('keydown', {}));
};

// The watching hero never runs out of hearts, so the show goes on.
const origHurt = ArenaScene.prototype.hurt;
ArenaScene.prototype.hurt = function () {
  if (this.hearts <= 1) { if (this.safeFor <= 0 && !this.frozen) { this.safeFor = 1200; this.cameras.main.shake(180, 0.009); } return; }
  return origHurt.call(this);
};

// After the fight, the next boss (or the same one again after a loss).
ArenaScene.prototype.leave = function (won) {
  if (won) fightNo = (fightNo + 1) % FIGHTS.length;
  this.scene.start('Menu');
};
}

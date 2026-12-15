// Runs the watch page's bots against the real bosses in node, no browser:
//   node tools/watch/build.mjs sim && node /tmp/watchsim.mjs
import './stubs.js';
import ArenaScene from '../../src/fight/arena.js';
import { install, newFight, current, FIGHTS } from './bots.js';

let clock = 0;
const later = [];
function mk(x, y) {
  const t = { x: x || 0, y: y || 0, scaleX: 1, scaleY: 1, list: [], texture: { key: 'k' }, active: true, height: 16, width: 16 };
  const p = new Proxy(t, { get: (o, k) => { if (k in o) return o[k]; if (k === 'then') return undefined; return (...a) => { if (k === 'setPosition') { o.x = a[0]; if (a[1] != null) o.y = a[1]; } if (k === 'setText') o.text = a[0]; return p; }; } });
  return p;
}
const factory = new Proxy({}, { get: () => (...a) => mk(typeof a[0] === 'number' ? a[0] : 0, typeof a[1] === 'number' ? a[1] : 0) });
let caption = '', started = null;
install(ArenaScene, t => { if (t !== caption) { caption = t; console.log(`  [${(clock / 1000).toFixed(1)}s] ${t}`); } });

function arena(cfg) {
  const G = new ArenaScene();
  G.init(cfg);
  G.add = factory;
  const ctx = new Proxy({}, { get: (o, k) => (k in o ? o[k] : () => ctx), set: (o, k, v) => { o[k] = v; return true; } });
  G.textures = { exists: () => false, get: () => mk(), createCanvas: () => ({ getContext: () => ctx, refresh() {}, context: ctx, getSourceImage: () => ({}) }) };
  const META = new Set(['targets', 'duration', 'ease', 'yoyo', 'onComplete', 'delay', 'repeat', 'hold', 'onUpdate', 'onStart', 'repeatDelay']);
  G.tweens = { add: o => {
    const ts = Array.isArray(o.targets) ? o.targets : o.targets ? [o.targets] : [];
    // jump straight to the end (the bosses' logic reads where things are)
    if (!o.yoyo) later.push([clock + (o.duration || 0) * 0.5, () => { for (const k in o) if (!META.has(k) && typeof o[k] === 'number') ts.forEach(t => { try { t[k] = o[k]; } catch (e) {} }); }]);
    if (o.onComplete) later.push([clock + (o.duration || 0), o.onComplete]);
    return mk();
  }, killTweensOf() {} };
  G.time = { delayedCall: (ms, f) => { later.push([clock + ms, f]); return mk(); }, addEvent: o => { const ev = { o, next: clock + o.delay, remove() { ev.dead = true; } }; G._evs = (G._evs || []).concat(ev); return ev; }, get now() { return clock; } };
  G.cameras = { main: mk() };
  G.scene = { start: key => { started = key; } };
  G.events = { once() {}, on() {}, off() {} };
  const keyStub = { isDown: false };
  const ev = () => { const l = {}; return { on(e, f) { (l[e] = l[e] || []).push(f); return this; }, off(e, f) { l[e] = (l[e] || []).filter(x => x !== f); return this; }, emit(e, d) { (l[e] || []).slice().forEach(f => f(d)); } }; };
  G.input = Object.assign(ev(), { keyboard: Object.assign(ev(), { addKeys: () => new Proxy({}, { get: () => keyStub }) }) });
  // create() builds through the factory; the stage layer too
  const realStage = null;
  return G;
}

// run the real create() with stage and art stubbed
import * as anime from '../../src/core/anime.js';
function boot(G) {
  G.A = new Proxy({}, { get: (o, k) => (k === 'bake' ? key => 'anim_' + key : k === 'destroy' || k === 'beat' ? () => {} : (...a) => mk(a[0], a[1])) });
  // what create() sets, without drawing
  const S = G.script;
  G.cls = 'knight'; G.clock = 0; G.hearts = 5; G.hp = 100; G.phase = 1; G.over = false; G.frozen = true;
  G.safeFor = 0; G.dashFor = 0; G.dashCool = 0; G.shotCool = 0; G.shells = []; G.hits = 0; G.startedAt = Date.now();
  G.dealt = 0; G.shared = {}; G.shots = 0; G.lastShot = { x: 0, y: 0 }; G.down = false; G.downFor = 0; G.ghosts = {};
  const { ArenaTeam } = TEAM;
  G.room = G.cfg.room; G.team = new ArenaTeam(G.room, () => clock); G.tone = 0;
  S.paint(G);
  G.hero = mk(S.home.x, S.home.y); G.hero.list.push(mk(), mk(), mk()); G.rider = mk(); G.sheet = false;
  G.dir = 2; G.walk = 0; G.face = { x: 0, y: -1 }; G.target = null;
  G.hpBar = { set() {} }; G.heartIcons = []; G.pips = [];
  G.keys = new Proxy({}, { get: () => ({ isDown: false }) });
  S.start(G);
  G.frozen = false;
  G.demo();
}
import * as TEAM from '../../src/fight/team.js';

let errs = 0;
function tickEvents(G) {
  later.sort((a, b) => a[0] - b[0]);
  while (later.length && later[0][0] <= clock) { const [, f] = later.shift(); try { f(); } catch (e) { if (errs++ < 5) console.error(e); } }
  (G._evs || []).forEach(ev => { while (!ev.dead && ev.next <= clock) { ev.next += ev.o.delay; try { ev.o.callback(); } catch (e) { if (errs++ < 5) console.error(e); } } });
}

for (let round = 0; round < FIGHTS.length; round++) {
  started = null;
  const cfg = newFight();
  const { F } = current();
  console.log('FIGHT', F.script.name);
  const G = arena(cfg);
  boot(G);
  let lastLog = 0, hurtCount = 0;
  const realHurt = ArenaScene.prototype.hurt;
  const t0 = clock;
  while (!started && clock - t0 < 240000) {
    clock += 16;
    tickEvents(G);
    try { G.update(clock, 16); } catch (e) { if (errs++ < 5) console.error(e); }
    if (G._skip) { G._skip = false; }
    { const st = current().F.st(); if (process.env.DBG && st && st.arm && G.phase === 2 && st.arm.state === 'warn' && (clock % 160 === 0)) console.log('W', Math.round(st.arm.img.x), Math.round(st.arm.img.y), 'hero', Math.round(G.hero.x), Math.round(G.hero.y), 'cool', Math.round(G.shotCool), 'frozen', G.frozen, 'shots', G.shots); }
    if (clock - lastLog > 5000) { lastLog = clock; const f = current().friend; console.log(`    t=${((clock - t0) / 1000).toFixed(0)}s phase ${G.phase} hp ${G.hp.toFixed(0)} hearts ${G.hearts} hero ${G.hero.x.toFixed(0)},${G.hero.y.toFixed(0)} friend ${f.x.toFixed(0)},${f.y.toFixed(0)} frozen ${G.frozen} over ${G.over}`); const st = current().F.st(); if (st.arm && G.phase >= 2) console.log('      arm', st.arm.state, Math.round(st.arm.img.x), Math.round(st.arm.img.y), 'gear', JSON.stringify(G.script.targets(G).find(t => t.gear)), 'shotCool', G.shotCool); if (G.phase === 3 && st.levers) console.log('      levers', st.levers.map(l => l.x + ':' + (l.heldBy || '-') + (l.w ? '/' + l.w.state + Math.round(l.w.img.x) + 's' + Math.round(l.w.stun) : '')).join(' '), 'arm', st.arm.state, 'held', Math.round(st.held), 'hits', G.hits, 'shots', G.shots, 'heroes', JSON.stringify(G.heroes()), 'size', G.teamSize()); }
  }
  console.log('  ended after', ((clock - t0) / 1000).toFixed(0), 's, won', G.won, 'next scene', started, 'errors', errs);
}

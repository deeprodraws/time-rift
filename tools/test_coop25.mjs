// Checks chapter 25's co-op pads (src/chapters/ch25/mod.js) without a
// browser: a pretend world scene and a pretend room. The dish job is played
// alone and by two players by walking onto the pads.
// Run: node tools/test_coop25.mjs
globalThis.window = globalThis.window || { addEventListener() {} };
globalThis.document = globalThis.document || { addEventListener() {}, createElement: () => ({ getContext: () => ({}) }) };
globalThis.localStorage = globalThis.localStorage || { getItem: () => null, setItem() {} };
globalThis.location = globalThis.location || { search: '', hostname: 'localhost', href: 'http://localhost/' };
// The minigame art builds on Phaser classes as soon as it is imported.
globalThis.Phaser = globalThis.Phaser || { GameObjects: new Proxy({}, { get: () => class {} }), Scene: class {} };
import fs from 'node:fs';
const { Emitter } = await import('../src/core/util.js');
const M = await import('../src/chapters/ch25/mod.js');
const data = JSON.parse(fs.readFileSync(new URL('../data/chapters/ch25-globalization.json', import.meta.url)));

let fails = 0;
const ok = (c, msg) => { console.log((c ? 'ok   ' : 'FAIL ') + msg); if (!c) fails++; };
const wait = ms => new Promise(r => setTimeout(r, ms));

// ---- a pretend room shared by the players
let db = {}, rooms = [];
function spread() { for (const r of rooms) { r.players = JSON.parse(JSON.stringify(db)); r.emit('change'); } }
function fakeRoom(uid) {
  const r = new Emitter();
  r.uid = uid; r.migrating = false; r.players = {}; r.ref = p => p;
  r.fb = { api: { set: async (path, v) => { const u = path.split('/')[1]; db[u] = db[u] || { name: u }; db[u].coop = v; spread(); } } };
  rooms.push(r);
  db[uid] = { name: uid };
  return r;
}

// ---- a pretend world scene. Any game object: every method hands it back.
// Text objects remember their text so the HUD can be read.
const obj = () => { const o = new Proxy({ text: '', width: 10, x: 0, y: 0, visible: true }, { get: (t, k) => (k in t ? t[k] : (t[k] = (...a) => { if (k === 'setText') t.text = a[0]; if (k === 'setVisible') t.visible = a[0]; return o; })) }); return o; };
function scene(room) {
  const ev = new Emitter(), later = [];
  const base = {
    cfg: room ? { room } : {}, events: { once: (e, f) => ev.on(e, f), emit: e => ev.emit(e), on() {} },
    state: { flags: {}, shards: 0 }, need: 18, Z: 2, camX: 0, camY: 0, px: 0, py: 0, npcs: [], said: [], floats: [],
    time: { now: 10000, delayedCall: (ms, f) => later.push(f) },
    add: new Proxy({}, { get: () => obj }), textures: { exists: () => true },
    layer: obj(), topLayer: obj(), shadows: obj(), ground: null, gate: null, playerSh: null, overlay: null,
    busy: () => false, sx: x => x, sy: y => y, snap: x => x, refresh() {}, ok: () => true, shadow: () => obj(),
    apply(d) { (d.set || []).forEach(f => { S.state.flags[f] = true; }); },
    dialog: { say: l => S.said.push(l) },
    cameras: { main: obj() }, tweens: { add() {}, killTweensOf() {} },
  };
  const S = new Proxy(base, { get: (t, k) => (k in t ? t[k] : typeof k === 'symbol' || k.startsWith('_') || k === 'then' ? undefined : obj()), set: (t, k, v) => { t[k] = v; return true; } });
  base.world = data.world;
  S.run = () => { while (later.length) later.shift()(); };
  M.create(S);
  S.area = data.world.areas.kerala;
  M.enterArea(S, 'kerala');
  return S;
}
const padAt = (S, role) => S.c25.plates.find(p => p.def.role === role);
// stand somewhere for one frame (dt ms later)
function frame(S, x, y, dt = 100) { S.px = x; S.py = y; S.time.now += dt; M.update(S, S.time.now, dt); S.run(); }
function standOn(S, role, dt) { const p = padAt(S, role); frame(S, p.x, p.y, dt); }
const away = S => frame(S, 300, 300, 1000);   // walking between pads takes a while
const step = S => S.c25.missions.dish.m.get('step', 0) || 0;
const hud = S => S.c25.coopHud.text;

// ---- alone
{
  const S = scene(null);
  standOn(S, 'crank');
  ok(/Get to the other pad: 20s/.test(hud(S)), 'solo: countdown shows while still on the first pad (' + hud(S) + ')');
  away(S);
  ok(/Step 1\/3\. Get to the other pad: \d+s/.test(hud(S)), 'solo: countdown shows after stepping off');
  standOn(S, 'tuner');
  ok(step(S) === 1, 'solo: both pads make step 1');
  for (let i = 0; i < 20; i++) standOn(S, 'tuner');
  ok(step(S) === 1, 'solo: standing still on one pad does not clear step 2');
  ok(!/Step 1\//.test(hud(S)), 'solo: no countdown left over from step 1');
  standOn(S, 'crank'); away(S); standOn(S, 'tuner');
  ok(step(S) === 2, 'solo: the two pads again make step 2');
  away(S); standOn(S, 'crank'); away(S); standOn(S, 'tuner');
  ok(S.state.flags.c25_coop_dish, 'solo: dish job done after three steps');
  ok(hud(S) === '', 'solo: HUD clears at the end');
}

// ---- two players standing still on the pads
{
  db = {}; rooms = [];
  const ra = fakeRoom('a'), rb = fakeRoom('b'); spread();
  const A = scene(ra), B = scene(rb);
  await wait(50);
  ok(!A.c25.missions.dish.m.isSolo(), 'duo: both see a partner');
  standOn(A, 'crank'); standOn(B, 'tuner'); await wait(400);
  for (let i = 0; i < 5; i++) { standOn(A, 'crank'); standOn(B, 'tuner'); await wait(60); }
  ok(step(A) === 1 && step(B) === 1, 'duo: first channel when both stand on the pads');
  for (let i = 0; i < 40; i++) { standOn(A, 'crank'); standOn(B, 'tuner'); await wait(20); }
  ok(step(A) === 1, 'duo: standing still does not clear channels 2 and 3 at once (step ' + step(A) + ')');
  for (let s = 2; s <= 3; s++) {
    away(A); away(B); await wait(300);
    for (let i = 0; i < 14; i++) { standOn(A, 'crank'); standOn(B, 'tuner'); await wait(80); }
    ok(step(A) === s && step(B) === s, `duo: stepping off and on again gives channel ${s}`);
  }
  await wait(300); A.run(); B.run();
  ok(A.state.flags.c25_coop_dish && B.state.flags.c25_coop_dish, 'duo: done for both players');
}

console.log(fails ? `\n${fails} check(s) failed` : '\nAll checks passed');
process.exit(fails ? 1 : 0);

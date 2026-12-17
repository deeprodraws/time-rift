// Checks chapter 27's co-op quests (src/chapters/ch27/coop27.js) without a
// browser: a pretend world scene and a pretend room. Each quest is played
// alone and by two players, through the same SPACE presses the game uses.
// Run: node tools/test_coop27.mjs
globalThis.window = globalThis.window || { addEventListener() {} };
globalThis.document = globalThis.document || { addEventListener() {}, createElement: () => ({ getContext: () => ({}) }) };
globalThis.localStorage = globalThis.localStorage || { getItem: () => null, setItem() {} };
import fs from 'node:fs';
const { Emitter } = await import('../src/core/util.js');
const C = await import('../src/chapters/ch27/coop27.js');
const { MISSIONS, offer, use } = C._test;
const data = JSON.parse(fs.readFileSync(new URL('../data/chapters/ch27-latin-america.json', import.meta.url)));

let fails = 0;
const ok = (c, msg) => { console.log((c ? 'ok   ' : 'FAIL ') + msg); if (!c) fails++; };
const wait = ms => new Promise(r => setTimeout(r, ms));

// ---- a pretend room shared by the players. net() starts a fresh one.
let db = {}, rooms = [];
function net() { db = {}; rooms = []; }
function spread() { const d = db, rs = rooms; for (const r of rs) { r.players = JSON.parse(JSON.stringify(d)); r.emit('change'); } }
function fakeRoom(uid) {
  const myDb = db;
  const r = new Emitter();
  r.uid = uid; r.migrating = false; r.players = {}; r.ref = p => p;
  r.fb = { api: { set: async (path, v) => { const u = path.split('/')[1]; if (myDb !== db) return; db[u] = db[u] || { name: u, cls: 'knight' }; db[u].coop = v; spread(); } } };
  rooms.push(r);
  return r;
}

// ---- a pretend world scene: just what coop27.js touches
// any game object: every method does nothing and hands the object back
const obj = () => { const o = new Proxy({}, { get: (t, k) => (k in t ? t[k] : (t[k] = () => o)) }); return o; };
function scene(room, uid) {
  const ev = new Emitter(), keys = {}, later = [];
  const S = {
    cfg: room ? { room } : {}, events: { once: (e, f) => ev.on(e, f), emit: e => ev.emit(e) },
    state: { flags: {}, area: null }, px: 0, py: 0, npcs: [], said: [],
    time: { now: 10000, delayedCall: (ms, f) => later.push(f) },
    add: { image: obj, rectangle: obj, text: obj, particles: obj, graphics: obj, circle: obj },
    layer: { add() {} }, topLayer: { add() {} },
    input: { keyboard: { on: (k, f) => { keys[k] = f; } } },
    busy: () => false, sx: x => x, sy: y => y, refresh() {},
    apply(d) { (d.set || []).forEach(f => { S.state.flags[f] = true; }); },
    dialog: { say: l => S.said.push(l) },
    cameras: { main: { scrollX: 0, scrollY: 0 } },
    tweens: { add() {}, killTweensOf() {} },
  };
  S.run = () => { while (later.length) later.shift()(); };
  if (room) seat(uid, S);
  return S;
}
function seat(uid, S) { db[uid] = db[uid] || { name: uid, cls: 'knight' }; db[uid].pos = { a: S.state.area }; spread(); }

// Stand on a spot and press SPACE there.
function press(S, s) { S.px = s.x; S.py = s.y; S.time.now += 1000; use(S, s); S.run(); }
function enterArea(S, id, uid) {
  S.state.area = id;
  if (uid) seat(uid, S);
  C.enter(S, id, data.world.areas[id].c27);
}
const spots = S => S.c27co.spots;
const spot = (S, id) => spots(S).find(s => s.id === id);

// Play one quest to the end. who(spot) picks which scene presses that spot.
async function play(mid, scenes, who) {
  for (const S of scenes) S.state.flags[MISSIONS[mid].job] = true;
  const done = () => scenes.every(S => S.state.flags[MISSIONS[mid].done]);
  for (let guard = 0; guard < 400 && !done(); guard++) {
    for (const S of scenes) S.run();
    let pressed = false;
    for (const s of spots(scenes[0]).filter(s => s.mission === mid)) {
      const P = who(s), sp = spot(P, s.id);
      if (sp && offer(P, sp)) { press(P, sp); pressed = true; if (scenes.length > 1) await wait(60); }
    }
    if (!pressed) await wait(100);
  }
  for (const S of scenes) S.run();
  return done();
}
const coopOf = id => data.world.areas[id].c27.coop || [];
for (const [mid, d] of Object.entries(MISSIONS)) ok(JSON.stringify(data).includes(d.job) && JSON.stringify(data).includes(d.done), mid + ': its job and done flags are in the quests');

for (const [mid, d] of Object.entries(MISSIONS)) {
  const S = scene(null); C.create(S); enterArea(S, d.area);
  const fin = await play(mid, [S], () => S);
  ok(fin, mid + ' solo: finished by one player');
  ok(S.said.length >= 1, mid + ' solo: the finish line is said');
}
for (const [mid, d] of Object.entries(MISSIONS)) {
  net();
  const ra = fakeRoom('A' + mid), rb = fakeRoom('B' + mid);
  const A = scene(ra, 'A' + mid), B = scene(rb, 'B' + mid);
  C.create(A); C.create(B);
  enterArea(A, d.area, 'A' + mid); enterArea(B, d.area, 'B' + mid);
  await wait(300);
  const [r0] = d.roles;
  const roleOf = s => (coopOf(d.area).find(x => x.id === s.id) || {}).role;
  const fin = await play(mid, [A, B], s => roleOf(s) === r0 ? A : B);
  ok(fin, mid + ' duo: both players get it done');
  const m = A.c27co.m[mid];
  ok(m.holder(d.roles[0]) && m.holder(d.roles[1]) && m.holder(d.roles[0]) !== m.holder(d.roles[1]), mid + ' duo: one job each');
}
console.log(fails ? fails + ' FAILED' : 'all passed');
process.exit(fails ? 1 : 0);

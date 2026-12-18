// Checks chapter 30's co-op quests (src/chapters/ch30/coop30.js) without a
// browser: a pretend world scene and a pretend room. Each quest is played
// alone and by two players, through the same SPACE presses the game uses.
// Run: node tools/test_coop30.mjs
globalThis.window = globalThis.window || { addEventListener() {} };
globalThis.document = globalThis.document || { addEventListener() {}, createElement: () => ({ getContext: () => ({}) }) };
globalThis.localStorage = globalThis.localStorage || { getItem: () => null, setItem() {} };
import fs from 'node:fs';
const { Emitter } = await import('../src/core/util.js');
const C = await import('../src/chapters/ch30/coop30.js');
const { MISSIONS, offer, use, SLABS, HITS, SERVE, STORIES } = C._test;
const K = await import('../src/chapters/ch30/kitchen.js');
const data = JSON.parse(fs.readFileSync(new URL('../data/chapters/ch30-power-conflict.json', import.meta.url)));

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

// ---- a pretend world scene: just what coop30.js touches
// any game object: every method does nothing and hands the object back
const obj = () => { const o = new Proxy({}, { get: (t, k) => (k in t ? t[k] : (t[k] = () => o)) }); return o; };
function scene(room, uid) {
  const ev = new Emitter(), keys = {}, later = [];
  const S = {
    cfg: room ? { room } : {}, events: { once: (e, f) => ev.on(e, f), emit: e => ev.emit(e), on() {}, off() {} },
    state: { flags: {}, area: null }, px: 0, py: 0, npcs: [], said: [],
    time: { now: 10000, delayedCall: (ms, f) => later.push(f) },
    add: { image: obj, rectangle: obj, text: obj, particles: obj, graphics: obj, circle: obj, container: obj, star: obj },
    panel: () => { S.overlay = obj(); return S.overlay; }, closeOverlay() { S.overlay = null; }, overlay: null,
    layer: { add() {} }, topLayer: { add() {} },
    input: { keyboard: { on: (k, f) => { keys[k] = f; }, off() {} } },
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
  C.enter(S, id, data.world.areas[id].c30);
}
const spots = S => S.c30co.spots;
const spot = (S, id) => spots(S).find(s => s.id === id);

// Cook one burger on grill spot i: wait for the green zone, flip, wait, take off.
function cook(S, i = 0) {
  const k = S.c30co.kitchen;
  k.act(i);
  for (let side = 0; side < 2; side++) { const p = k.spots[i]; S.time.now = p.t0 + p.r.side + p.r.win / 2; k.act(i); }
}
function openAt(S, id) { press(S, spot(S, id)); S.run(); return S.c30co.kitchen; }

const held = {};   // the two jobs, seen held by two different players

// Play one quest to the end with one or two scenes. who(s) picks which scene presses a spot.
async function play(mid, area, scenes, who) {
  for (const S of scenes) S.state.flags[MISSIONS[mid].job] = true;
  const done = () => scenes.every(S => S.state.flags[MISSIONS[mid].done]);
  for (let guard = 0; guard < 200 && !done(); guard++) {
    for (const S of scenes) S.run();
    const S0 = scenes[0];
    let pressed = false;
    if (mid === 'c30_burger') {
      const c = who('grill'), sv = who('pass');
      const ck = c.c30co.kitchen || openAt(c, 'grill');
      const sk = sv.c30co.kitchen || openAt(sv, 'pass');
      if (ck) cook(c);
      await wait(scenes.length > 1 ? 300 : 0);
      if (sk) { sk.serve(); sk.tick(); }
      await wait(scenes.length > 1 ? 300 : 0);
      // who has which job while both stand in the kitchen
      const h = MISSIONS[mid].roles.map(r => scenes[0].c30co.m[mid].holder(r));
      if (h[0] && h[1] && h[0] !== h[1]) held[mid] = h;
      for (const S of scenes) { const k = S.c30co.kitchen; if (k) { k.tick(); S.run(); if (k.over) k.leave(); S.run(); } }
      pressed = true;
    } else {
      const list = spots(S0);   // take turns round the spots, so both players get a go
      for (let j = 0; j < list.length; j++) {
        const s = list[(j + guard) % list.length], P = who(s.id), sp = spot(P, s.id);
        if (offer(P, sp)) { press(P, sp); pressed = true; await wait(scenes.length > 1 ? 120 : 0); break; }
      }
    }
    if (!pressed) await wait(200);
  }
  for (const S of scenes) S.run();
  return done();
}

// ---- data has the spots the code expects
const coopOf = id => data.world.areas[id].c30.coop || [];
ok(coopOf('berlin').filter(s => s.mission === 'c30_wall').length === SLABS * 2, 'Berlin has an East and a West spot for each slab');
ok(['grill', 'pass'].every(id => coopOf('moscow').some(s => s.id === id)), 'Moscow has the grill and the pass');
ok(['telex', 'f0', 'f1', 'f2'].every(id => coopOf('guatemala').some(s => s.id === id)), 'Guatemala has the telex and three families');
const steps = Object.values(data.world.quests).flatMap(q => q.steps || []);
for (const [mid, d] of Object.entries(MISSIONS)) ok(JSON.stringify(data).includes(d.job) && JSON.stringify(data).includes(d.done), mid + ': its job and done flags are in the quests');

// ---- solo: no room at all, one player does every job
for (const [mid, d] of Object.entries(MISSIONS)) {
  const S = scene(null); C.create(S); enterArea(S, d.area);
  ok(offer(S, spots(S)[0]) === null, mid + ' solo: nothing to do before the job is given');
  const fin = await play(mid, d.area, [S], () => S);
  ok(fin, mid + ' solo: finished by one player');
  ok(S.said.length === 1, mid + ' solo: the finish line is said once');
}
// the kitchen: flipping too soon does nothing, a burnt patty is scraped off,
// a slow customer walks off, and the rush gets faster
{
  const S = scene(null); C.create(S); enterArea(S, 'moscow'); S.state.flags.c30_burger_job = true;
  const k = openAt(S, 'grill'), m = S.c30co.m.c30_burger;
  k.act(0); S.time.now += 500; k.act(0);
  ok(k.spots[0] && k.spots[0].side === 1, 'too soon to flip: it stays on side 1');
  S.time.now += 60000; ok(K.zone(k.spots[0], S.time.now) === 'burnt', 'left alone it burns');
  k.act(0);
  ok(k.spots[0] === null && m.get('cooked', 0) === 0, 'a burnt patty goes in the bin');
  k.serve(); ok(m.get('served', 0) === 0, 'nothing to serve from an empty pass');
  k.tick(); const first = K.tickets(m)[0].k;
  S.time.now += 90000; k.tick();
  ok(k.walked > 0 && K.tickets(m)[0].k > first, 'a customer who waits too long walks off');
  cook(S, 2); ok(K.stock(m) === 1 && k.perfects === 2, 'two green flips in the middle are perfect');
  ok(K.rushOf(0).side > K.rushOf(2).side && K.rushOf(2).side > K.rushOf(4).side, 'each rush is faster');
  k.leave(); ok(S.overlay === null && S.c30co.kitchen === null, 'the kitchen can be left');
  const again = openAt(S, 'pass'); ok(again && K.stock(m) === 1, 'the burger is still on the pass after coming back');
}

// ---- two players in the same area: each keeps one job, both finish
for (const [mid, d] of Object.entries(MISSIONS)) {
  net();
  const ra = fakeRoom('A' + mid), rb = fakeRoom('B' + mid);
  const A = scene(ra, 'A' + mid), B = scene(rb, 'B' + mid);
  C.create(A); C.create(B);
  enterArea(A, d.area, 'A' + mid); enterArea(B, d.area, 'B' + mid);
  await wait(300);
  const [r0, r1] = d.roles;
  // A takes the first role's spots, B the second's
  const roleOf = id => (coopOf(d.area).find(s => s.id === id) || {}).role;
  const fin = await play(mid, d.area, [A, B], id => roleOf(id) === r0 ? A : B);
  ok(fin, mid + ' duo: both players get it done');
  const m = A.c30co.m[mid];
  const h = held[mid] || [m.holder(r0), m.holder(r1)];   // the kitchen lets its jobs go when you leave
  ok(h[0] && h[1] && h[0] !== h[1], mid + ' duo: one job each (' + h[0] + ', ' + h[1] + ')');
}

// ---- two players: you cannot take the job your partner holds
{
  net();
  const ra = fakeRoom('PA'), rb = fakeRoom('PB'), A = scene(ra, 'PA'), B = scene(rb, 'PB');
  C.create(A); C.create(B); enterArea(A, 'berlin', 'PA'); enterArea(B, 'berlin', 'PB');
  A.state.flags.c30_wall_job = B.state.flags.c30_wall_job = true;
  await wait(300);
  press(A, spot(A, 'e0')); await wait(300);
  press(B, spot(B, 'e1')); await wait(300);
  ok(A.c30co.m.c30_wall.get('h1', 0) === 0, 'B cannot swing from the East while A holds it');
  press(B, spot(B, 'w1')); await wait(300);
  ok(A.c30co.m.c30_wall.get('h1', 0) === 1, 'B swings from the West and A sees the crack');
}

console.log(fails ? fails + ' failed' : 'all passed');
process.exit(fails ? 1 : 0);

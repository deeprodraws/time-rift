// Checks src/core/coop.js with a pretend room (no browser, no Firebase).
// Run: node tools/test_coop.mjs
import { createMission } from '../src/core/coop.js';
import { Emitter } from '../src/core/util.js';

const db = {};                       // path -> value, shared by every pretend player
const rooms = [];
function fakeRoom(uid) {
  const r = new Emitter();
  r.uid = uid; r.migrating = false;
  r.players = {};
  r.ref = p => p;
  r.fb = { api: { set: async (path, v) => { const uidOf = path.split('/')[1]; db[uidOf] = db[uidOf] || { name: uidOf, cls: 'knight' }; db[uidOf].coop = v; spread(); } } };
  rooms.push(r);
  return r;
}
function seat(uid) { db[uid] = db[uid] || { name: uid, cls: 'knight' }; spread(); }
function leave(uid) { delete db[uid]; spread(); }
function spread() { for (const r of rooms) { r.players = JSON.parse(JSON.stringify(db)); r.emit('change'); } }
function scene(room) { const ev = new Emitter(); return { cfg: { room }, events: { once: (e, f) => ev.on(e, f), emit: e => ev.emit(e) } }; }
const wait = ms => new Promise(r => setTimeout(r, ms));
let fails = 0;
const ok = (c, msg) => { console.log((c ? 'ok   ' : 'FAIL ') + msg); if (!c) fails++; };

// Solo: no room at all.
const solo = createMission({ cfg: {}, events: { once() {} } }, 'm', ['a', 'b']);
ok(solo.isSolo(), 'no room is solo');
ok(solo.claimRole('a') && solo.claimRole('b') && solo.hasRole('b'), 'solo gets every role');
let heard = null; solo.on('k', v => { heard = v; }); solo.setState('k', 5);
ok(heard === 5 && solo.get('k') === 5, 'solo setState fires at once');

// Two players.
const ra = fakeRoom('A'), rb = fakeRoom('B');
seat('A');
const sa = scene(ra), sb = scene(rb);
const ma = createMission(sa, 'crane', ['crane', 'guide']);
ok(ma.isSolo(), 'alone in a room is solo');
seat('B');
const mb = createMission(sb, 'crane', ['crane', 'guide']);
ok(!ma.isSolo() && !mb.isSolo(), 'two seats is co-op');
ok(ma.claimRole('crane'), 'A takes crane');
await wait(300);
ok(!mb.claimRole('crane'), 'B cannot take crane');
ok(mb.claimRole('guide'), 'B takes guide');
let bSaw = null; mb.on('beam', (v, who) => { bSaw = [v, who]; });
ma.setState('beam', 2);
await wait(300);
ok(bSaw && bSaw[0] === 2 && bSaw[1] === 'A', 'B hears A set beam');
mb.setState('beam', 3); ma.setState('beam', 4);   // both change it
await wait(600);
ok(ma.get('beam') === mb.get('beam'), 'both agree after a clash (' + ma.get('beam') + ')');
ma.setState('done', true);
await wait(300);
leave('A');
ok(mb.get('done') === true, 'value stays after A leaves');
ok(mb.holder('crane') === null && mb.claimRole('crane') === true, 'crane is free once A leaves (B alone now)');
const rc = fakeRoom('C'); seat('C'); const mc = createMission(scene(rc), 'crane', ['crane', 'guide']);
await wait(600);
ok(mc.get('done') === true, 'late joiner C gets done from B');
sb.events.emit('shutdown');
ok(!sb.__coop, 'hub removed on shutdown');
console.log(fails ? fails + ' failed' : 'all passed');
process.exit(fails ? 1 : 0);

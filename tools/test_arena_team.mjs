// Checks the action arena's 1 to 4 player layer (src/fight/team.js and the team
// parts of src/fight/arena.js) without a browser: pretend rooms that share one
// pretend database, and arena scenes with every drawing call stubbed out.
// Run: node tools/test_arena_team.mjs
globalThis.window = globalThis.window || { addEventListener() {}, innerWidth: 960, innerHeight: 540, devicePixelRatio: 1 };
globalThis.document = globalThis.document || { addEventListener() {}, createElement: () => ({ getContext: () => ({}) }) };
globalThis.location = globalThis.location || { search: '', hostname: 'localhost' };
globalThis.localStorage = globalThis.localStorage || { getItem: () => null, setItem() {} };
globalThis.Phaser = { Scene: class {}, Math: { Clamp: (v, a, b) => Math.max(a, Math.min(b, v)) } };
const { Emitter } = await import('../src/core/util.js');
const { ArenaTeam } = await import('../src/fight/team.js');
const { default: ArenaScene } = await import('../src/fight/arena.js');

let fails = 0;
const ok = (c, msg) => { console.log((c ? 'ok   ' : 'FAIL ') + msg); if (!c) fails++; };

// ---- pretend rooms sharing one database. Writes reach everyone at once.
let db = {}, rooms = [], clock = 0;
const now = () => clock;
function spread() { for (const r of rooms) { r.players = JSON.parse(JSON.stringify(db)); r.emit('change'); } }
function fakeRoom(uid) {
  const r = new Emitter();
  r.uid = uid; r.migrating = false; r.players = {}; r.ref = p => p;
  db[uid] = { name: uid.toUpperCase(), cls: 'archer' };
  r.fb = { api: {
    set: async (path, v) => { const u = path.split('/')[1]; db[u] = db[u] || {}; db[u].fight = JSON.parse(JSON.stringify(v)); spread(); },
    remove: async path => { const u = path.split('/')[1]; if (db[u]) delete db[u].fight; spread(); }
  } };
  rooms.push(r);
  spread();
  return r;
}

// ---- team.js on its own
{
  db = {}; rooms = []; clock = 0;
  const a = new ArenaTeam(fakeRoom('a'), now), b = new ArenaTeam(fakeRoom('b'), now);
  ok(a.size() === 1, 'nobody has sent yet: a team of one');
  a.send({ x: 100, y: 200, ph: 1, dl: 30, dn: 0, o: { s: 2 } });
  ok(b.size() === 2 && b.peers()[0].name === 'A', 'b sees a after a sends');
  ok(b.dealt(1) === 30 && b.dealt(2) === 0, 'damage counts only in its own phase');
  ok(b.vals('s', 1)[0] === 2, 'shared numbers arrive');
  clock = 100; ok(!a.send({ x: 101, y: 200, ph: 1, dl: 30 }), 'no send sooner than 150 ms');
  clock = 400; ok(!a.send({ x: 100, y: 200, ph: 1, dl: 30, dn: 0, o: { s: 2 } }), 'no send when nothing changed');
  clock = 2500; ok(a.send({ x: 100, y: 200, ph: 1, dl: 30, dn: 0, o: { s: 2 } }), 'a beat every 2 s, standing still');
  b.size();
  clock = 9000; ok(b.size() === 1, 'a player who goes quiet for 6 s stops counting');
  a.send({ x: 100, y: 200, ph: 3, dl: 0, dn: 1 }, true);
  ok(b.size() === 2 && b.topPhase() === 3 && b.othersDown(), 'phase and knocked down state arrive');
  a.destroy();
  ok(b.size() === 1 && b.othersDown(), 'a player who leaves is gone at once');
}

// ---- arena scenes, stubbed
const any = () => { const o = new Proxy(function () {}, { get: (t, k) => (k === 'then' ? undefined : k in t ? t[k] : (t[k] = () => o)), apply: () => o }); return o; };
function arena(room, script) {
  const G = new ArenaScene();
  G.script = script;
  G.cfg = { mode: room ? 'firebase' : 'local', room, chapter: { code: { arena: script } } };
  G.add = any(); G.textures = { exists: () => false, get: () => any() }; G.tweens = any(); G.cameras = { main: any() }; G.time = any();
  G.clock = 0; G.hearts = 5; G.hp = 100; G.phase = 1; G.over = false; G.frozen = false;
  G.safeFor = 0; G.dashFor = 0; G.shells = []; G.hits = 0; G.dealt = 0; G.shared = {};
  G.shots = 0; G.lastShot = { x: 0, y: 0 }; G.down = false; G.downFor = 0; G.ghosts = {};
  G.dir = 0; G.walk = 0;
  G.hero = { x: script.home.x, y: script.home.y, list: [any(), any(), { texture: { key: 'k' }, scaleX: 1, scaleY: 1 }], setAlpha() { return this; }, setPosition(x, y) { this.x = x; this.y = y; return this; } };
  G.hpBar = { v: 1, set(v) { this.v = v; return this; } };
  G.heartIcons = []; G.pips = [];
  G.demo = () => { G.frozen = false; };   // the boss's show-and-tell, skipped
  G.ended = null;
  G.end = won => { if (G.over) return; G.over = true; G.won = won; G.ended = won; if (G.team) G.team.send(G.teamData(), true); };
  G.team = room ? new ArenaTeam(room, now) : null;
  return G;
}
const script = () => ({ name: 'Test', phases: 3, home: { x: 240, y: 224 }, nextPhase() {}, hit() {}, targets: () => [] });
const tick = (...gs) => { clock += 200; gs.forEach(g => g.teamStep(200)); };

// solo: nothing changes
{
  const G = arena(null, script());
  G.damage(40); ok(G.hp === 60, 'solo: damage works as before');
  G.heal(10); ok(G.hp === 70, 'solo: healing works');
  G.damage(70); ok(G.phase === 2 && G.hp === 100, 'solo: the phase moves on at 0');
  G.hearts = 1; G.safeFor = 0; G.hurt(); ok(G.ended === false, 'solo: no hearts means the fight is lost');
}

// two players
{
  db = {}; rooms = []; clock = 0;
  const A = arena(fakeRoom('a'), script()), B = arena(fakeRoom('b'), script());
  tick(A, B); tick(A, B);
  ok(A.teamSize() === 2 && B.teamSize() === 2, 'both see a team of two');
  ok(A.hpScale() === 1.6, 'the boss gets 60% more health for the second player');
  A.damage(64); tick(A, B);
  ok(Math.abs(B.hp - 60) < 0.01 && Math.abs(A.hp - 60) < 0.01, 'one player\'s hits show on both health bars');
  B.damage(32); tick(A, B); tick(A, B);
  ok(Math.abs(A.hp - 40) < 0.01, 'both players\' hits add up');
  A.heal(10); tick(A, B);
  ok(Math.abs(B.hp - 50) < 0.01, 'healing is shared too');
  B.damage(80); tick(A, B); tick(A, B);
  ok(A.phase === 2 && B.phase === 2, 'the phase moves on for both at 0');
  ok(A.hp === 100 && B.hp === 100 && A.dealt === 0, 'phase 2 starts fresh');

  B.hero.x = 60; A.hero.x = 400; tick(A, B); tick(A, B);
  const hs = A.heroes();
  ok(hs.length === 2 && hs.some(h => h.x === 60 && !h.me), 'heroes() lists the friend where they are');
  A.mine('l', 3); tick(A, B); tick(A, B);
  ok(B.theirs('l')[0] === 3, 'a shared number reaches the friend');

  A.hearts = 1; A.safeFor = 0; A.hurt(); tick(A, B);
  ok(A.down && A.ended === null, 'out of hearts with a friend up: knocked down, not lost');
  ok(B.heroes().length === 1, 'a knocked down hero is not counted as a hero');
  A.hurt(); ok(A.down, 'no more hurt while down');
  for (let i = 0; i < 42; i++) tick(A, B);
  ok(!A.down && A.hearts === 2, 'back in after 8 seconds with 2 hearts');

  A.hearts = 1; A.safeFor = 0; A.hurt(); tick(A, B);
  B.hearts = 1; B.safeFor = 0; B.hurt();
  ok(B.ended === false, 'the last one standing going down loses');
  tick(A, B); tick(A, B);
  ok(A.ended === false, 'and the friend lying down loses with them');
}

// winning, and following a friend who won
{
  db = {}; rooms = []; clock = 0;
  const A = arena(fakeRoom('a'), script()), B = arena(fakeRoom('b'), script());
  tick(A, B); tick(A, B);
  A.phase = B.phase = 3; tick(A, B);
  A.damage(160); 
  ok(A.ended === true, 'the one who lands the last hit wins');
  tick(A, B); tick(A, B);
  ok(B.ended === true, 'the friend wins with them');
}

// a late joiner starts where the team is
{
  db = {}; rooms = []; clock = 0;
  const A = arena(fakeRoom('a'), script());
  A.phase = 2; tick(A);
  const B = arena(fakeRoom('b'), script());
  tick(A, B); tick(A, B);
  ok(B.phase === 2, 'a player behind the team catches up');
}

// a script that counts a phase from shared jobs
{
  db = {}; rooms = []; clock = 0;
  const s = () => ({ ...script(), progress: G => Math.min(100, (G.shared.s || 0) * 20 + G.theirs('s').reduce((a, n) => a + n, 0) * 20) });
  const A = arena(fakeRoom('a'), s()), B = arena(fakeRoom('b'), s());
  A.mine('s', 2); B.mine('s', 2); tick(A, B); tick(A, B);
  ok(Math.abs(A.hp - 20) < 0.01 && Math.abs(B.hp - 20) < 0.01, 'progress() sets the health from shared jobs');
  A.mine('s', 3); tick(A, B); tick(A, B);
  ok(A.phase === 2 && B.phase === 2, 'and finishing the job moves both on');
}

// the room closes: carry on alone
{
  db = {}; rooms = []; clock = 0;
  const r = fakeRoom('a');
  const A = arena(r, script());
  A.down = true; A.downText = any();
  A.goSolo();
  ok(!A.team && !A.down && A.teamSize() === 1, 'room closed: fight on alone, back on your feet');
}

console.log(fails ? `\n${fails} FAILED` : '\nall passed');
process.exit(fails ? 1 : 0);

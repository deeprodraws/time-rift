// The real game moment behind every sound, for tools/review.html.
// This runs inside the game's own page: it opens the right scene, does the thing
// that makes the sound, and tells the review page each time the sound is heard.
import { sfx } from '/src/core/sfx.js';
import { CLIPS } from '../src/core/cliplist.js';
import { ambience, BEDS } from '/src/core/ambience.js';
import { music } from '/src/core/music.js';
import { PLACES } from '/src/core/soundscape.js';
import { startChapter } from '/src/core/launch.js';
import { loadChapter } from '/src/data/chapters.js';
import { holdProgress } from '/src/progress/store.js';
import { toast } from '/src/progress/toast.js';
import { testOn, toggleTest } from '/src/core/testmode.js';
import { crack, boom } from '/src/core/cine.js';

const game = () => window.timeRift;
const on = () => game().scene.getScenes(true);
const top = () => { const l = on(); return l[l.length - 1]; };
const key = s => s && s.sys.settings.key;
const index = () => game().cache.json.get('chapterIndex').chapters;
const meta = n => index().find(c => c.id.startsWith('ch' + n + '-'));

// ---------- listening ----------

const st = { target: '', only: false, armed: true, run: 0, heard: 0, onHeard() {} };
const isBed = n => n in BEDS || n === 'riftBed';
const bedWord = n => (n === 'riftBed' ? 'rift' : n);
const heard = () => { st.heard++; st.onHeard(st.target); };
const allow = n => st.armed && (!st.only || n === st.target);

for (const k of ['play', 'playAt']) {
  const real = sfx[k];
  sfx[k] = (n, v) => { if (!allow(n)) return; if (n === st.target) heard(); return real.call(sfx, n, v); };
}
const hold = sfx.hold;
sfx.hold = (n, v) => { if (!allow(n)) return () => {}; if (n === st.target) heard(); return hold.call(sfx, n, v); };
const speak = sfx.syllable;
sfx.syllable = n => { if (!allow('blip')) return; if (n && st.target === 'blip') heard(); return speak.call(sfx, n); };
const bed = ambience.play;
let bedSaid = 0;
ambience.play = (ac, recipe) => {
  const words = (recipe || '').split(/\s+/), mine = isBed(st.target) && words.find(w => w.split('.')[0] === bedWord(st.target));
  if (!st.armed) return bed.call(ambience, ac, '');
  if (mine && bedSaid !== st.run) { bedSaid = st.run; heard(); }
  return bed.call(ambience, ac, st.only ? mine || '' : recipe);
};

// ---------- getting there ----------

let me = 0;   // the run this code belongs to; an older run stops at its next wait
const wait = async ms => { const mine = me; await new Promise(r => setTimeout(r, ms)); if (mine !== st.run) throw new Error('stopped'); };
const until = async (f, what, ms = 60000) => {
  const mine = me, t = Date.now();
  for (;;) {
    let ok = false;
    try { ok = f(); } catch (e) { /* not there yet */ }
    if (mine !== st.run) throw new Error('stopped');
    if (ok) return ok;
    if (Date.now() - t > ms) throw new Error('waited too long for ' + what);
    await new Promise(r => setTimeout(r, 40));
    if (mine !== st.run) throw new Error('stopped');
  }
};
const go = (k, data) => {
  const all = on();
  all.forEach(s => { if (key(s) !== k) game().scene.stop(key(s)); });
  game().scene.start(k, data);
};
const scene = async k => { await until(() => key(top()) === k && top().cameras, k); return top(); };
const press = async (s, label) => {
  const find = l => { for (const o of l || []) { if (o.rect && o.label && o.label.text.includes(label)) return o; const x = o.list && find(o.list); if (x) return x; } };
  const b = await until(() => find(s.children.list), 'the button ' + label, 4000);
  b.rect.emit('pointerover'); await wait(350); b.rect.emit('pointerdown');
};

async function island(name = 'Hub', from) {
  const s0 = top();
  if (key(s0) !== name || s0.leaving || s0.overlay || (s0.dialog && s0.dialog.active)) { go(name, { cls: 'knight', from }); await until(() => key(top()) === name && !top().leaving && top().px, name); await wait(500); }
  return top();
}
async function tavern() {
  go('Tavern', { cls: 'knight' });
  await until(() => key(top()) === 'Tavern' && top().px && top().me, 'the tavern'); await wait(400);
  return top();
}
const quiet = s => { if (s.dialog && s.dialog.active) { s.dialog.active = false; s.dialog.onDone = null; s.dialog.root.setVisible(false); } };
async function world(n, area, { ride = false, cls = 'knight', fresh = false } = {}) {
  const good = s => s && s.state && s.state.area === area && s.cfg && s.cfg.chapter.id === meta(n).id && s.px && s.keys;
  let s = on().find(good);
  if (fresh || !s || s !== top() || s.leaving || s.quiz || s.overlay || s.myCls !== cls) {
    const from = on()[0];
    on().forEach(o => { if (o !== from) o.scene.stop(); });
    await startChapter(from, meta(n), cls, { trial: { area } });
    s = await until(() => { const x = on().find(good); return x && x !== s || (x && !x.leaving && !x.quiz) ? x : null; }, 'chapter ' + n);
    await wait(900);
  }
  quiet(s);
  const t = s.travelling;
  if (t && t.kind) {
    await until(() => t.ride, 'the ride', 5000).catch(e => { if (e.message === 'stopped') throw e; });
    if (ride !== t.riding) { if (ride) t.mount(true); else if (t.riding) t.dismount(); }
  }
  s.invuln = 20000;
  return s;
}
const people = s => (s.npcs || []).filter(n => n.x && n.y);
const beside = (s, o, dy = 12) => { s.px = o.x; s.py = o.y + dy; };
async function talkTo(s) {
  const n = people(s).find(x => x.def && x.def.sprite !== 'sign');
  if (!n) throw new Error('nobody to talk to');
  beside(s, n); await wait(400); s.talk(n);
}
const walkOn = async (s, ms = 2600) => {
  for (const k of ['RIGHT', 'LEFT', 'RIGHT', 'LEFT']) { s.keys[k].isDown = true; try { await wait(ms / 4); } finally { s.keys[k].isDown = false; } }
};
// Puts you at the start of a clear stretch of one kind of ground.
function standOn(s, chars, len = 4) {
  let best = null;   // the one nearest the middle, so no walk runs out through an exit
  for (let y = 1; y < s.rows.length - 1; y++) for (let x = 1; x < s.rows[y].length - len; x++) {
    let ok = true;
    for (let i = 0; i <= len && ok; i++) ok = (!chars || chars.includes(s.rows[y][x + i])) && s.free(x * 16 + 16 * i + 8, y * 16 + 12);
    const far = Math.abs(x + len / 2 - s.rows[y].length / 2) + Math.abs(y - s.rows.length / 2);
    if (ok && (!best || far < best[2])) best = [x, y, far];
  }
  if (best) { s.px = best[0] * 16 + 8; s.py = best[1] * 16 + 12; } else if (chars) throw new Error('no such ground here');
}
async function room(kind, style = 'japan') {
  const s = await world(17, 'berlin');
  s.scene.pause();
  game().scene.start('Interior', { from: key(s), heroKey: s.heroKey, room: { name: 'A room', room: kind, style, at: [2, 2], people: [] } });
  await until(() => key(top()) === 'Interior' && top().px, 'the room'); await wait(300);
  return top();
}
async function battle(cls = 'knight', reuse = true) {
  let b = top();
  if (!(reuse && key(b) === 'Battle' && !b.ended && !b.introOn && b.myCls === cls && !b.rift && !b.localDown)) {
    go('Menu');
    const from = await scene('Menu');
    await startChapter(from, meta(6), cls, { story: false });
    await until(() => key(top()) === 'Battle' && top().introOn, 'the fight');
    b = await until(() => key(top()) === 'Battle' && !top().introOn && top(), 'the fight to begin', 25000);
    await wait(500);
  }
  return b;
}
async function arena() {
  const c = await loadChapter(meta(16));
  if (!c.code) c.code = await import('/src/' + c.world.module);
  if (c.code.boot) c.code.boot(top());
  go('Arena', { chapter: c, localPlayerId: 'p1', mode: 'local', players: [{ id: 'p1', name: 'YOU', cls: 'archer' }] });
  await until(() => key(top()) === 'Arena' && top().hero, 'the arena'); await wait(500);
  top().frozen = false; top().demoing = true;
  return top();
}
async function lobby() {
  go('Lobby', { role: 'host', meta: meta(6) });
  await scene('Lobby'); await wait(300);
  return top();
}
// A pretend room on this computer only, so nothing goes online.
async function pretendRoom(n) {
  const s = await lobby(), r = new Phaser.Events.EventEmitter(), names = ['You', 'Ada', 'Kai', 'Zoe'], cls = ['knight', 'archer', 'mage', 'healer'];
  const fill = k => { r.players = {}; for (let i = 0; i < k; i++) r.players['u' + i] = { uid: 'u' + i, name: names[i], cls: cls[i] }; };
  Object.assign(r, { uid: 'u0', code: 'TEST', isHost: true, meta: { status: 'lobby', hostId: 'u0', chapterId: meta(6).id, chapterTitle: meta(6).title }, seats: () => Object.values(r.players), leave() {}, setTone() {}, setClass() {} });
  fill(n);
  s.enterRoom(r); s.stage = 'room'; s.drawRoom();
  r.emit('change');
  return { s, change: k => { fill(k); r.emit('change'); } };
}
let shotList = null;
async function shotData(anim) {
  shotList = shotList || (await Promise.all(index().map(async m => Object.values((await (await fetch('/data/chapters/' + m.file)).json()).cutscenes || {}).flat()))).flat();
  return shotList.find(s => s.anim === anim) || { anim, lines: [] };
}
async function cutscene(anim, armFirst) {
  const shot = await shotData(anim);
  go('Cutscene', { shots: [{ ...shot }], next: { key: 'Menu', data: {} } });
  if (armFirst) arm();
  const s = await scene('Cutscene');
  delete s.finish;
  return s;
}
const results = async won => {
  const c = await loadChapter(meta(6));
  const cfg = { mode: 'local', chapter: c, localPlayerId: 'p1', players: [{ id: 'p1', name: 'YOU', cls: 'knight' }] };
  arm();
  go('Results', { cfg, summary: { result: won ? 'won' : 'lost', bossName: 'The boss', bossHpLeft: won ? 0 : 0.4, durationMs: 95000, supers: 1, players: [], missed: [] } });
  await scene('Results');
};
const arm = () => { st.armed = true; };
const answer = async (s, right) => {
  s.ask(s.makeQuestion('mixed'), () => {});
  const z = s.quiz, was = testOn();
  await wait(1100);
  if (was) toggleTest();
  try { s.answer(right ? z.q.answer : (z.q.answer + 1) % z.rows.length); } finally { if (was) toggleTest(); }
};
const useExit = async (n, area, test) => {
  const s = await world(n, area, { fresh: true }), e = Object.keys(s.area.exits).find(k => test(s.area.exits[k]));
  if (!e) throw new Error('no such way out');
  arm(); s.ok = () => true;
  try { s.travel(e); } finally { delete s.ok; }
};
const mech = async kind => { const b = await battle(); b.showMech({ kind, stacks: 1, weak: 'mage', sprite: 'soldier', open: false }); await wait(500); return b; };
const rideMoment = (n, area) => ({ ride: true, go: async (act) => { const s = await world(n, area, { ride: true }); return act(s); } });
const RIDE = { horse: [17, 'paris'], bicycle: [17, 'berlin'], camel: [22, 'cairo'], rickshaw: [21, 'tokyo'], scooter: [28, 'delhi'] };
const getOn = kind => async () => { const s = await world(...RIDE[kind]); await wait(300); arm(); s.travelling.mount(); };
// Starts well inside the area, so the ride never runs out through an exit.
const rideOn = kind => async () => {
  const s = await world(...RIDE[kind], { ride: true }), w = s.rows[0].length;
  let best = null;
  for (let y = 2; y < s.rows.length - 2; y++) for (let x = 3; x < w - 13; x++) {
    let ok = true;
    for (let i = -1; i <= 11 && ok; i++) ok = s.free((x + i) * 16 + 8, y * 16 + 12);
    const far = Math.abs(x + 5 - w / 2) + Math.abs(y - s.rows.length / 2);
    if (ok && (!best || far < best[2])) best = [x, y, far];
  }
  if (best) { s.px = best[0] * 16 + 8; s.py = best[1] * 16 + 12; }
  await wait(300); arm(); await walkOn(s, 6000);
};
const walkAt = (n, area, chars) => async () => { const s = await world(n, area); standOn(s, chars); await wait(300); arm(); await walkOn(s); };
const inBattle = (f, cls) => async () => { const b = await battle(cls); arm(); await f(b); };

// ---------- the moments ----------
// name: [what it is, what you see, how to get there]

const M = {
  select: ['Clicking a button', 'A button in the tavern menu gets pressed.', async () => { const s = await tavern(); s.toggleMenu(); arm(); await press(s, 'Back to the tavern'); }],
  hover: ['Pointing at a button', 'The mouse moves over a button and it lights up.', async () => { const s = await tavern(); s.toggleMenu(); await wait(300); arm(); await press(s, 'Leave to Rift'); }],
  ok: ['Right answer', 'A question is answered correctly.', async () => { const s = await world(6, 'london'); arm(); await answer(s, true); }],
  bad: ['Wrong answer', 'A question is answered wrong.', async () => { const s = await world(6, 'london'); arm(); await answer(s, false); }],
  question: ['A question opens', 'The question box pops up.', async () => { const s = await world(6, 'london'); arm(); s.ask(s.makeQuestion('mixed'), () => {}); }],
  talk: ['Starting to talk to someone', 'You walk up to a person and they speak.', async () => { const s = await world(6, 'london'); arm(); await talkTo(s); }],
  blip: ['The voice while someone speaks', 'Words appear in the box. Each person has a higher or lower voice.', async () => { const s = await world(6, 'london'); arm(); await talkTo(s); }],
  page: ['Turning to the next line of a talk', 'The dialogue box moves on to its next page.', async () => { const s = await world(6, 'london'); s.dialog.say([{ name: 'Test', text: 'First page.' }, { name: 'Test', text: 'Second page.' }]); await wait(900); s.dialog.advance(); await wait(250); arm(); if (s.dialog.i === 0) s.dialog.advance(); }],
  book: ['Opening the journal', 'The journal opens.', async () => { const s = await world(6, 'london'); arm(); s.toggleJournal(); }],
  bookClose: ['Closing the journal', 'The journal closes.', async () => { const s = await world(6, 'london'); s.toggleJournal(); await wait(700); arm(); s.toggleJournal(); }],
  type: ['Typing your name', 'Letters are typed into the multiplayer name box.', async () => { const s = await lobby(); s.entry = ''; arm(); for (const c of 'Rift') { s.onKey({ key: c }); await wait(170); } }],
  erase: ['Erasing a letter', 'Letters are erased in the name box.', async () => { const s = await lobby(); s.entry = 'Rifter'; s.drawField(); await wait(300); arm(); for (let i = 0; i < 4; i++) { s.onKey({ key: 'Backspace' }); await wait(200); } }],
  joined: ['A friend joins your room', 'A new player appears in the waiting room (pretend friends).', async () => { const r = await pretendRoom(1); await wait(500); arm(); r.change(2); }],
  left: ['A friend leaves your room', 'A player disappears from the waiting room (pretend friends).', async () => { const r = await pretendRoom(2); await wait(500); arm(); r.change(1); }],
  oar: ['Rowing to the next chapter', 'The boat rows along the chapter menu.', async () => { go('Menu'); const s = await scene('Menu'); await until(() => s.world && s.mode, 'the menu', 6000); if (s.mode !== 'chapters') s.showChapters(); await wait(400); arm(); s.go(s.sel > 3 ? s.sel - 1 : s.sel + 1); }],
  begin: ['Choosing a chapter', 'A chapter is chosen on the menu.', async () => { go('Menu'); const s = await scene('Menu'); await until(() => s.world && s.mode, 'the menu', 6000); if (s.mode !== 'chapters') s.showChapters(); await wait(400); arm(); s.play(); }],
  wisp: ['Touching a rift wisp', 'A purple wisp catches you and asks a question.', async () => { const [s, w] = await wisp(); arm(); s.meetWisp(w); }],
  wispGone: ['Beating a wisp', 'The right answer makes the wisp burst.', async () => { const [s, w] = await wisp(); s.meetWisp(w); await wait(900); arm(); s.answer(s.quiz.q.answer); }],
  shard: ['Finding a time shard', 'A time shard is collected.', async () => { const s = await world(6, 'london'); s.state.shards = 0; arm(); s.apply({ shards: 1, src: 'review' + Math.random() }); }],
  riftStirs: ['The last shard you needed', 'You find enough shards and the boss rift wakes up.', async () => { const s = await world(6, 'london'); s.state.shards = s.need - 1; arm(); s.apply({ shards: 1, src: 'review' + Math.random() }); }],
  pickup: ['Picking something up', 'An item is picked up off the ground.', async () => {
    const s = await world(12, 'brazil', { fresh: true }), it = s.items[0];
    if (!it) throw new Error('nothing to pick up'); beside(s, it, 2); arm(); if (s.items.includes(it)) s.takeItem(it); }],
  phase: ['A big step in the story', 'The screen shakes and flashes as something changes.', async () => { const s = await world(6, 'london'); arm(); s.apply({ fx: 1 }); }],
  locked: ['The rift is still sealed', 'You try the boss rift without enough shards.', async () => { const s = await world(6, 'london'); s.state.shards = 0; arm(); s.enterGate(); }],
  boss: ['Going in to the boss', 'You step into the boss rift and the screen fades.', async () => { const s = await world(6, 'london', { fresh: true }); s.state.shards = s.need; arm(); s.enterGate(); }],
  sign: ['Reading a sign', 'You read a sign on Rift Island.', async () => {
    const s = await island(), g = s.signs.find(x => !x.door && !s.npcs.some(n => Math.hypot(n.x - x.x, n.y - x.y - 10) < 26));
    if (!g) throw new Error('no sign'); beside(s, g, 10); await wait(400); arm(); s.interact(); }],
  secret: ['Finding a hidden secret', 'A hidden object is found and picked up.', secretMoment],
  honor: ['Earning an achievement', 'The achievement note slides in.', async () => { const s = await island(); arm(); toast(s, { kind: 'ach', title: 'Achievement', text: 'Just a test', sub: 'This is not saved' }); }],
  scroll: ['A new Codex entry', 'The Codex note slides in.', async () => { const s = await world(6, 'london'); arm(); toast(s, { kind: 'codex', title: 'Codex updated', text: 'Just a test', sub: 'This is not saved' }); }],
  find: ['Waking a Rift Anchor', 'A travel stone lights up.', async () => {
    const s = await world(19, 'panama', { fresh: true }), v = s.travelling.anchors.list[0];
    if (!v) throw new Error('no anchor here'); beside(s, v, 14); await wait(300); arm(); s.travelling.anchors.wake(v); }],
  riftpull: ['Travelling by Rift Anchor: the pull', 'You are pulled into the anchor stone.', warpMoment],
  anchorland: ['Travelling by Rift Anchor: landing', 'You land at the other stone.', warpMoment],
  zip: ['Dashing', 'You dash forward.', async () => { const s = await world(6, 'london'), t = s.travelling; arm(); for (const x of [1, -1, 1]) { t.dir = { x, y: 0 }; t.wait = 0; t.dash(); await wait(700); } }],

  horse: ['Getting on a horse', 'You climb on the horse in Paris.', getOn('horse')],
  camel: ['Getting on a camel', 'You climb on the camel in Cairo.', getOn('camel')],
  bicycle: ['Getting on a bicycle', 'You get on the bicycle in Berlin.', getOn('bicycle')],
  scooter: ['Getting on a scooter', 'You get on the scooter in Delhi.', getOn('scooter')],
  rickshaw: ['Getting in a rickshaw', 'You get in the rickshaw in Tokyo.', getOn('rickshaw')],
  getOff: ['Getting off a ride', 'You climb down from the horse.', async () => { const s = await world(...RIDE.horse, { ride: true }); await wait(300); arm(); s.travelling.dismount(); }],
  hoof: ['Horse hooves', 'You ride the horse back and forth.', rideOn('horse')],
  pad: ['Camel steps', 'You ride the camel back and forth.', rideOn('camel')],
  wheel: ['Wheels rolling', 'You ride the bicycle back and forth.', rideOn('bicycle')],
  putt: ['Scooter engine', 'You ride the scooter back and forth.', rideOn('scooter')],
  stepGrass: ['Footsteps on grass', 'You walk on an island.', async () => { const s = await island('Unit1'); arm(); await walkOn(s); }],
  stepDirt: ['Footsteps on dirt', 'You walk in the trenches.', walkAt(22, 'front')],
  stepSand: ['Footsteps on sand', 'You walk on sand.', walkAt(13, 'kongo', ':')],
  stepStone: ['Footsteps on stone', 'You walk down a paved street.', walkAt(22, 'sarajevo')],
  stepWood: ['Footsteps on wood', 'You walk on the tavern floor.', async () => { const s = await tavern(); arm(); await walkOn(s); }],
  stepSnow: ['Footsteps in snow', 'You walk in snowy Stalingrad.', walkAt(24, 'stalingrad', '.')],
  stepWater: ['Footsteps in shallow water', 'You wade through wet ground.', walkAt(18, 'batavia', 'r')],
  stepSoft: ['Footsteps on carpet', 'You walk inside a palace hall.', walkAt(5, 'palace')],
  stepMetal: ['Footsteps on metal', 'You walk on a ship deck.', walkAt(24, 'pacific')],

  sword: ['Knight attacks', 'The knight slashes the boss.', inBattle(b => b.heroAttack(b.me), 'knight')],
  arrow: ['Archer attacks', 'The archer fires an arrow.', inBattle(b => b.heroAttack(b.me), 'archer')],
  spell: ['Mage attacks', 'The mage throws a bolt.', inBattle(b => b.heroAttack(b.me), 'mage')],
  holy: ['Healer attacks', 'The healer throws holy light.', inBattle(b => b.heroAttack(b.me), 'healer')],
  whoosh: ['A big hero attack', 'A stronger attack with a camera punch.', inBattle(b => b.heroAttack(b.me, true))],
  bossHurt: ['The boss is hit', 'The boss flashes white and a number floats up.', inBattle(b => b.session.emit('bossDamaged', { amount: 24 }))],
  bossHurtBig: ['The boss is hit hard', 'A big golden hit.', inBattle(b => b.session.emit('bossDamaged', { amount: 160, super: true }))],
  hurt: ['You are hit', 'Your hero flashes red and loses health.', inBattle(b => b.session.emit('playerHit', { playerId: b.me, amount: 12, source: 'boss' }))],
  down: ['A teammate falls', 'A hero drops to the ground.', inBattle(async b => { const id = Object.keys(b.heroes).find(i => i !== b.me); b.session.emit('playerDown', { playerId: id }); st.after = () => b.session.emit('playerRevive', { playerId: id }); })],
  revive: ['A teammate gets back up', 'The fallen hero stands up again.', async () => { const b = await battle(), id = Object.keys(b.heroes).find(i => i !== b.me); b.session.emit('playerDown', { playerId: id }); await wait(900); arm(); b.session.emit('playerRevive', { playerId: id }); }],
  super: ['TIME BREAK, the team super', 'Every hero charges the boss at once.', inBattle(b => b.playSuper())],
  strike: ['History Strike opens', 'The special question slides over the fight.', async () => { const b = await battle('knight', false); arm(); b.openRift({ id: 1, prompt: 'Just a test question', options: ['One', 'Two', 'Three'], ms: 6000 }); }],
  pulse: ['Boss shockwave', 'A purple ring bursts out of the boss.', inBattle(b => b.playPulse())],
  bossPhase: ['The boss gets angry', 'The boss moves to its next phase.', inBattle(b => b.playPhase(2))],
  shield: ['The boss changes its shield', 'The shield changes color.', async () => { const b = await mech('ward'); arm(); b.onMech({ type: 'wardShift', weak: 'mage' }); }],
  opening: ['The boss is open to attack', 'A gold ring shows on the boss.', async () => { const b = await mech('windows'); arm(); b.setWindow(true); }],
  drain: ['The boss drains the team', 'A sickly fog creeps in.', async () => { const b = await mech('drain'); arm(); b.onMech({ type: 'drain', stacks: 4 }); }],
  heal: ['The team pushes the drain back', 'Green sparks rise from the heroes.', async () => { const b = await mech('drain'); arm(); b.onMech({ type: 'drain', stacks: 1, pushed: true }); }],
  rumble: ['A charge begins', 'Enemies march in and the ground shakes.', async () => { const b = await battle(); arm(); b.startCharge({ sprite: 'soldier' }, 4000); }],
  foeDown: ['A helper enemy is beaten', 'A small enemy falls over.', async () => { const b = await battle(); b.mechView.kind = 'adds'; b.spawnAdds({ sprite: 'soldier' }, true, 3); await wait(1200); arm(); b.dropAdd(0); }],
  seal: ['The rift is sealed', 'The boss is dragged into the rift and it slams shut.', async () => { const b = await battle('knight', false); arm(); b.finish({ result: 'won', summary: { result: 'won', bossName: 'The boss', bossHpLeft: 0, durationMs: 90000, supers: 1, players: [], missed: [] } }); }],
  victory: ['You win', 'The victory screen.', () => results(true)],
  defeat: ['You lose', 'The defeat screen.', () => results(false)],
  arrive: ['A cutscene ends', 'The picture fades and the game begins.', async () => { const s = await cutscene('ch6/sack'); await wait(1200); arm(); s.finish(); }],
  shot: ['Firing in a boss arena', 'You fire at the boss ship.', async () => { const s = await arena(); arm(); for (let i = 0; i < 3; i++) { s.shotCool = 0; s.shoot(); await wait(450); } }],
  cannon: ['A cannon in a boss arena', 'A cannonball is fired at you.', shellMoment],
  splash: ['A cannonball lands in the water', 'The ball lands with a splash.', shellMoment],
  boom: ['An explosion', 'A blast in a cutscene.', async () => { const s = await cutscene('ch21/war'); await wait(500); arm(); boom(s, s.over, 240, 130, 1.4); }],
  crack: ['A musket shot', 'A gun goes off in a cutscene.', async () => { const s = await cutscene('ch11/war'); await wait(500); arm(); for (let i = 0; i < 3; i++) { crack(s, s.over, 150 + i * 40, 150); await wait(500); } }],
  alert: ['Someone notices something', 'A red "!" pops up.', async () => { const s = await world(6, 'london'), c = await import('/src/core/cine.js'); arm(); c.emote(s, s.topLayer, s.px, s.py - 34, '!'); }],

  portal: ['Going through a portal', 'You step into a gate on Rift Island.', async () => { const s = await island(), p = s.portals.find(x => x.p.unit && !x.p.locked); arm(); s.usePortal(p); }],
  portalBack: ['Coming back through a portal', 'You take the gate home to Rift Island.', async () => { const s = await island('Unit1', 'home'), p = s.portals.find(x => x.p.home); arm(); s.usePortal(p); }],
  portalOpen: ['Opening a chapter gate', 'The chapter panel opens at its gate.', async () => { const s = await island('Unit1', 'home'), p = await until(() => s.portals.find(x => x.meta), 'a chapter gate', 5000); arm(); s.usePortal(p); }],
  door: ['Going in a door', 'You walk into the tavern.', async () => { const s = await island(), d = s.signs.find(x => x.door === 'Tavern'); arm(); beside(s, d, 10); if (!s.leaving) s.enter(d); }],
  doorClose: ['Coming out of a door', 'You leave a room and the door shuts.', async () => { const s = await room('home'); await wait(400); arm(); s.leave(); }],
  exit: ['Walking to the next area', 'You take the road out and the screen fades.', () => useExit(12, 'spain', e => !e.rift && !e.as && !/\b(rift|tear)\b|in time|years|centur/i.test(e.travel || ''))],
  eraWhoosh: ['Jumping to another time', 'The rift carries you to another century.', eraMoment],
  mug: ['Raising a mug', 'You make a toast in the tavern.', async () => { const s = await tavern(); s.drink = 'cider'; s.me.drink = true; await wait(300); arm(); s.doEmote('toast'); }],
  gulp: ['Drinking', 'You drink from your mug.', async () => { const s = await tavern(); s.drink = 'cider'; s.me.drink = true; await wait(300); arm(); s.doEmote('toast'); }],
  pour: ['Pouring a drink', 'Bram pours you a drink.', async () => { const s = await tavern(), menu = Object.getOwnPropertyNames(Object.getPrototypeOf(s)).find(k => k !== 'constructor' && /WHAT WILL IT BE/.test(String(s[k]))); s[menu](); await wait(400); const l = s.overlay.list.filter(o => o.rect); arm(); l[0].rect.emit('pointerdown'); }]
};

async function wisp() {
  const s = await world(6, 'london'), x = s.px + 18, y = s.py;
  const w = { img: s.add.image(x, y, 'wisp').setOrigin(0.5, 1), x, y, vx: 0, vy: 0, think: 1e9, eid: 'review', sh: s.shadow(x, y, 'shadow_s') };
  s.layer.add(w.img); s.wisps.push(w); s.invuln = 20000;
  await wait(500);
  return [s, w];
}
async function secretMoment() {
  holdProgress(false); holdProgress(true);
  for (const m of index()) {
    const n = +/^ch(\d+)/.exec(m.id)[1];
    if (n < 6) continue;
    const { CODEX_SECRETS } = {}, s = on().find(o => o.progress && o.cfg && o.cfg.chapter.id === m.id);
    const w = s || await world(n, Object.keys((await loadChapter(m)).world.areas)[0]);
    const def = ((w.progress && w.progress.ch && w.progress.ch.secrets) || []).find(x => x.kind === 'artifact');
    if (!def) continue;
    const at = await world(n, def.area, { fresh: true });
    const it = await until(() => at.progress.items.find(i => i.kind === 'artifact'), 'the hidden object', 4000);
    const npc = at.npcs; beside(at, it, 3); await wait(500);
    at.npcs = []; at.progress.near = it; arm();
    try { at.progress.interact(); } finally { at.npcs = npc; }
    return;
  }
  throw new Error('no hidden object found');
}
async function warpMoment() {
  // the first area with two stones to travel between
  for (const [n, area] of [[19, 'panama'], [6, 'london'], [16, 'malacca'], [17, 'paris'], [22, 'sarajevo'], [27, 'plaza']]) {
    const s = await world(n, area, { fresh: true }), l = s.travelling.anchors.list;
    if (l.length < 2) continue;
    s.travelling.anchors.wakeAll(); beside(s, l[0], 14); await wait(400); arm();
    s.travelling.warp(l[0], l[1]);
    return;
  }
  throw new Error('no two anchors here');
}
async function shellMoment() { const s = await arena(); arm(); s.shell(200, 80, 90, 180, 700); await wait(1500); s.shell(200, 80, 150, 200, 700); }
async function eraMoment() {
  const jump = /\b(rift|tear)\b|in time|years|centur/i;
  for (const m of index()) {
    const n = +/^ch(\d+)/.exec(m.id)[1];
    if (n < 6) continue;
    const areas = (await loadChapter(m)).world.areas;
    for (const [a, d] of Object.entries(areas)) if (Object.values(d.exits || {}).some(e => jump.test(e.travel || '') && !e.scene)) return useExit(n, a, e => jump.test(e.travel || '') && !e.scene);
  }
  throw new Error('no jump found');
}

// ---------- sounds that belong to a place or a cutscene ----------

const LABEL = { echoNear: 'Echo: one is nearby', echoSpeak: 'Echo: starts talking', echoRemember: 'Echo: remembers', echoFade: 'Echo: fades away', echoKind: 'Echo: kind try again',
  chirp: 'Small bird', songbird: 'Songbird', parrot: 'Parrot', gull: 'Seagull', crow: 'Crow', eagle: 'Eagle', owl: 'Owl', frog: 'Frog', dog: 'Dog barking', goat: 'Goat', rooster: 'Rooster', neigh: 'Horse neigh', elephant: 'Elephant',
  hammer: 'Hammering', chop: 'Chopping wood', pick: 'Mining pick', creak: 'Ship creaking', sail: 'Sail flapping', drip: 'Water drip', coins: 'Coins', churchbell: 'Church bell', gong: 'Gong', windchime: 'Wind chime', thunder: 'Thunder',
  farGuns: 'Guns far away', volley: 'Musket volley', machinegun: 'Machine gun', crowdRoar: 'Crowd cheering', gallop: 'Horses galloping', steam: 'Steam', trainWhistle: 'Train whistle', shipHorn: 'Ship horn', carHorn: 'Car horn', siren: 'Air raid siren',
  plane: 'Plane', typewriter: 'Typewriter', beep: 'Satellite beep', tuning: 'Tuning a radio', jazz: 'Jazz trumpet', crumble: 'Walls crumbling', camera: 'Camera', march: 'Soldiers marching', drum: 'Drum', rift: 'The rift tears open',
  wind: 'Wind', gale: 'Strong cold wind', leaves: 'Leaves', sea: 'Sea', river: 'River', rain: 'Rain', crowd: 'Crowd talking', fire: 'Fire', crickets: 'Crickets', cicadas: 'Cicadas', machines: 'Factory machines', traffic: 'City traffic', engines: 'Engines',
  hall: 'Inside a big hall', cave: 'Inside a cave', static: 'Radio static', space: 'Magic hum of the island', riftBed: 'The rift during a fight',
  tick: 'Clock tick', click: 'Switch click', error: 'Error', explode: 'Explosion', bubbles: 'Bubbles', back: 'Going back', cheer: 'Cheer'
};
const words = line => (Array.isArray(line) ? line[0] : line).split('|')[0].trim().split(/\s+/).map(w => { const [n, v] = [w.split('.')[0], w.includes('.') ? +('0.' + w.split('.')[1]) : 1]; return [n, v]; });
const chOf = k => +/(\d+)/.exec(k)[1];
const nice = k => { const [n, a] = k.replace('ch', '').split(/[:/]/); return `chapter ${n}, ${a}`; };

function fromTables(name) {
  if (name === 'rift' || name === 'riftpull') return ['cutscene', name === 'rift' ? 'The rift opens in a cutscene.' : 'The rift closes in a cutscene.', async () => { await cutscene(name === 'rift' ? 'ch1/rift' : 'ch17/lastTrain', true); }];
  const cued = (soon) => Object.entries(PLACES.SHOTS).find(([, v]) => (v[1] || []).some(c => c[1] === name && (!soon || !(c[2] && (c[2].line || c[2].from)))));
  const cue = cued(true) || cued(false);
  if (cue && !isBed(name)) return ['cutscene', `In the cutscene from ${nice(cue[0])}.`, async () => {
    const s = await cutscene(cue[0], true), when = cue[1][1].find(c => c[1] === name)[2] || {}, line = when.line || when.from;
    if (line) { await wait(1200); s.sayLine(s.shots[s.idx].lines, line); }   // on to the words it belongs to
  }];
  const w = bedWord(name);
  const best = Object.entries(PLACES.AREAS).map(([k, l]) => [k, (words(l).find(x => x[0] === w) || [])[1]]).filter(x => x[1]).sort((a, b) => (chOf(b[0]) >= 6) - (chOf(a[0]) >= 6) || b[1] - a[1])[0];
  const again = async vol => { arm(); await wait(700); for (let i = 0; i < 3; i++) { sfx.playAt(name, vol * 0.6); await wait(3500); } };
  if (best && chOf(best[0]) >= 6) {
    const [n, a] = best[0].split(':');
    return ['place', `Heard in the background of ${nice(best[0])}, at its real loudness.` + (isBed(name) ? '' : ' In the game it comes now and then; here it plays three times.'), async () => { await world(+n, a); if (isBed(name)) arm(); else await again(best[1]); }];
  }
  const shot = Object.entries(PLACES.SHOTS).find(([, v]) => words(v[0]).some(x => x[0] === w));
  if (shot) { const v = words(shot[1][0]).find(x => x[0] === w)[1]; return ['place', `Heard in the background of the cutscene from ${nice(shot[0])}.`, async () => { await cutscene(shot[0], true); if (!isBed(name)) await again(v); }]; }
  const isle = Object.entries(PLACES.ISLANDS).find(([, v]) => words(v).some(x => x[0] === w));
  if (isle) { const v = words(isle[1]).find(x => x[0] === w)[1]; return ['place', `Heard on ${isle[0] === 'Hub' ? 'Rift Island' : 'the island of ' + isle[0]}.`, async () => { await island(isle[0]); if (isBed(name)) arm(); else await again(v); }]; }
  const rm = Object.entries(PLACES.ROOMS).find(([, v]) => words(v).some(x => x[0] === w));
  if (rm) { const v = words(rm[1]).find(x => x[0] === w)[1]; return ['place', `Heard indoors (${rm[0]}).`, async () => { await room(rm[0]); if (isBed(name)) arm(); else await again(v); }]; }
  if (best) { const [n, a] = best[0].split(':'); return ['place', `Heard in the background of ${nice(best[0])}, at its real loudness.`, async () => { await world(+n, a); if (isBed(name)) arm(); else await again(best[1]); }]; }
  if (name === 'riftBed') return ['place', 'The hum behind every boss fight.', async () => { await battle(); arm(); }];
  return null;
}

// Every sound with its label and moment. `go` is missing when no scene uses it yet.
export function list(names) {
  return names.map(n => {
    if (M[n]) return { name: n, title: M[n][0], see: M[n][1], group: GROUP(n), go: M[n][2] };
    const t = fromTables(n);
    return { name: n, title: LABEL[n] || n, see: t ? t[1] : `${n.startsWith('echo') ? 'For the chapter 17 echoes, which another chat is building, so' : 'Nothing outside the minigames uses this yet, so'} there is no moment to show. Use "Just the sound".`, group: t ? (t[0] === 'cutscene' ? 'Cutscenes' : isBed(n) ? 'Background, always on' : 'Background, now and then') : 'Not used yet', go: t && t[2] };
  });
}
const G = {
  'Menus and talking': 'select hover ok bad question talk blip page book bookClose type erase joined left oar begin locked sign scroll honor',
  'Exploring': 'shard riftStirs pickup phase wisp wispGone secret find riftpull anchorland zip alert mug gulp pour',
  'Portals and doors': 'portal portalBack portalOpen door doorClose exit eraWhoosh boss arrive seal',
  'Rides and footsteps': 'horse camel bicycle scooter rickshaw getOff hoof pad wheel putt stepGrass stepDirt stepSand stepStone stepWood stepSnow stepWater stepSoft stepMetal',
  'Fights': 'sword arrow spell holy whoosh bossHurt bossHurtBig hurt down revive super strike pulse bossPhase shield opening drain heal rumble foeDown shot cannon splash boom crack victory defeat'
};
const GROUP = n => Object.keys(G).find(k => G[k].split(' ').includes(n)) || 'Exploring';

export function setOnly(only) { st.only = only; music.setMuted(only || sfx.isMuted()); }

// Shows one moment. Says when the sound is heard; resolves once the moment is over.
export async function show(item, onHeard) {
  if (st.after) { try { st.after(); } catch (e) { /* that fight is over */ } st.after = null; }
  const run = me = ++st.run;
  Object.assign(st, { target: item.name, armed: false, heard: 0, onHeard: onHeard || (() => {}) });
  holdProgress(true);
  await new Promise(r => setTimeout(r, 60));   // lets the run before this one stop
  if (run !== st.run) return 'stopped';
  try { await item.go(); } catch (e) { if (e.message === 'stopped') return 'stopped'; throw e; } finally { if (run === st.run) st.armed = true; }
  return st.heard;
}
export const heardCount = () => st.heard;
export function solo(name) {   // only the sound, at full strength
  const was = st.armed, only = st.only, t = st.target;
  Object.assign(st, { armed: true, only: false, target: name });
  if (name === 'blip') { let i = 0; const h = setInterval(() => { speak.call(sfx, 'Ada'); if (++i > 6) clearInterval(h); }, 90); }
  else if (name === 'tick') for (let i = 0; i < 4; i++) setTimeout(() => sfx.play(name), i * 1000);   // as the game does: one a second
  else if (Array.isArray(CLIPS[name])) setTimeout(sfx.hold(name, 1), 6000);   // a long one: six seconds of it
  else sfx.play(name);
  Object.assign(st, { armed: was, only, target: t });
}
export { isBed };

// Walks through the running game and writes down every sound it asks for.
// In the game's page, with sound on:
//   const { tour } = await import('/tools/check_sounds_live.js'); await tour()
import { sfx } from '/src/core/sfx.js';
import { ambience } from '/src/core/ambience.js';
import { startChapter } from '/src/core/launch.js';

const wait = ms => new Promise(r => setTimeout(r, ms));
const g = () => window.timeRift;
const heard = [];
let hooked = false;
function hook() {
  if (hooked) return;
  hooked = true;
  for (const k of ['play', 'playAt', 'syllable']) { const f = sfx[k]; sfx[k] = (n, v) => { heard.push(k === 'syllable' ? 'voice:' + n : (k === 'playAt' ? '~' : '') + n + (k === 'play' && sfx.inGame() ? '(old)' : '')); return f.call(sfx, n, v); }; }
}
const take = () => { const c = {}; heard.splice(0).forEach(n => { c[n] = (c[n] || 0) + 1; }); return Object.entries(c).map(([n, k]) => n + (k > 1 ? 'x' + k : '')).join(' '); };
const top = () => { const on = g().scene.getScenes(true); return on[on.length - 1]; };
const go = (key, data) => { g().scene.getScenes(true).forEach(s => { if (s.sys.settings.key !== key) g().scene.stop(s.sys.settings.key); }); g().scene.start(key, data); };
const until = async (f, ms = 9000) => { const t = Date.now(); while (Date.now() - t < ms) { try { if (f()) return true; } catch (e) { /* not yet */ } await wait(60); } return false; };
const walk = async (s, ms) => { for (const k of ['RIGHT', 'DOWN', 'LEFT', 'UP']) { s.keys[k].isDown = true; await wait(ms / 4); s.keys[k].isDown = false; } };
const index = () => g().cache.json.get('chapterIndex').chapters;

export async function chapter(n, opts = {}) {
  hook(); take();
  const meta = index().find(c => c.id.startsWith('ch' + n + '-'));
  const from = top();
  await startChapter(from, meta, 'knight', opts);
  g().scene.getScenes(true).filter(s => s !== from && s.sys.settings.key === 'Menu').forEach(s => s.scene.stop());
}

export async function tour() {
  hook(); take();
  const log = {};
  const note = k => { log[k] = `[${ambience.recipe()}] ${take()}`; };
  go('Hub', { cls: 'knight' });
  await until(() => top().sys.settings.key === 'Hub' && top().px); await wait(700);
  await walk(top(), 2000); note('Hub');
  go('Tavern', { cls: 'knight' });
  await until(() => top().sys.settings.key === 'Tavern' && top().px); await wait(700);
  await walk(top(), 1600); note('Tavern');
  for (const [n, area] of [[16, 'calicut'], [23, 'russia'], [6, 'london']]) {
    const world = await fetch('/data/chapters/' + index().find(c => c.id.startsWith('ch' + n + '-')).file).then(r => r.json());
    await chapter(n, { trial: { area } });
    await until(() => top().state && top().state.area === area && top().px, 15000); await wait(900);
    const s = top();
    await walk(s, 1800); note(`World ${n} ${area} (${Object.keys(world.world.areas).length} areas)`);
  }
  const s = top();
  s.toggleJournal(); await wait(150); s.toggleJournal(); await wait(400); note('journal');
  s.ask(s.makeQuestion('mixed'), () => {}); await wait(400); s.answer(0); await until(() => !s.quiz); note('question');
  s.apply({ shards: 1, note: 'test', src: 'check' }); await wait(300); note('shard');
  s.panel('A GAME'); sfx.play('ok'); await wait(500); note('inside a minigame'); s.closeOverlay();
  const cfg = s.cfg;
  go('Cutscene', { shots: cfg.chapter.cutscenes.intro, next: { key: 'Menu', data: {} } });
  await wait(3500); note('Cutscene ' + cfg.chapter.cutscenes.intro[0].anim);
  go('Battle', cfg);
  await until(() => top().sys.settings.key === 'Battle' && !top().introOn, 12000);
  const b = top();
  for (let i = 0; i < 3; i++) { b.session.send({ type: 'answer', correct: true, kind: b.kind, label: 'x', detail: 'y', power: 1 }); await wait(500); }
  note('Battle'); b.playPhase(2); b.playPulse(); await wait(200); note('Battle phase');
  b.finish({ result: 'lost', summary: { result: 'lost', bossName: 'x', bossHpLeft: 1, durationMs: 1000, supers: 0, players: [], missed: [] } });
  await until(() => top().sys.settings.key === 'Results'); await wait(300); note('Results');
  return log;
}

// The chapters with scenes of their own, the boss arenas, and a room indoors.
export async function tour2() {
  hook(); take();
  const log = {}, note = k => { log[k] = `[${ambience.recipe()}] ${take()}`; };
  const { loadChapter } = await import('/src/data/chapters.js');
  const world = () => g().scene.getScenes(true).find(s => s.px !== undefined && s.keys && s.sys.settings.key !== 'Menu');
  for (const n of [1, 2, 3, 4, 5]) {
    const meta = index().find(c => c.id.startsWith('ch' + n + '-'));
    localStorage.removeItem('timeRift.story.' + meta.id);
    const area = { 1: 'village', 3: 'steppe', 4: 'fort', 5: 'lodge' }[n];
    if (area) await chapter(n, { trial: { area } }); else await chapter(n);
    if (n === 2) { await until(() => top().sys.settings.key === 'Cutscene'); await wait(1200); note('ch2 opening'); top().finish(); await until(() => top().sys.settings.key === 'Sail'); await wait(1500); note('ch2 sailing'); continue; }
    if (!(await until(() => world() && world().state && world().state.area === area, 15000))) { note('ch' + n + ' did not open'); continue; }
    await wait(800);
    const s = world();
    if (s.dialog.active) { s.dialog.active = false; s.dialog.root.setVisible(false); }
    await walk(s, 1500); note(`ch${n} ${area} (${s.sys.settings.key})`);
    if (n === 4) {
      g().scene.pause(s.sys.settings.key);
      g().scene.start('Interior', { from: s.sys.settings.key, heroKey: s.heroKey, room: { name: 'x', room: 'workshop', style: 'japan', at: [2, 2], people: [] } });
      await wait(900); if (top().keys) await walk(top(), 900); note('indoors (' + top().sys.settings.key + ')');
    }
  }
  for (const n of [16, 17]) {
    const meta = index().find(c => c.id.startsWith('ch' + n + '-'));
    const c = await loadChapter(meta);
    if (!c.code) c.code = await import('/src/' + c.world.module);
    if (c.code.boot) c.code.boot(top());
    go('Arena', { chapter: c, localPlayerId: 'p1', mode: 'local', players: [{ id: 'p1', name: 'YOU', cls: 'mage' }] });
    await until(() => top().sys.settings.key === 'Arena' && top().hero); await wait(700);
    const s = top(); s.frozen = false; s.shoot(); s.dash(); s.shell(200, 80, 60, 200, 100); await wait(800); s.dashFor = 0; s.safeFor = 0; s.hurt(); await wait(200); note('Arena ' + n);
  }
  return log;
}

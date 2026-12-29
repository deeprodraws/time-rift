// Runs inside /boss_rooms (see pretend_rooms.mjs): opens n games, puts them in one
// room and starts a chapter's boss fight. The games' clocks are stepped by hand, so
// a whole fight takes seconds and nothing depends on how busy the computer is.
const Q = new URLSearchParams(location.search);
document.body.style.gridTemplateColumns = `repeat(2, ${Q.get('w') || 480}px)`;
const nap = ms => new Promise(r => setTimeout(r, ms)), NAMES = ['Ana', 'Ben', 'Cy', 'Dee'];
window.games = []; window.errs = [];
window.S = k => games[k].w.timeRift.scene.getScene('BossFight');
window.live = () => games.filter(g => !g.cut);
window.pump = async (ms, chunk = 100) => {
  for (let t = 0; t < ms; t += chunk) {
    for (const g of live()) for (let k = 0; k < chunk; k += 16.667) { g.T += 16.667; g.V += 16.667; g.w.timeRift.step(g.T, 16.667); }
    await nap(0);
  }
};
window.open1 = async k => {
  const f = document.createElement('iframe'); f.id = f.name = 'p' + (k + 1); f.src = '/index.html?test=0&menu'; f.style.cssText = 'width:' + (Q.get('w') || 480) + 'px;height:' + (Q.get('w') || 480) * 9 / 16 + 'px;border:0'; document.body.append(f);
  for (let i = 0; i < 600; i++) { await nap(150); try { const w = f.contentWindow, b = w.document.getElementById('sound-off'); if (b) b.click(); if (w.timeRift && w.timeRift.scene.isActive('Menu')) break; } catch (e) { /* loading */ } }
  const w = f.contentWindow; w.addEventListener('error', e => errs.push(k + ': ' + e.message)); w.addEventListener('unhandledrejection', e => errs.push(k + ': ' + (e.reason && e.reason.message)));
  games[k] = { w, f, T: w.performance.now() };
};
window.setup = async (chapterNo, n) => {
  await Promise.all(Array.from({ length: n }, (_, k) => open1(k)));
  let code = null;
  for (const [k, g] of games.entries()) {
    g.w.args = { chapterNo, code, name: NAMES[k] };
    code = await g.w.eval(`(async()=>{ const { Room } = await import('/src/net/Room.js'), { loadChapter } = await import('/src/data/chapters.js');
      const t = timeRift, meta = t.cache.json.get('chapterIndex').chapters.find(c => c.id.startsWith('ch' + args.chapterNo + '-'));
      window.room = args.code ? await Room.join(args.code, args.name) : await Room.create(meta, args.name); window.chapter = await loadChapter(meta);
      room.on('start', () => { if (window.went) return; window.went = 1; t.scene.getScene('Menu').scene.start('Battle', { mode: 'firebase', room, chapter, players: room.roster(), localPlayerId: room.uid }); });
      return room.code; })()`);
  }
  await nap(500);
  await games[0].w.room.start();
  for (let i = 0; i < 600 && !games.every((g, k) => g.w.timeRift.scene.isActive('BossFight') && S(k).step); i++) await nap(100);   // a busy computer can take a while
  games.forEach(g => { g.w.timeRift.loop.stop(); g.T = Math.max(g.T, g.w.performance.now()); g.V = Date.now(); g.w.Date.now = () => Math.round(g.V); });
  await pump(1700);
  return code;
};
// One move for player k if the game is waiting for them. choose(S) -> part id, right(S) -> bool
window.move = (k, choose, right) => {
  const s = S(k);
  if (!games[k].w.timeRift.scene.isActive('BossFight')) return 'out';
  if (s.step === 'read') s.go(true);
  else if (s.step === 'pick') s.pick(choose(s, k));
  else if (s.step === 'ask') { const n = s.ask.options.length; s.answer(right(s, k) ? s.ask.answer : (s.ask.answer + 1) % n); }
  return s.step;
};
window.hit = s => { const o = s.fight.open(); return (o.filter(p => p.id !== s.fight.state.glow).sort((a, b) => a.hp - b.hp)[0] || o[0]).id; };
window.guard = s => s.fight.state.glow;
// Play until stop() is true. Reports whether everyone always agreed on the fight.
window.play = async (choose, right, stop, limit = 45000) => {
  const t0 = Date.now(); let turns = 0;
  while (!stop() && Date.now() - t0 < limit) { for (const [k, g] of games.entries()) if (!g.cut) move(k, choose, right); await pump(200); await nap(12); turns++; }
  return { done: !!stop(), secs: Math.round((Date.now() - t0) / 1000), turns };
};
window.same = () => { const v = live().map(g => { const s = g.w.timeRift.scene.getScene('BossFight').fight.state; return JSON.stringify([s.round, s.glow, s.parts, s.core, s.over, Object.values(s.players).map(p => p.hearts)]); }); return v.every(x => x === v[0]); };
// The tab closes: everything in it stops, then the database notices.
window.leaveGame = k => { const w = games[k].w; w.room.unsubs.forEach(f => f()); w.timeRift.scene.getScene('BossFight').team.destroy(); for (let i = 0; i < 5000; i++) { w.clearTimeout(i); w.clearInterval(i); } games[k].cut = 1; cut('p' + (k + 1)); };
// The connection drops for a moment: the database forgets them, but the game is still open.
window.blip = k => { for (const p of drops['p' + (k + 1)] || []) put('p' + (k + 1), p, null).catch(() => {}); };
window.where = () => live().map(g => g.w.timeRift.scene.getScenes(true).map(s => s.sys.settings.key).join());
// A whole fight for n players: lose, check everyone agrees, retry, then win and leave together.
window.whole = async (ch, n) => {
  const out = { ch, n, code: !!(await setup(ch, n)) }, safe = s => (s.fight.state.glow && s.fight.open().some(p => p.id === s.fight.state.glow) ? s.fight.state.glow : (s.fight.open()[0] || { id: 'core' }).id);
  games.forEach((g, k) => { if (S(k).step === 'level') S(k).begin('normal'); }); await pump(1500);
  games.forEach((g, k) => { if (S(k).step === 'level') S(k).begin('normal'); });
  const any = f => games.some((g, k) => { try { return f(S(k)); } catch (e) { return false; } });
  out.lose = await play(safe, () => false, () => any(s => s.fight.state.over), 60000); await pump(3000); out.lostSame = same(); await play(safe, () => false, () => games.every((g, i) => S(i).step === 'lost'), 20000); out.steps = games.map((g, k) => S(k).step);
  const k = games.findIndex((g, i) => S(i).step === 'lost'); if (k >= 0) S(k).retry(); await pump(2500); out.again = same();
  out.win = await play(safe, () => true, () => games.every((g, i) => !g.w.timeRift.scene.isActive('BossFight') || S(i).step === 'won'), 90000);
  out.end = games.map((g, i) => S(i).step); await pump(6000); out.where = where(); out.errs = errs; return out;
};

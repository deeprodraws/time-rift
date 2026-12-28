// Play-test helpers for the in-page browser. Not part of the game.
//   const P = await import('/tools/playhelp.js');
//   await P.go('ch23-between-the-wars');   start a chapter (skips the intro cutscene)
//   await P.areas();                       visit every area, report errors
//   await P.games();                       open every minigame of the chapter
// Errors from the page collect in P.errs.

export const errs = [];
addEventListener('error', e => errs.push(e.message + ' @' + (e.filename || '').split('/').pop() + ':' + e.lineno));
addEventListener('unhandledrejection', e => errs.push('REJ ' + (e.reason && e.reason.message)));
export const sleep = ms => new Promise(r => setTimeout(r, ms));
export const G = () => window.timeRift;
export const active = () => G().scene.getScenes(true).map(s => s.scene.key);
export const world = () => G().scene.getScenes(true).find(s => s.world && s.state);

// The pane stops animation frames when it is not in front. Run the game loop on a timer instead.
export function keepAlive() { const L = G().loop; L.raf.stop(); L.raf.start(L.step.bind(L), true, L._target); }

export async function go(id, story = true) {
  const g = G(), so = document.getElementById('sound-off');
  keepAlive();
  if (so) so.click();
  for (let i = 0; i < 80 && !g.scene.isActive('Menu'); i++) { if (g.scene.isActive('Front')) g.scene.getScene('Front').scene.start('Menu'); await sleep(200); }
  const meta = g.cache.json.get('chapterIndex').chapters.find(c => c.id === id);
  if (!meta) return 'no such chapter';
  localStorage.removeItem('timeRift.story.' + id);
  const m = g.scene.getScene('Menu');
  m.story = story;
  await Promise.race([m.begin(meta, 'mage'), sleep(15000)]);
  for (let i = 0; i < 40 && !g.scene.isActive('Cutscene') && !world(); i++) await sleep(250);
  if (g.scene.isActive('Cutscene')) { const c = g.scene.getScene('Cutscene'); c.scene.start(c.next.key, c.next.data); }
  for (let i = 0; i < 40 && !world(); i++) await sleep(250);
  await sleep(1500);
  return { active: active(), menuStatus: m.status && m.status.text, errs: errs.slice() };
}

export async function areas() {
  const S = world(), out = [];
  if (!S) return 'no world scene: ' + active();
  for (const id of Object.keys(S.world.areas)) {
    const before = errs.length;
    try { S.enterArea(id); } catch (e) { errs.push('enterArea ' + id + ': ' + e.message); }
    await sleep(1600);
    const T = world();
    out.push(id + ' npcs=' + (T && T.npcs ? T.npcs.length : '?') + (errs.length > before ? ' ERR ' + errs.slice(before).join(' | ') : ''));
  }
  return out;
}

export function kinds() {
  const S = world();
  const m = JSON.stringify(S.world).match(/game:[a-z0-9_]+/g) || [];
  return [...new Set(m.map(x => x.slice(5)))];
}

// Open each minigame and let the test robot (window.__learn.act) play it to the end.
export async function games() {
  const S = world(), out = [];
  for (const k of kinds()) {
    const before = errs.length;
    window.__learn = null;
    try { S.code.act(S, 'game:' + k); } catch (e) { errs.push('act ' + k + ': ' + e.message); }
    for (let i = 0; i < 20 && !window.__learn; i++) await sleep(150);
    const E = window.__learn;
    let won = false, steps = 0;
    if (E) {
      for (let i = 0; i < 400 && S.overlay && !won; i++) {
        steps++;
        try { if (E.act) E.act(); else if (E.key) E.key('Space'); } catch (e) { errs.push('robot ' + k + ': ' + e.message); break; }
        await sleep(120);
        won = !!(E.layer && E.layer.list && E.layer.list.some(o => o.text === 'Done!'));
        if (E.over && !won && E.layer && E.layer.list.some(o => /did not make it/.test(o.text || ''))) { E.act && E.act(); }
      }
      try { if (E.act && won) E.act(); } catch (e) { errs.push('continue ' + k + ': ' + e.message); }
      await sleep(600);
    }
    try { if (S.overlay) S.closeOverlay(); } catch (e) { errs.push('close ' + k + ': ' + e.message); }
    S.state.flags && 0;
    await sleep(300);
    out.push(k + ' robot=' + !!E + ' won=' + won + ' steps=' + steps + (errs.length > before ? ' ERR ' + errs.slice(before).join(' | ') : ''));
  }
  return out;
}

// Tap through the intro cutscene shot by shot and report errors.
export async function intro(id) {
  const g = G(), before = errs.length;
  keepAlive();
  if (!g.scene.isActive('Menu')) return 'not at menu';
  const meta = g.cache.json.get('chapterIndex').chapters.find(c => c.id === id);
  localStorage.removeItem('timeRift.story.' + id);
  const m = g.scene.getScene('Menu');
  m.story = true;
  await Promise.race([m.begin(meta, 'mage'), sleep(15000)]);
  for (let i = 0; i < 40 && !g.scene.isActive('Cutscene'); i++) await sleep(250);
  const c = g.scene.getScene('Cutscene');
  if (!g.scene.isActive('Cutscene')) return 'no cutscene ' + active();
  const n = c.shots ? c.shots.length : '?';
  let last = -1, taps = 0;
  while (g.scene.isActive('Cutscene') && taps < 120) {
    await sleep(500);
    c.input.keyboard.emit('keydown-SPACE');   // window key events do not reach Phaser in the pane
    taps++;
  }
  return { shots: n, taps, after: active(), errs: errs.slice(before) };
}

// Whole check of chapters: start, walk every area, play every minigame. Results go in window.__all.
export async function chapters(ids) {
  const g = G();
  window.__all = {};
  for (const id of ids) {
    const before = errs.length;
    const r = { id };
    try {
      if (!g.scene.isActive('Menu')) { g.scene.getScenes(true).forEach(s => s.scene.stop()); g.scene.start('Menu'); await sleep(2500); }
      r.go = (await go(id)).active.join();
      r.areas = await areas();
      r.games = await games();
    } catch (e) { r.fatal = e.message; }
    r.errs = errs.slice(before);
    window.__all[id] = r;
  }
  window.__all.done = true;
}

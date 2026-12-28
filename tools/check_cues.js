// Plays cutscene shots in the real game and writes down when each sound starts,
// on the picture's own clock. On any page of the review server:
// const { cues } = await import('/tools/check_cues.js'); cues(['ch1/rift']); then read window.cueLog.
export async function cues(list, lineAfter = 4500, each = 9000) {
  const out = window.cueLog = { over: false }, sleep = ms => new Promise(r => setTimeout(r, ms));
  document.body.innerHTML = '<iframe id="g" src="/" allow="autoplay" style="width:960px;height:540px;border:0"></iframe>';
  const w = document.getElementById('g').contentWindow;
  while (!w.timeRift) await sleep(200);
  const from = p => new w.Function('p', 'return import(p)')(p);
  const { sfx } = await from('/src/core/sfx.js'), game = w.timeRift;
  const { rift } = await from('/src/core/riftwatch.js');
  while (!game.scene.getScenes(true).length) await sleep(200);
  w.document.getElementById('sound-on').click(); await sleep(2500);
  let log = [], size = 0;
  const saw = rift.saw; rift.saw = v => { size = v; saw(v); };
  const scene = () => game.scene.getScene('Cutscene'), at = () => { const s = scene(); return s && s.anim && s.anim.since != null ? Math.round(s.time.now - s.anim.since) : -1; };
  for (const k of ['playAt', 'hold', 'play']) { const real = sfx[k]; sfx[k] = function (n, ...a) { if (log) log.push(`${k === 'playAt' ? '' : k + ' '}${n}@${at()}${/^rift/.test(n) ? ' open ' + size.toFixed(2) : ''}`); return real.call(this, n, ...a); }; }
  const index = () => game.cache.json.get('chapterIndex').chapters;
  (await from('/src/progress/store.js')).holdProgress(true);
  const data = (await Promise.all(index().map(async m => Object.values((await (await fetch('/data/chapters/' + m.file)).json()).cutscenes || {}).flat()))).flat();
  for (const anim of list) {
    const shot = data.find(s => s.anim === anim) || { anim, lines: [] };
    log = []; size = 0;
    game.scene.getScenes(true).forEach(s => game.scene.stop(s.scene.key));
    game.scene.start('Cutscene', { shots: [{ ...shot }], next: { key: 'Menu', data: {} } });
    while (at() < 0) await sleep(50);
    const s = scene(); s.finish = () => {};
    while (at() < lineAfter || ((shot.lines || []).length && !(s.caption && s.caption.active))) await sleep(50);   // line 0 has to be up first
    if ((shot.lines || []).length > 1) { log.push('-- line 1 @' + at()); s.sayLine(shot.lines, 1); }
    while (at() < each) await sleep(50);
    out[anim] = log.join(', ');
  }
  out.over = true;
}

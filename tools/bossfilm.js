// Test helper, loaded by hand in a page opened with ?boss=N: plays one attack and
// lays its moments out side by side. film('jan'), film('jan', 'flinch').
(() => {
  const g = window.timeRift; let T = performance.now(), D = Date.now();
  g.loop.stop();
  Date.now = () => D;
  const S = () => g.scene.getScenes(true).find(s => s.parts), step = () => { T += 16.667; D += 16.667; g.step(T, 16.667); };
  window.adv = ms => { for (let t = 0; t < ms; t += 16.667) step(); };
  window.S = S;
  window.film = (part, what = 'hurt', at = [0, 160, 340, 400, 460, 540, 640, 800, 1000, 1250, 1500, 1800], crop = [0, 18, 480, 150], cols = 3) => {
    const s = S(), h = s.heroes[s.me], ev = { hurt: () => s.on_hurt({ part, dmg: s.def.dmg, list: [{ pid: s.me, hearts: 3 }] }), flinch: () => s.on_hit({ part, pid: s.me, dmg: 1, hp: 3 }), block: () => s.on_block({ part, pid: s.me }) }[what];
    const z = 1.0, w = crop[2] * z, hh = crop[3] * z, c = document.getElementById('film') || document.body.appendChild(document.createElement('canvas'));
    c.id = 'film'; c.width = w * cols; c.height = hh * Math.ceil(at.length / cols); c.style.cssText = 'position:fixed;left:0;top:0;z-index:99999;width:80vw;image-rendering:pixelated;background:#000';
    const x = c.getContext('2d'); x.imageSmoothingEnabled = false; const ms = ev(); let t = 0;
    const k = g.canvas.width / 480;
    at.forEach((q, i) => { while (t < q) { step(); t += 16.667; } x.drawImage(g.canvas, crop[0] * k, crop[1] * k, crop[2] * k, crop[3] * k, (i % cols) * w, Math.floor(i / cols) * hh, w, hh); });
    adv(1500);
    return ms;
  };
  // big(): every part's attack side by side, one row each. big('flinch') shows the hurt poses
  window.big = (what = 'hurt', at = [160, 420, 520, 700], parts = [...Object.keys(S().parts), 'core']) => {
    const o = document.createElement('canvas'), x = o.getContext('2d'); o.width = 480 * at.length; o.height = 150 * parts.length;
    parts.forEach((p, i) => { film(p, what, at, [0, 18, 480, 150], at.length); x.drawImage(document.getElementById('film'), 0, 150 * i); });
    document.getElementById('film').remove(); o.id = 'big'; o.style.cssText = 'position:fixed;left:0;top:0;z-index:99999;width:100vw;image-rendering:pixelated'; document.body.append(o);
  };
  // solo(): plays the whole fight alone. Answers all wrong until it is lost, retries, then answers all right
  window.solo = async (limit = 40000) => {
    const nap = ms => new Promise(r => setTimeout(r, ms)), t0 = performance.now(), log = { lost: 0, asked: 0, won: false };
    let right = false;
    while (!log.won && performance.now() - t0 < limit) {
      const s = S(); if (!s) break;
      if (s.step === 'read') s.go(true);
      else if (s.step === 'pick') { const ids = Object.keys(s.parts).filter(id => s.fight.open().some(p => p.id === id)); s.pick(ids[0] || 'core'); }
      else if (s.step === 'ask') { log.asked++; s.answer(right ? s.ask.answer : (s.ask.answer + 1) % s.opts.length); }
      else if (s.step === 'lost') { log.lost++; right = true; s.retry(); }
      else if (s.step === 'won') { log.won = true; break; }
      adv(400); await nap(4);
    }
    const s = S(); return { ...log, step: s && s.step, secs: Math.round((performance.now() - t0) / 1000), errs: window.bossErrs };
  };
  // ready(): from the sound question to the first screen of the fight
  window.ready = async level => { await new Promise(r => setTimeout(r, 200)); adv(2500); S().begin(level || 'easy'); await new Promise(r => setTimeout(r, 300)); adv(4000); return S().def.name; };
  window.bossErrs = []; window.addEventListener('error', e => window.bossErrs.push(e.message)); window.addEventListener('unhandledrejection', e => window.bossErrs.push(String(e.reason)));
})();

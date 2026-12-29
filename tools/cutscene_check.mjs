// Checks a chapter's cutscene in the real game, in its own hidden browser (always closed and cleaned up at the end).
//   node tools/cutscene_check.mjs play ch16-asian-transitions            starts the chapter, plays, skips, replays, and tries it with the art missing
//   node tools/cutscene_check.mjs slow ch16-asian-transitions            frames a second per shot on a 6x slower computer, new art against the drawn backup
//   node tools/cutscene_check.mjs film ch16-asian-transitions OUT.mp4 9,6.5,8,7.5 [intro|outro]    films it (seconds to stay on each shot; 7/8 = seconds on its first and second caption), plus OUT.png, a contact sheet
import { spawn, execFileSync } from 'child_process'; import http from 'http'; import fs from 'fs'; import os from 'os'; import path from 'path'; import { fileURLToPath } from 'url';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), [MODE, ID, OUT, HOLD = '', PART = 'intro'] = process.argv.slice(2), NUM = parseInt(ID.slice(2)) || 0, PORT = { play: 9421, slow: 9422, film: 9423 }[MODE] + 10 * NUM, shots = path.join(os.tmpdir(), 'time-rift-cutscene-frames-' + NUM);      // each chapter has its own port and folders, so two chats can test at once
const exe = ['C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'].find(p => fs.existsSync(p)), TYPE = { js: 'text/javascript', html: 'text/html', json: 'application/json', css: 'text/css', png: 'image/png', mp3: 'audio/mpeg' };
// One browser folder per job, reused. If a dead browser still locks it, take the next one; every run clears out the ones it can.
let dir = ''; for (const n of ['', '-2', '-3', '-4']) { const d = path.join(os.tmpdir(), 'time-rift-cutscene-' + MODE + NUM + n); try { fs.rmSync(d, { recursive: true, force: true }); dir ||= d; } catch { /* locked */ } }
if (!dir) throw Error('every test folder is locked: restart the computer or close leftover test browsers');
let missing = false; const bad = [], wait = ms => new Promise(r => setTimeout(r, ms));
const server = http.createServer((q, r) => {
  const u = decodeURIComponent(q.url.split('?')[0]).replace(/\/$/, '/index.html');
  if (q.method === 'POST') { const b = []; q.on('data', d => b.push(d)).on('end', () => { fs.writeFileSync(path.join(shots, path.basename(u)), Buffer.from(Buffer.concat(b).toString().split(',')[1], 'base64')); r.end(); }); return; }
  const f = path.join(ROOT, u); if (!f.startsWith(ROOT) || !fs.existsSync(f) || (missing && u.startsWith('/assets/cutscenes/'))) { r.writeHead(404); return r.end(); }
  r.writeHead(200, { 'Content-Type': TYPE[f.split('.').pop()] || 'application/octet-stream', 'Cache-Control': 'no-store' }); fs.createReadStream(f).pipe(r);
}).listen(0, '127.0.0.1');
let chrome, ws, fails = 0; const ok = (n, p, more = '') => { if (!p) fails++; console.log(p ? 'ok  ' : 'FAIL', n, more); };
const clean = async () => { try { ws?.close(); } catch { /* closed */ } await wait(800); if (chrome?.pid) { try { execFileSync('taskkill', ['/PID', String(chrome.pid), '/T', '/F'], { stdio: 'ignore' }); } catch { /* already closed */ } } server.close(); for (let i = 0; i < 12 && fs.existsSync(dir); i++) { try { fs.rmSync(dir, { recursive: true, force: true }); } catch { await wait(700); } } if (fs.existsSync(dir)) console.log('test folder left:', dir); if (MODE === 'film') fs.rmSync(shots, { recursive: true, force: true, maxRetries: 10, retryDelay: 300 }); };
const cap = setTimeout(async () => { console.log('FAIL timed out', MODE === 'film' && fs.existsSync(shots) ? fs.readdirSync(shots).length + ' frames done' : ''); try { ws.send(JSON.stringify({ id: 1e6, method: 'Browser.close' })); } catch { /* not open */ } await clean(); process.exit(1); }, +(process.env.CAP || (MODE === 'film' ? 580 : 170)) * 1000);
try {
  await wait(100); chrome = spawn(exe, ['--headless=new', '--mute-audio', '--disable-gpu', '--enable-unsafe-swiftshader', '--window-size=1300,900', '--remote-debugging-port=' + PORT, '--user-data-dir=' + dir, 'about:blank'], { stdio: 'ignore' });
  let t; for (let i = 0; i < 60 && !t; i++) { await wait(250); try { t = (await (await fetch(`http://127.0.0.1:${PORT}/json`)).json()).find(x => x.type === 'page'); } catch { /* starting */ } }
  ws = new WebSocket(t.webSocketDebuggerUrl); await new Promise(r => ws.onopen = r); let id = 0; const back = {};
  ws.onmessage = e => { let m; try { m = JSON.parse(e.data); } catch { return; }      // a garbled message happens when memory runs short
    if (m.id) back[m.id]?.(m); else if (m.method === 'Runtime.consoleAPICalled' && MODE === 'film' && m.params.args[0]?.value === 'filming') console.log('filming, scene state', m.params.args[1].value, m.params.args[2].value); else if (m.method === 'Runtime.exceptionThrown') bad.push(m.params.exceptionDetails.exception?.description?.slice(0, 240)); };
  const send = (method, params = {}) => new Promise(r => { back[++id] = r; ws.send(JSON.stringify({ id, method, params })); });
  const ev = async x => { const r = await send('Runtime.evaluate', { expression: `(async()=>{${x}})()`, awaitPromise: true, returnByValue: true, userGesture: true }); if (r.result.exceptionDetails) throw new Error(r.result.exceptionDetails.exception?.description); return r.result.result.value; };
  const until = async (x, ms = 45000) => { const t0 = Date.now(); while (Date.now() - t0 < ms) { if (await ev(`return !!(${x})`)) return true; await wait(100); } return false; };
  const Q = "timeRift.scene.getScene('Cutscene')", ON = "timeRift.scene.isActive('Cutscene')", reels = "timeRift.textures.getTextureKeys().filter(k => k.startsWith('reel_')).length", key = k => ev(`${Q}.input.keyboard.emit('keydown-${k}')`);
  await send('Runtime.enable'); await send('Network.enable'); await send('Network.setCacheDisabled', { cacheDisabled: true });
  const page = async p => { await send('Page.navigate', { url: `http://127.0.0.1:${server.address().port}/${p}` }); await wait(800); if (!await until("window.timeRift && timeRift.scene.isActive('Menu')", 40000)) throw Error('the game did not start'); };
  const start = () => ev(`const l = await (await fetch('data/chapters/index.json')).json(), m = l.chapters.find(c => c.id === '${ID}'), L = await import('/src/core/launch.js'); for (const s of timeRift.scene.getScenes(true)) if (s.sys.settings.key !== 'Menu') timeRift.scene.stop(s.sys.settings.key); if (!timeRift.scene.isActive('Menu')) timeRift.scene.start('Menu'); await new Promise(r => setTimeout(r, 400)); localStorage.clear(); await L.startChapter(timeRift.scene.getScene('Menu'), m, 'mage')`);
  const left = `!${ON} && timeRift.scene.getScenes(true).length > 0`;
  if (MODE === 'play') {
    await page('?menu&test=0'); await ev("document.getElementById('sound-on').click()");
    for (const round of ['first time', 'second time']) {
      const t0 = Date.now(); await start(); ok(`${round}: starts`, await until(`${ON} && ${Q}.anim && ${Q}.anim.since !== null`) || console.log(await ev(`return JSON.stringify([timeRift.scene.getScenes(false).filter(s => s.sys.settings.status > 1 && s.sys.settings.status < 7).map(s => s.sys.settings.key + s.sys.settings.status), ${Q}.idx, ${Q}.load.state, ${Q}.load.totalToLoad, ${Q}.load.totalComplete, ${Q}.load.totalFailed])`)), `${Date.now() - t0} ms to the first picture, ${await ev('return ' + reels)} sheets`);
      const at = await ev(`return ${Q}.time.now - ${Q}.anim.since`); ok(`${round}: from the beginning`, at < 1500, `${Math.round(at)} ms in`);
      if (round === 'first time') {
        const seen = []; for (let i = 0; i < 260 && await ev('return ' + ON); i++) { const n = await ev(`return ${Q}.idx`); if (!seen.includes(n)) seen.push(n); await key('SPACE'); await wait(150); }
        ok('every shot plays, then the chapter', await until(left), seen.length + ' shots'); ok('sheets are thrown away after', await ev(`return ${reels}`) === 0);
      } else { await key('ESC'); ok('Esc skips', await until(left)); }
    }
    missing = true; await start(); ok('art missing: the drawn version plays', await until(`${ON} && ${Q}.anim`) && await ev(`return ${reels}`) === 0); await wait(1200); ok('and its music', await ev("return !!(await import('/src/core/music.js')).music.state().wanted")); await key('ESC'); await until(left);
  } else if (MODE === 'slow') {
    for (missing of [false, true]) {
      await page('?menu&test=0'); await start(); await until(`${ON} && ${Q}.anim`); await send('Emulation.setCPUThrottlingRate', { rate: 6 }); const out = [];
      const n = await ev(`return ${Q}.shots.length`);
      for (let i = 0; i < n; i++) { if (i) { await ev(`${Q}.idx = ${i - 1}; ${Q}.caption.close(); ${Q}.nextShot()`); } await wait(700); out.push(await ev(`let n = 0; const g = timeRift, t0 = performance.now(), f = () => n++; g.events.on('postrender', f); await new Promise(r => setTimeout(r, 4000)); g.events.off('postrender', f); return Math.round(n / (performance.now() - t0) * 1000)`)); }
      await send('Emulation.setCPUThrottlingRate', { rate: 1 }); console.log(missing ? 'drawn backup:' : 'new art:     ', out.join(', '), 'frames a second');
    }
  } else {
    fs.rmSync(shots, { recursive: true, force: true }); fs.mkdirSync(shots, { recursive: true }); await page('tools/cutscenes.html'); const hold = HOLD.split(',').filter(Boolean).map(h => h.split('/').map(Number));
    // The reply to a long film can get lost when memory runs short, so the page also posts a file named after the number of pictures.
    const posted = async () => { for (;;) { await wait(1000); const f = fs.readdirSync(shots), d = f.find(x => x.startsWith('done-')), k = d ? parseInt(d.slice(5)) : 0; if (k && f.length > k) { await wait(1500); return k; } } };
    const n = await Promise.race([posted(), ev(`
      const g = timeRift, l = await (await fetch('data/chapters/index.json')).json(), m = l.chapters.find(c => c.id === '${ID}'), d = await (await fetch('data/chapters/' + (m.file || m.id + '.json'))).json(), shots = d.cutscenes['${PART}'], hold = shots.map((s, i) => ${JSON.stringify(hold)}[i] || [7]);
      await document.fonts.load('16px VT323'); g.scene.stop('Menu'); g.loop.stop(); let now = Date.now(), clock = g.loop.time, shown = 0, n = 0; Date.now = () => now; const step = () => { now += 1000 / 30; clock += 1000 / 30; g.step(clock, 1000 / 30); };
      step(); const q = g.scene.getScene('Cutscene'); Object.defineProperty(q.sys.time, 'now', { get: () => shown * 1000 / 30, set() {} }); g.scene.start('Cutscene', { shots, music: 'story', next: { key: 'Menu', data: {} } });
      for (let i = 0; i < 400 && !(q.sys.settings.status === 5 && q.shots === shots); i++) { step(); await new Promise(r => setTimeout(r, 25)); }
      console.log('filming', q.sys.settings.status, q.shots === shots); const jobs = [], small = document.createElement('canvas'); small.width = 960; small.height = 540; const c = small.getContext('2d'); c.imageSmoothingEnabled = false; let was = -1, from = 0, part = 0;
      while (!q.finished && n < 3600) { shown = n; step(); if (q.idx !== was) { was = q.idx; from = n; part = 0; } const talk = q.talker; const H = hold[q.idx]; if (n - from > (H[part] ?? (part ? 0 : H[0])) * 30 && talk && talk.active && talk.shown >= (talk.full || '').length) { if (q.idx === shots.length - 1 && part >= H.length - 1) break; if (part < H.length - 1) { part++; from = n; } q.input.keyboard.emit('keydown-SPACE'); } c.drawImage(g.canvas, 0, 0, 960, 540); jobs.push(fetch('/' + String(n++).padStart(4, '0') + '.png', { method: 'POST', body: small.toDataURL() })); if (jobs.length > 8) await Promise.all(jobs.splice(0)); }
      await fetch('/done-' + n + '.txt', { method: 'POST', body: ',' }); await Promise.all(jobs); return n;`)]);
    const got = fs.readdirSync(shots).filter(f => f.endsWith('.png')).length; if (got !== n) throw Error('pictures missing: ' + got + ' of ' + n);
    const F = path.join(shots, '%04d.png'), run = (...a) => execFileSync('ffmpeg', ['-v', 'error', '-y', ...a]); run('-framerate', '30', '-i', F, '-vf', 'scale=1440:810:flags=neighbor', '-c:v', 'libx264', '-crf', '17', '-preset', 'fast', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', OUT);
    run('-framerate', '30', '-i', F, '-vf', `select='not(mod(n,${Math.ceil(n / 12)}))',scale=640:360,tile=3x4`, '-frames:v', '1', '-fps_mode', 'passthrough', OUT.replace(/\.mp4$/, '.png')); console.log(n, 'frames,', (n / 30).toFixed(1), 'seconds');
  }
  ok('no script errors', !bad.length, [...new Set(bad)].join(' | ')); await Promise.race([send('Browser.close'), wait(3000)]);
} catch (e) { fails++; console.log('FAIL', e.message, bad.slice(0, 2).join(' | ')); try { ws.send(JSON.stringify({ id: 1e6, method: 'Browser.close' })); } catch { /* not open */ } }
clearTimeout(cap); await clean(); process.exit(fails ? 1 : 0);

// Check the travel system (src/core/travel) in real chapters, headless.
//   node tools/check_travel.js <out folder> <chapter id> [more ids]
// For every area: how many Rift Anchors stand there, which ride waits, and a picture
// of the whole map. Then it plays one area: dash, ride, and an anchor jump.
// AREAS=a,b keeps to those areas. TRAVEL_EVAL=file.js runs that file in the page instead (S is the world);
// SLOW=4 makes the processor act four times slower, like a Chromebook.
// PROFILE=file.json records which functions the processor spends its time in while that file runs.
// CAST=1 counts how many different pictures reached the screen between the two times in window.BUSY.
// FILM=12 then takes that many pictures in a row.
const { spawn } = require('child_process'), fs = require('fs'), path = require('path'), http = require('http'), os = require('os');
const ROOT = path.join(__dirname, '..'), [outArg, ...ids] = process.argv.slice(2), OUT = path.resolve(outArg);
fs.mkdirSync(OUT, { recursive: true });
const sleep = ms => new Promise(r => setTimeout(r, ms));
const TYPES = { '.js': 'text/javascript', '.html': 'text/html', '.json': 'application/json', '.png': 'image/png', '.mp3': 'audio/mpeg', '.css': 'text/css' };
const server = http.createServer((q, res) => { const u = decodeURIComponent(new URL(q.url, 'http://x').pathname);
  fs.readFile(path.join(ROOT, u === '/' ? 'index.html' : u), (e, d) => { if (e) { res.writeHead(404); return res.end(); } res.writeHead(200, { 'content-type': TYPES[path.extname(u)] || 'text/html' }); res.end(d); }); });
(async () => {
  await new Promise(r => server.listen(0, '127.0.0.1', r));
  const url = `http://127.0.0.1:${server.address().port}/index.html?menu`, port = 9300 + Math.floor(Math.random() * 600), dir = fs.mkdtempSync(path.join(os.tmpdir(), 'travel-'));
  const chrome = spawn('C:/Program Files/Google/Chrome/Application/chrome.exe', ['--headless=new', '--remote-debugging-port=' + port, '--user-data-dir=' + dir, '--window-size=960,627', '--mute-audio', 'about:blank'], { stdio: 'ignore' });
  // chrome.kill() alone leaves the browser running on Windows, so ask it to close, then take the whole tree.
  let ask = null;
  const shut = () => { try { ask && ask(); } catch (e) { /* gone */ } setTimeout(() => { try { require('child_process').execSync(`taskkill /PID ${chrome.pid} /T /F`, { stdio: 'ignore' }); } catch (e) { /* closed itself */ } }, 400); };
  setTimeout(() => { console.log('out of time'); shut(); setTimeout(() => process.exit(1), 900); }, 58000);   // one or two chapters fit
  try {
    let page; for (let k = 0; k < 100 && !page; k++) { await sleep(200); try { page = (await (await fetch(`http://127.0.0.1:${port}/json/list`)).json()).find(x => x.type === 'page'); } catch (e) {} }
    const ws = new WebSocket(page.webSocketDebuggerUrl); await new Promise(r => (ws.onopen = r));
    let n = 0; const wait = {}, errors = [];
    const cast = { on: 0, got: [] };
    ws.onmessage = e => { const m = JSON.parse(e.data); if (m.method === 'Page.screencastFrame') { cast.got.push([m.params.metadata.timestamp * 1000, m.params.data]); send('Page.screencastFrameAck', { sessionId: m.params.sessionId }); } if (wait[m.id]) wait[m.id](m);
      if (m.method === 'Runtime.exceptionThrown') errors.push(m.params.exceptionDetails.exception?.description?.slice(0, 300) || m.params.exceptionDetails.text);
      if (m.method === 'Runtime.consoleAPICalled' && m.params.type === 'error') errors.push(m.params.args.map(a => a.value || a.description).join(' ').slice(0, 300)); };
    const send = (method, params = {}) => new Promise(r => { wait[++n] = r; ws.send(JSON.stringify({ id: n, method, params })); });
    const ev = async code => { const r = await send('Runtime.evaluate', { expression: code, awaitPromise: true, returnByValue: true }); if (r.result.exceptionDetails) throw new Error(r.result.exceptionDetails.exception?.description || 'failed'); return r.result.result.value; };
    const until = async code => { for (let k = 0; k < 120; k++) { if (await ev(`(()=>{try{return !!(${code})}catch(e){return false}})()`)) return true; await sleep(250); } return false; };
    const shot = async f => { const box = await ev(`(()=>{const b=document.querySelector('canvas').getBoundingClientRect(); return {x:b.x,y:b.y,width:b.width,height:b.height,scale:1}})()`); const s = await send('Page.captureScreenshot', { format: 'png', clip: box }); fs.writeFileSync(path.join(OUT, f), Buffer.from(s.result.data, 'base64')); };
    const key = async (k, code, vk, ms = 60) => { await send('Input.dispatchKeyEvent', { type: 'keyDown', key: k, code, windowsVirtualKeyCode: vk }); await sleep(ms); await send('Input.dispatchKeyEvent', { type: 'keyUp', key: k, code, windowsVirtualKeyCode: vk }); };
    ask = () => send('Browser.close');
    await send('Page.enable'); await send('Runtime.enable');
    for (const id of ids) {
      await send('Page.navigate', { url: 'about:blank' }); await send('Page.navigate', { url });
      await until(`document.getElementById('sound-off')`); await sleep(400); await until(`window.timeRift && window.timeRift.scene.isActive('Menu')`);
      await ev(`localStorage.clear(); document.getElementById('sound-off').click(); 1`);
      await ev(`(async()=>{const {startChapter}=await import('/src/core/launch.js'); const m=window.timeRift.scene.getScene('Menu'), meta=window.timeRift.cache.json.get('chapterIndex').chapters.find(c=>c.id==='${id}'); await startChapter(m, meta, 'knight'); return 1})()`);
      const F = `window.timeRift.scene.scenes.find(s=>s.world && s.rows && s.layer && s.sys.isActive())`; let open = false;
      for (let k = 0; k < 60 && !open; k++) { await ev(`(()=>{const c=window.timeRift.scene.getScene('Cutscene'); if(window.timeRift.scene.isActive('Cutscene')) c.scene.start(c.next.key, c.next.data); return 1})()`); await sleep(400); open = await ev(`!!(${F})`); }
      if (!open) { console.log(id, 'no world'); continue; }
      await ev(`window.S=${F}; window.hush=()=>{ for(let i=0;i<40&&S.dialog.active;i++) S.dialog.hide?S.dialog.hide():S.dialog.advance(); S.dialog.active=false; S.dialog.justClosed=false; if(S.overlay) S.closeOverlay(); if(S.quiz) S.quiz=null; }; 1`);
      if (process.env.SLOW) await send('Emulation.setCPUThrottlingRate', { rate: +process.env.SLOW });
      if (process.env.CAST) { cast.on = 1; await send('Page.startScreencast', { format: 'jpeg', quality: 40, everyNthFrame: 1 }); }
      if (process.env.TRAVEL_EVAL) { await sleep(1500); if (process.env.PROFILE) { await send('Profiler.enable'); await send('Profiler.setSamplingInterval', { interval: 500 }); await send('Profiler.start'); } console.log(id, await ev(fs.readFileSync(process.env.TRAVEL_EVAL, 'utf8'))); if (process.env.PROFILE) fs.writeFileSync(process.env.PROFILE, JSON.stringify((await send('Profiler.stop')).result.profile)); if (cast.on) { const [from, to] = await ev('window.BUSY || [0, 0]'), f = cast.got.filter(x => x[0] >= from && x[0] <= to); console.log(`screen while busy for ${Math.round(to - from)} ms: ${f.length} pictures, ${new Set(f.map(x => x[1])).size} different`); } await shot(`${id}.eval.png`); for (let i = 0; i < +(process.env.FILM || 0); i++) { await shot(`film${String(i).padStart(2, '0')}.png`); await sleep(60); } console.log('errors:', errors.length ? [...new Set(errors)].slice(0, 5) : 'none'); errors.length = 0; continue; }
      const only = process.env.AREAS && process.env.AREAS.split(',');
      const info = await ev(`[Object.keys(S.world.areas)${only ? `.filter(a=>${JSON.stringify(only)}.includes(a))` : ''}]`); let played = false;
      for (const area of info[0]) {
        try {
          await ev(`hush(); S.leaving=false; (()=>{const a=S.world.areas['${area}'],e=Object.keys(a.exits||{})[0]; S.enterArea('${area}',null,a.map.some(r=>r.includes('@'))?undefined:e);})(); hush(); 1`); await sleep(700); await ev(`hush(); 1`); await sleep(500); await ev(`hush(); 1`);
          await until(`S.travelling.layer===S.layer`);
          const r = await ev(`(()=>{const t=S.travelling; return {n:t.anchors.list.length, at:t.anchors.list.map(a=>[Math.round(a.x/16),Math.round(a.y/16)]).join(' '), kind:t.kind, parked:!!t.ride, indoor:!!S.indoor}})()`);
          console.log(`${id}.${area}: anchors ${r.n} [${r.at}] ride ${r.kind || '-'}${r.kind ? (r.parked ? ' parked' : ' NOT PARKED') : ''}${r.indoor ? ' indoor' : ''}`);
          await ev(`(()=>{const s=S,z=s.Z; window.back=()=>{s.layer.setScale(z);s.topLayer.setScale(z);s.scene.resume();}; s.scene.pause(); const k=Math.min(480/s.map.width,236/s.map.height); for(const l of [s.layer,s.topLayer]) l.setScale(k).setPosition(0,16); return 1})()`);
          await sleep(150); await shot(`${id}.${area}.png`); await ev(`back(); 1`);
          if (!played && r.n > 1 && r.kind && r.parked) {
            played = true;
            const walk = async () => ev(`(async()=>{const x=S.px,y=S.py; await new Promise(r=>setTimeout(r,500)); return Math.hypot(S.px-x,S.py-y)})()`);
            await ev(`window.go=a=>{hush(); S.px=a.x; S.py=a.y+10;}; go(S.travelling.anchors.list[0]); 1`); await sleep(300); await ev(`hush(); 1`); await sleep(300);
            await ev(`go(S.travelling.anchors.list[1]); 1`); await sleep(400); await ev(`hush(); 1`); await sleep(300);
            await shot(`${id}.play1-anchor.png`);
            await key(' ', 'Space', 32); await sleep(400); await shot(`${id}.play2-map.png`);
            const b = await ev(`[S.px,S.py]`); await key(' ', 'Space', 32); await sleep(1100); const c = await ev(`[S.px,S.py]`);
            console.log('  jump moved', Math.round(Math.hypot(c[0] - b[0], c[1] - b[1])), 'px');
            await ev(`hush(); S.px=S.travelling.ride.x; S.py=S.travelling.ride.y+8; 1`); await sleep(300); await shot(`${id}.play3-parked.png`);
            await key(' ', 'Space', 32); await sleep(400); const say = await ev(`S.dialog.active`); await ev(`hush(); 1`); await sleep(400);
            console.log('  riding', await ev(`S.travelling.riding`), 'first-time text', say);
            for (const [nm, k, code, vk] of [['right', 'ArrowRight', 'ArrowRight', 39], ['down', 'ArrowDown', 'ArrowDown', 40], ['up', 'ArrowUp', 'ArrowUp', 38]]) {
              await send('Input.dispatchKeyEvent', { type: 'keyDown', key: k, code, windowsVirtualKeyCode: vk }); const d = await walk(); if (nm === 'right') { await key('Shift', 'ShiftLeft', 16, 30); await sleep(40); }
              await shot(`${id}.play4-${nm}.png`); await send('Input.dispatchKeyEvent', { type: 'keyUp', key: k, code, windowsVirtualKeyCode: vk }); console.log('  ride', nm, Math.round(d * 2), 'px/s');
            }
            await key('r', 'KeyR', 82); await sleep(200); console.log('  off:', !(await ev(`S.travelling.riding`)));
          }
        } catch (e) { console.log(id, area, 'ERROR', e.message.slice(0, 200)); }
      }
      console.log(id, 'errors:', errors.length ? [...new Set(errors)].slice(0, 5) : 'none'); errors.length = 0;
    }
  } finally { shut(); server.close(); setTimeout(() => process.exit(0), 900); }
})();

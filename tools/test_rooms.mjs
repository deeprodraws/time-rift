// Real multiplayer without the internet: 2 to 4 whole copies of the game side by side in
// one headless page, joined through the game's own Room code by a pretend Firebase that
// lives in the page around them. Checks jumping between eras while others play.
//   node tools/test_rooms.mjs <players 2-4> <out folder> [boss|leave]
// boss (default): ends with everyone being pulled into the boss fight mid-jump.
// leave: ends with the host leaving mid-jump.
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import os from 'node:os';
import { spawn, execSync } from 'node:child_process'; import { fileURLToPath } from 'node:url';
const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..'), N = +process.argv[2] || 2, OUT = path.resolve(process.argv[3] || '.'), END = process.argv[4] || 'boss';
fs.mkdirSync(OUT, { recursive: true });
const sleep = ms => new Promise(r => setTimeout(r, ms));
const TYPES = { '.js': 'text/javascript', '.html': 'text/html', '.json': 'application/json', '.png': 'image/png', '.mp3': 'audio/mpeg', '.css': 'text/css' };

// The page around the games: the pretend database.
const PARENT = `<!doctype html><body style="margin:0;background:#000;display:grid;grid-template-columns:repeat(2,480px)"><script>
const tree = {}, subs = [], drops = {}; let n = 0; const LAG = 60;
const seg = p => p.split('/').filter(Boolean), clone = v => v === undefined ? null : JSON.parse(JSON.stringify(v));
const read = p => seg(p).reduce((o, k) => (o == null ? undefined : o[k]), tree);
const time = v => { if (v && typeof v === 'object') { if (v['.sv']) return Date.now(); for (const k in v) v[k] = time(v[k]); } return v; };
function allowed(uid, p, v) {                      // the rules in firebase-rules.json that matter here
  const [r, code, a, id] = seg(p), host = (read('rooms/' + code + '/meta') || {}).hostId;
  if (host === uid) return true;
  if (a === 'meta') return !host && v && v.hostId === uid;
  if (a === 'players') return id === uid;
  if (a === 'actions') return typeof v === 'string' && v.length < 800 && !read(p) && !!read('rooms/' + code + '/players/' + uid);
  return false;
}
window.denied = []; window.writes = 0;
function put(uid, p, v) {
  if (!allowed(uid, p, v)) { denied.push(uid + ' ' + p); return Promise.reject(new Error('PERMISSION_DENIED ' + p)); }
  writes++; v = time(clone(v));
  const k = seg(p), last = k.pop(); let o = tree;
  for (const s of k) { if (o[s] == null || typeof o[s] !== 'object') o[s] = {}; o = o[s]; }
  if (v == null) { delete o[last]; for (let i = k.length; i > 0; i--) { const q = k.slice(0, i).join('/'), h = read(q); if (h && !Object.keys(h).length) { const kk = k.slice(0, i), l = kk.pop(); delete kk.reduce((x, s) => x[s], tree)[l]; } } } else o[last] = v;
  tell(p); return new Promise(r => setTimeout(r, LAG));
}
function tell(p) { for (const s of [...subs]) if ((p + '/').startsWith(s.p + '/') || (s.p + '/').startsWith(p + '/')) setTimeout(() => { if (!s.off) s.fire(); }, LAG + Math.random() * 60); }
const snap = (key, v) => ({ key, val: () => clone(v), exists: () => v != null });
window.apiFor = uid => ({
  getDatabase: () => ({}), ref: (db, p) => p || '', serverTimestamp: () => ({ '.sv': 'timestamp' }),
  get: p => new Promise(r => setTimeout(() => r(snap('', clone(read(p)))), LAG)),
  set: (p, v) => put(uid, p, v), remove: p => put(uid, p, null),
  update: (p, v) => Promise.all(Object.keys(v).map(k => put(uid, p + '/' + k, v[k]))),
  push: (p, v) => put(uid, p + '/k' + String(++n).padStart(8, '0'), v),
  onDisconnect: p => ({ remove: () => { (drops[uid] = drops[uid] || []).push(p); return Promise.resolve(); } }),
  onValue: (p, f) => { let was; const s = { p, fire: () => { const v = JSON.stringify(read(p) ?? null); if (v === was) return; was = v; f(snap(p.split('/').pop(), JSON.parse(v))); } }; subs.push(s); setTimeout(() => { if (!s.off) s.fire(); }, LAG); return () => { s.off = 1; }; },
  onChildAdded: (p, f) => { const seen = new Set(), s = { p, fire: () => { const v = read(p) || {}; for (const k of seen) if (!(k in v)) seen.delete(k); for (const k of Object.keys(v).sort()) if (!seen.has(k)) { seen.add(k); f(snap(k, v[k])); } } }; subs.push(s); setTimeout(() => { if (!s.off) s.fire(); }, LAG); return () => { s.off = 1; }; }
});
window.cut = uid => { document.getElementById(uid).remove(); for (const p of drops[uid] || []) put(uid, p, null).catch(() => {}); };   // the tab closes
</script></body>`;
const API = ['getDatabase', 'ref', 'serverTimestamp', 'get', 'set', 'remove', 'update', 'push', 'onDisconnect', 'onValue', 'onChildAdded'];
const FAKE = {
  'firebase-app.js': 'export const initializeApp = () => ({});',
  'firebase-auth.js': 'export const getAuth = () => ({}), browserSessionPersistence = {}, setPersistence = async () => {}, signInAnonymously = async () => ({ user: { uid: window.name } });',
  'firebase-database.js': `const a = parent.apiFor(window.name); export const { ${API.join(', ')} } = a;`
};
const server = http.createServer((q, res) => {
  const u = decodeURIComponent(new URL(q.url, 'http://x').pathname), fake = u.startsWith('/vendor/firebase/') && FAKE[path.basename(u)];
  if (u === '/parent') { res.writeHead(200, { 'content-type': 'text/html' }); return res.end(PARENT); }
  if (fake) { res.writeHead(200, { 'content-type': 'text/javascript' }); return res.end(fake); }
  fs.readFile(path.join(ROOT, u === '/' ? 'index.html' : u), (e, d) => { if (e) { res.writeHead(404); return res.end(); } res.writeHead(200, { 'content-type': TYPES[path.extname(u)] || 'application/octet-stream' }); res.end(d); });
});
await new Promise(r => server.listen(0, '127.0.0.1', r));
const base = `http://127.0.0.1:${server.address().port}`, port = 9900 + Math.floor(Math.random() * 90), dir = fs.mkdtempSync(path.join(os.tmpdir(), 'rooms-'));
const chrome = spawn('C:/Program Files/Google/Chrome/Application/chrome.exe', ['--headless=new', '--remote-debugging-port=' + port, '--user-data-dir=' + dir, '--window-size=980,720', '--mute-audio', 'about:blank'], { stdio: 'ignore' });
let ws, id = 0, failed = 0; const wait = {}, errors = [];
const send = (method, params = {}) => new Promise(r => { wait[++id] = r; ws.send(JSON.stringify({ id, method, params })); });
const quit = async code => { try { ws.send(JSON.stringify({ id: ++id, method: 'Browser.close' })); } catch (e) { /* gone */ } await sleep(500); try { execSync(`taskkill /PID ${chrome.pid} /T /F`, { stdio: 'ignore' }); } catch (e) { /* closed itself */ } process.exit(code); };
const began = Date.now(), at = () => ((Date.now() - began) / 1000).toFixed(0) + 's';
setTimeout(() => { console.log('out of time'); quit(1); }, +(process.env.LIMIT || 170) * 1000);
const ok = (c, msg, more = '') => { console.log(`${c ? 'ok  ' : 'FAIL'} ${msg}${c ? '' : ' ' + JSON.stringify(more)}`); if (!c) failed++; };
let page; for (let k = 0; k < 100 && !page; k++) { await sleep(200); try { page = (await (await fetch(`http://127.0.0.1:${port}/json/list`)).json()).find(x => x.type === 'page'); } catch (e) { /* not yet */ } }
ws = new WebSocket(page.webSocketDebuggerUrl); await new Promise(r => { ws.onopen = r; });
ws.onmessage = e => { const m = JSON.parse(e.data); if (wait[m.id]) wait[m.id](m);
  if (m.method === 'Runtime.exceptionThrown') errors.push(m.params.exceptionDetails.exception?.description?.slice(0, 400) || m.params.exceptionDetails.text);
  if (m.method === 'Runtime.consoleAPICalled' && ['error', 'warning'].includes(m.params.type)) { const t = m.params.args.map(a => a.value || a.description).join(' ').slice(0, 400); if (!/WebGL|GPU|AudioContext|GL Driver/.test(t)) errors.push(t); } };
const ev = async code => { const r = await send('Runtime.evaluate', { expression: code, awaitPromise: true, returnByValue: true }); if (r.result.exceptionDetails) throw new Error(r.result.exceptionDetails.exception?.description || 'failed'); return r.result.result.value; };
// Run code in one player's game: S the world, T its travel, E eras.js.
const inn = (p, code) => ev(`(async()=>{ const w=document.getElementById('${p}').contentWindow; return w.eval(${JSON.stringify(`(async()=>{ const S=window.S, T=S&&S.travelling, E=window.E; ${code} })()`)}); })()`);
const until = async (p, cond, ms = 9000) => { const t = Date.now(); while (Date.now() - t < ms) { if (await inn(p, `try{return !!(${cond})}catch(e){return false}`)) return true; await sleep(120); } return false; };
const all = f => Promise.all(on.map(f)), P = k => 'p' + k; let on = [];
const shot = async name => { const r = await send('Page.captureScreenshot', { format: 'png' }); fs.writeFileSync(path.join(OUT, name), Buffer.from(r.result.data, 'base64')); };

const NAMES = ['Ana', 'Ben', 'Cy', 'Dee'], CHAPTER = 'ch17-industrial-west';
async function open(k) {
  const p = P(k);
  await ev(`(()=>{const f=document.createElement('iframe'); f.id=f.name='${p}'; f.src='/index.html?test=0'; f.width=480; f.height=314; f.style.border=0; document.body.append(f)})()`);
  for (let i = 0; i < 160; i++) { if (await ev(`(()=>{try{const w=document.getElementById('${p}').contentWindow; const b=w.document.getElementById('sound-off'); if(b)b.click(); return !!(w.timeRift&&w.timeRift.scene.isActive('Menu'))}catch(e){return false}})()`)) break; await sleep(200); }
}
async function enter(k, code) {
  const p = P(k);
  const got = await inn(p, `
    const { Room } = await import('/src/net/Room.js'), { startChapter } = await import('/src/core/launch.js'); window.E = await import('/src/core/travel/eras.js');
    const g = window.timeRift, meta = g.cache.json.get('chapterIndex').chapters.find(c => c.id === '${CHAPTER}');
    const room = ${code ? `await Room.join('${code}', '${NAMES[k - 1]}')` : `await Room.create(meta, '${NAMES[k - 1]}')`}; window.room = room;
    if (!${!!code}) await room.explore();
    await new Promise(r => setTimeout(r, 200)); room.removeAllListeners();
    startChapter(g.scene.getScene('Menu'), meta, room.players[room.uid].cls, { room });
    window.hush = () => { const S = window.S; for (let i = 0; i < 40 && S.dialog.active; i++) S.dialog.hide ? S.dialog.hide() : S.dialog.advance(); S.dialog.active = false; S.dialog.justClosed = false; if (S.overlay && !S.overlay.stay) S.closeOverlay(); };
    return room.code;`);
  for (let i = 0; i < 200; i++) {
    if (await inn(p, `const g=window.timeRift; if(g.scene.isActive('Cutscene')){const c=g.scene.getScene('Cutscene'); c.scene.start(c.next.key,c.next.data);} window.S=g.scene.scenes.find(s=>s.world&&s.rows&&s.layer&&s.sys.isActive()); return !!(window.S&&window.S.peers)`)) break; await sleep(150);
  }
  on.push(p);
  await until(p, `(hush(), T.layer===S.layer && T.anchors.list.length)`);
  return got;
}
const EXIT = { paris: 'undefined', mill: null, berlin: null };
const walkTo = (p, id) => inn(p, `const L=E.landings(S,'${id}')[0]; hush(); S.enterArea('${id}',null,L.at||undefined); for(let i=0;i<60;i++){hush(); if(T.layer===S.layer&&S.state.area==='${id}')break; await new Promise(r=>setTimeout(r,80));}`);
// Wake the first stone here, stand at it, and jump the way a player does: map, choose, SPACE.
const press = key => `window.dispatchEvent(new KeyboardEvent('keydown',{key:'${key}',code:'${key === ' ' ? 'Space' : key}',keyCode:${{ ' ': 32, ArrowUp: 38, ArrowDown: 40 }[key]},bubbles:true}));`;
const atStone = p => inn(p, `S.wisps.length=0; const v=T.anchors.list[0]; if(!v.a.on)T.anchors.wake(v); T.standAt(v); hush(); await new Promise(r=>setTimeout(r,250)); hush();`);
const openMap = p => inn(p, `hush(); T.anchors.open(T.anchors.list[0],(era,to)=>T.warp(T.anchors.list[0],to,era)); S.overlay.stay=1; await new Promise(r=>setTimeout(r,160)); return !!S.overlay`);
const jump = (p, id) => inn(p, `const to=E.landings(S,'${id}')[0]; hush(); T.warp(T.anchors.list[0],to,'${id}'); return S.leaving`);
const landed = (p, id, ms = 12000) => until(p, `S.state.area==='${id}' && !S.leaving && S.free(S.px,S.py) && Math.abs(S.player.scaleX)>0.9`, ms);
const seen = p => inn(p, `const o={}; for(const u in S.peers.peers){const q=S.peers.peers[u]; o[S.peers.nameOf(u)]={a:q.a,view:!!q.view,ride:!!(q.view&&q.view.ride)};} return o`);
const known = p => inn(p, `return E.eraList(S).filter(e=>e.known).map(e=>e.id).join()`);

try {
  await send('Page.enable'); await send('Runtime.enable');
  await send('Page.navigate', { url: base + '/parent' }); await sleep(500);
  const late = N > 2 ? N : 0;
  for (let k = 1; k <= N; k++) if (k !== late) await open(k);
  const code = await enter(1);
  for (let k = 2; k <= N; k++) if (k !== late) await enter(k, code);
  console.log(`-- ${on.length} in room ${code} ${at()}`);
  await sleep(700);
  ok((await all(p => seen(p))).every(o => Object.keys(o).length === on.length - 1), 'everyone sees everyone');
  ok((await all(p => known(p))).every(s => s === 'paris'), 'only the first era is known at the start');

  await walkTo('p1', 'mill');
  ok(await until('p2', `E.eraList(S).find(e=>e.id==='mill').known`), 'an era one player reaches opens for the others');
  ok(await inn('p2', `return S.state.area==='paris' && !S.leaving`), 'and nobody is pulled along');
  if (late) { await open(late); await enter(late, code); ok(await until(P(late), `E.eraList(S).find(e=>e.id==='mill').known`), 'someone who joins late knows it too'); console.log(`-- ${on.length} in the room ${at()}`); }

  await atStone('p2'); await openMap('p2'); await sleep(300); await shot('map.png');
  ok(await inn('p2', `return E.eraList(S).find(e=>e.id==='mill').friends.join()`) === 'Ana', 'the map says who is where');
  await inn('p1', `S.state.flags.been_berlin=1;`);         // reached by a friend while the map is open
  ok(await until('p2', `S.overlay && JSON.stringify(S.overlay.list.flatMap(o=>o.list||[]).map(o=>o.text)).includes('Berlin')`, 5000), 'an open map shows an era a friend has just reached');
  await inn('p2', press(' '));
  ok(await inn('p2', `return S.leaving && !S.overlay`), 'the jump starts from the keyboard');
  ok(await landed('p2', 'mill'), 'and lands'); await sleep(900);
  ok((await seen('p1')).Ben?.view === true, 'the friend already there sees them arrive', await seen('p1'));
  ok(await inn('p1', `return S.state.area==='mill' && !S.leaving`), 'and is not disturbed');
  if (N > 2) { const s = await seen('p3'); ok(s.Ben.a === 'mill' && !s.Ben.view && !s.Ana.view, 'players in another era no longer see them', s); }

  // on a ride
  await atStone('p2'); await inn('p2', `T.learn('horse'); T.learn('bicycle'); T.toggle(); await new Promise(r=>setTimeout(r,300)); if(!T.riding)T.toggle();`);
  if (await until('p2', 'T.riding', 3000)) {
    await walkTo('p1', 'berlin'); await jump('p2', 'berlin'); ok(await landed('p2', 'berlin'), 'a rider lands'); await sleep(1200);
    ok(await inn('p2', 'return T.riding'), 'still riding'); const s = await seen('p1'); ok(s.Ben.view && s.Ben.ride, 'and the friend sees the ride', s);
  } else ok(false, 'could not get on a ride');

  // everyone at once, to different eras, then all to one
  await all(async p => { await atStone(p); });
  const goals = ['paris', 'mill', 'berlin', 'paris'];
  await all((p, i) => inn(p, `window.want='${goals[+p[1] - 1]}'; if(S.state.area===want)want=['paris','mill','berlin'].find(x=>x!==want);`));
  await Promise.all(on.map(async p => jump(p, await inn(p, 'return want'))));
  ok((await Promise.all(on.map(async p => landed(p, await inn(p, 'return want'), 20000)))).every(Boolean), 'everyone jumps at the same moment to different eras');
  await all(p => atStone(p)); const away = []; for (const p of on) if (await inn(p, `return S.state.area!=='mill'`)) away.push(p);
  await Promise.all(away.map(p => jump(p, 'mill')));
  ok((await Promise.all(away.map(p => landed(p, 'mill', 20000)))).every(Boolean), 'then all meet in one'); await sleep(1300); await all(p => inn(p, 'hush()'));
  const meet = await all(p => seen(p)); ok(meet.every(o => Object.values(o).filter(v => v.view).length === on.length - 1), 'and all see each other there', meet);
  const spots = await all(p => inn(p, 'return [S.px,S.py]')), near = away.map(p => spots[on.indexOf(p)]);
  ok(near.every((a, i) => near.every((b, j) => i === j || Math.hypot(a[0] - b[0], a[1] - b[1]) > 9)), 'nobody lands on top of anybody', spots);
  await shot('together.png'); console.log(`-- ${at()}`);

  // a friend's quest step and shards arrive in the middle of a jump
  await atStone('p2'); const had = await inn('p2', 'return S.state.shards'); await jump('p2', 'paris'); await sleep(500);
  await inn('p1', `S.apply({set:['test_step'],shards:1,src:'test:1'})`);
  ok(await landed('p2', 'paris'), 'a jump survives news from a friend'); ok(await until('p2', `S.state.flags.test_step && S.state.shards===${had + 1}`, 4000), 'and the news is kept');

  // the host starts everyone over while others are mid-jump
  await atStone('p2'); await jump('p2', 'mill'); if (N > 2) { await atStone('p3'); await jump('p3', 'paris'); } await sleep(N > 2 ? 350 : 700);
  await inn('p1', `S.state.flags={}; S.state.taken={}; S.state.shards=0; S.enterArea('paris'); room.progress.base={flags:{},taken:{},notes:[],got:{},charge:0}; S.peers.progress.sendAll(true);`);
  await sleep(4500);
  ok((await all(p => inn(p, `return !S.leaving && S.sys.isActive() && Math.abs(S.player.scaleX)>0.9`))).every(Boolean), 'nobody is stuck after the host starts over mid-jump', await all(p => inn(p, `return [S.leaving,S.state.area,S.player.scaleX]`)));
  ok(!(await known('p2')).includes('berlin'), 'and the eras are closed again', await known('p2'));
  ok(await inn('p2', `hush(); await new Promise(r=>setTimeout(r,300)); const x=S.px,y=S.py; for(const k of ['RIGHT','LEFT','DOWN','UP']){S.keys[k].isDown=true; await new Promise(r=>setTimeout(r,350)); S.keys[k].isDown=false; if(Math.hypot(S.px-x,S.py-y)>4)return true;} return false`), 'the hero can still walk', await inn('p2', `return {px:S.px,py:S.py,area:S.state.area,leaving:S.leaving,dlg:S.dialog.active,just:S.dialog.justClosed,ov:!!S.overlay,quiz:!!S.quiz,free:S.free(S.px,S.py),paused:S.scene.isPaused(),same:T.layer===S.layer,text:S.dialog.text&&S.dialog.text.text,fps:Math.round(S.game.loop.actualFps)}`)); console.log(`-- ${at()}`);

  ok(await inn('p2', `return S.state.area==='paris'`), 'and everyone is back at the beginning');
  await inn('p1', `S.state.flags.been_mill=1; S.state.flags.been_berlin=1;`); await until('p2', `S.state.flags.been_berlin`);
  await all(p => atStone(p));
  if (END === 'leave') {
    const rest = on.filter(p => p !== 'p1');
    const to = {}; for (const p of rest) { to[p] = await inn(p, `return S.state.area==='mill'?'berlin':'mill'`); await jump(p, to[p]); }
    await ev(`cut('p1')`); on = rest;
    ok((await Promise.all(on.map(p => landed(p, to[p], 20000)))).every(Boolean), 'jumps finish when the host leaves'); await sleep(6500);
    const hosts = await all(p => inn(p, 'return room.isHost')); ok(hosts.filter(Boolean).length === 1, 'one player is the new host', hosts);
    const s = await seen(on[0]); ok(Object.keys(s).length === on.length - 1, 'the others are still together', s);
    await atStone(on[0]); await jump(on[0], 'paris'); ok(await landed(on[0], 'paris'), 'and can jump again');
    if (on[1]) ok(await until(on[1], `S.peers.peers[${JSON.stringify(on[0])}].a==='paris'`), 'which the others see');
  } else {
    // each of the others is at another moment of the jump when the fight starts
    const waits = { p2: +(process.env.WHEN || 200), p3: 900, p4: 1700 }, rest = on.filter(p => p !== 'p1'), t0 = 1800;
    const jumps = rest.map(async p => { await sleep(t0 - waits[p]); await jump(p, await inn(p, `return S.state.area==='mill'?'berlin':'mill'`)); });
    await sleep(t0); await inn('p1', `S.state.shards=99; S.enterGate();`); await Promise.all(jumps);
    const inFight = await all(async p => { for (let i = 0; i < 80; i++) { if (await inn(p, `return window.timeRift.scene.isActive('BossFight')||window.timeRift.scene.isActive('Battle')||window.timeRift.scene.isActive('Arena')`)) return true; await sleep(150); } return false; });
    ok(inFight.every(Boolean), 'everyone reaches the boss fight, even mid-jump', inFight); await sleep(1500); await shot('boss.png');
  }
  const no = await ev('denied'); ok(!no.length, 'the server refused nothing', no.slice(0, 4));
  ok(!errors.length, 'no errors', [...new Set(errors)].slice(0, 5));
} catch (err) { console.log('FAIL the test itself stopped:', String(err.stack).slice(0, 500), [...new Set(errors)].slice(0, 4)); failed++; await shot('stopped.png').catch(() => {}); }
console.log(`${failed ? failed + ' failed' : 'all passed'} (${N} players, ${END}, ${at()}, ${await ev('writes').catch(() => '?')} writes)`);
await quit(failed ? 1 : 0);

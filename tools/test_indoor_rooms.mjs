// The indoor quests with real players: 2 or 4 whole copies of the game joined through
// the game's own room code by a pretend Firebase (the harness of test_rooms.mjs).
//   node tools/test_indoor_rooms.mjs <chapter 1-30> <pair|four|outside|midjoin|hostleave|reset|boss>
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import os from 'node:os';
import { spawn, execSync } from 'node:child_process'; import { fileURLToPath } from 'node:url';
const CH = +process.argv[2] || 17, SCEN = process.argv[3] || 'pair';
const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..'), N = SCEN === 'four' ? 4 : 2, OUT = path.resolve(process.env.OUT || os.tmpdir());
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
const quit = async code => { try { ws.send(JSON.stringify({ id: ++id, method: 'Browser.close' })); } catch (e) { /* gone */ } await sleep(500); try { execSync(`taskkill /PID ${chrome.pid} /T /F`, { stdio: 'ignore' }); } catch (e) { /* closed itself */ } await sleep(300); try { fs.rmSync(dir, { recursive: true, force: true, maxRetries: 5, retryDelay: 300 }); } catch (e) { /* still locked */ } process.exit(code); };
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

const NAMES = ['Ana', 'Ben', 'Cy', 'Dee'], CHAPTER = fs.readdirSync(path.join(ROOT, 'data/chapters')).find(f => f.startsWith(`ch${CH}-`)).replace('.json', '');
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

// ---------- the indoor quest ----------
const I = `const I = window.timeRift.scene.getScene('Interior'), Q = I.quest; const sl = ms => new Promise(r => setTimeout(r, ms));`;
const inside = (p, code) => inn(p, I + code);
const flag = p => inn(p, `return S.world.indoorStep ? S.world.indoorStep.def.flag : 'house_searched'`);
const ready = p => inn(p, `hush(); await (await import('/tools/try.js')).default(S, ms => new Promise(r => setTimeout(r, ms)), ${CH}); hush(); return S.state.area`);
async function goIn(p) {
  await ready(p); await sleep(300);
  await inn(p, `hush(); await new Promise(r=>setTimeout(r,400)); S.keys.UP.isDown = true; for (let i = 0; i < 50 && !window.timeRift.scene.isActive('Interior'); i++) await new Promise(r=>setTimeout(r,100)); S.keys.UP.isDown = false;`);
  return until(p, `window.timeRift.scene.isActive('Interior') && window.timeRift.scene.getScene('Interior').quest`, 9000);
}
const clear = p => inside(p, `for (let i = 0; i < 40 && I.dialog.active; i++) { I.dialog.advance(); await sl(220); } await sl(300);`);
// Stand by thing i and start on it (not answering).
const start = (p, i) => inside(p, `
  const th = Q.things[${i}], rows = I.rows, from = [rows.at(-1).indexOf('D'), rows.length - 2], seen = new Set([from + '']), todo = [from];
  const open = (x, y) => rows[y]?.[x] !== undefined && !I.tiles.blocked(rows[y][x]) && !I.solid.has(x + ',' + y);
  let found = false;
  while (todo.length && !found) { const [x, y] = todo.shift(); I.px = x * 16 + 8; I.py = y * 16 + 14; if (Q.near(I.px, I.py) === th) found = true;
    for (const [a, b] of [[1,0],[-1,0],[0,1],[0,-1]]) if (open(x+a, y+b) && !seen.has([x+a,y+b]+'')) { seen.add([x+a,y+b]+''); todo.push([x+a,y+b]); } }
  if (!found) return 'no spot';
  await sl(100); I.talk(); await sl(250); for (let k = 0; k < 40 && I.dialog.active; k++) { I.dialog.advance(); await sl(220); } await sl(450); return !!Q.choice;`);
const answer = (p, i) => inside(p, `await sl(100); Q.pick(Q.things[${i}].d.answer); await sl(250);`);
async function doThing(p, i) { const r = await start(p, i); if (r === 'no spot') return false; if (r) await answer(p, i); await clear(p); return true; }
const state = p => inside(p, `return { active: Q.active, left: Q.left, choice: !!Q.choice, dialog: I.dialog.active, text: I.dialog.active ? I.dialog.full : '', marks: Q.things.filter(t => t.mark.visible).length, faded: Q.things.filter(t => t.img && t.img.alpha < 1).length, hint: I.hint.text }`);
const doneOn = (p, f, ms = 5000) => until(p, `S.state.flags.${f}`, ms);
const leave = async p => { await clear(p); await inside(p, `I.leave(); await sl(700);`); };
const reportOpen = p => inn(p, `const def = S.world.indoorStep ? S.world.indoorStep.def : { final: 'unify_won' }; const people = Object.values(S.world.areas).flatMap(a => [...Object.values(a.npcs || {}), ...Object.values(a).flatMap(v => (v && v.people) || [])]); if (!S.world.indoorStep && S.state.flags.house_searched) S.state.flags.unify_played = 1; return people.some(x => (x.talk || []).some(t => t.do && (t.do.set || []).includes(def.final) && S.ok(t.if)))`);

try {
  await send('Page.enable'); await send('Runtime.enable');
  await send('Page.navigate', { url: base + '/parent' }); await sleep(500);
  for (let k = 1; k <= N; k++) await open(k);
  const code = await enter(1);
  // The host has played up to the quest before the friends arrive.
  await ready('p1'); await sleep(500);
  for (let k = 2; k <= N; k++) await enter(k, code);
  const f = await flag('p1'), step = await inn('p1', `return S.goalText`);
  for (let k = 2; k <= N; k++) { await until(P(k), `S.state.flags && S.world.quests.some(q => q.steps.some(s => s.text === ${JSON.stringify(step)} && !S.ok(s.done)))`, 6000); const a = await inn('p1', 'return S.state.area'); await inn(P(k), `if (S.state.area !== '${a}') { const L = E.landings(S, '${a}')[0]; hush(); S.enterArea('${a}', null, L && L.at); } await new Promise(r => setTimeout(r, 500)); hush(); S.refresh();`); }
  ok(await until('p2', `S.goalText === ${JSON.stringify(step)}`, 6000), 'a friend who joins gets the same quest step', [step, await inn('p2', 'return S.goalText')]);
  ok((await all(p => reportOpen(p))).every(v => !v), 'the report is locked for everyone before the quest');
  for (const p of on) ok(await goIn(p), p + ' walks into the house');
  const count = await inside('p1', `return Q.things.length`), ask = await inside('p1', `return !!Q.def.ask`), judged = await inside('p1', `return Q.things.some(t => t.d.answer != null)`);
  const order = [...Array(count).keys()];

  if (SCEN === 'pair' || SCEN === 'four') {
    // one does the first thing; the others see it
    await doThing('p1', 0); await sleep(900);
    let s = await state('p2');
    ok(s.left === count - 1 && s.marks === count - 1, 'a friend sees the first thing is done', s);
    if (judged && await inside('p1', `return Q.things[0].d.answer === 0`)) ok(s.faded === 1, 'and sees it was taken away', s);
    // two on the same thing at once
    if (count > 2 && judged) {
      const a = await start('p1', 1), b = await start('p2', 1);
      ok(a === true && b === true, 'two can look at the same thing', [a, b]);
      await answer('p2', 1); await clear('p2'); await sleep(900);
      ok(!(await state('p1')).choice, 'the other player’s choice closes when a friend settles it', await state('p1'));
      await clear('p1');
    } else if (count > 1) await doThing(on[1], 1);
    // the rest are shared out
    for (const i of order.slice(2)) { await doThing(on[i % on.length], i); await sleep(600); }
    if (ask) {
      await sleep(900);
      const q = await all(p => state(p));
      ok(q.every(x => x.choice), 'everyone inside is asked the question', q);
      await inside('p2', `await sl(400); Q.pick((Q.def.ask.answer + 1) % Q.def.ask.options.length); await sl(300);`);
      ok((await state('p1')).choice && !(await inn('p1', `return !!S.state.flags.${f}`)), 'a friend’s wrong answer changes nothing for you');
      await clear('p2'); await sleep(900);
      await inside('p1', `await sl(100); Q.pick(Q.def.ask.answer); await sl(300);`);
      await sleep(1200);
      s = await state('p2');
      ok(!s.choice, 'the question closes for the others once one answers right', s);
      ok(s.dialog, 'and they hear the ending too', s);
    }
    ok((await Promise.all(on.map(p => doneOn(p, f)))).every(Boolean), 'the step is done for everyone');
    for (const p of on) await clear(p);
    await sleep(600);
    ok((await all(p => inside(p, `return !I.dialog.active && !Q.choice && !Q.active`))).every(Boolean), 'nothing is left open');
    const notes = await all(p => inn(p, `return S.state.notes.length - new Set(S.state.notes).size`));
    ok(notes.every(n => n === 0), 'the journal note is not doubled', notes);
    for (const p of on) await leave(p);
    await sleep(500);
    ok((await all(p => reportOpen(p))).every(Boolean), 'the report is open for everyone');
    const goals = await all(p => inn(p, `hush(); return S.goalText`));
    ok(goals.every(g => g === goals[0] && g !== step), 'everyone has moved on to the same next step', goals);
    ok((await all(p => inn(p, `return !S.scene.isPaused() && !window.timeRift.scene.isActive('Interior')`))).every(Boolean), 'everyone is back outside');
  }

  if (SCEN === 'outside') {
    // p2 never goes in: they are told, and can report
    await leave('p2');
    for (const i of order) await doThing('p1', i);
    if (ask) { await until('p1', `window.timeRift.scene.getScene('Interior').quest.choice`); await inside('p1', `await sl(400); Q.pick(Q.def.ask.answer); await sl(300);`); }
    ok(await doneOn('p2', f), 'a friend who stayed outside gets the step');
    ok(await reportOpen('p2'), 'and can report');
    // p2 comes in after it is all done
    await inn('p2', `hush(); S.keys.UP.isDown = true; for (let i = 0; i < 50 && !window.timeRift.scene.isActive('Interior'); i++) await new Promise(r=>setTimeout(r,100)); S.keys.UP.isDown = false; await new Promise(r=>setTimeout(r,700));`);
    const late = await state('p2').catch(e => String(e.message));
    ok(late.active === false && late.marks === 0 && !late.choice && !late.dialog, 'coming in late, the house is quiet', late);
  }

  if (SCEN === 'midjoin') {
    // half done, then the friend drops out of the house and comes back
    await doThing('p1', 0); await sleep(700); await leave('p2'); await sleep(300);
    await doThing('p1', 1); await sleep(700);
    ok(await goIn('p2'), 'the friend comes back in');
    const s = await state('p2'); ok(s.left === count - 2, 'and sees what was done while away', s);
  }

  if (SCEN === 'hostleave') {
    await doThing('p2', 0); await sleep(900);
    await ev(`cut('p1')`); on = ['p2']; await sleep(7000);
    ok(await inn('p2', 'return room.isHost'), 'the friend becomes host while indoors');
    ok((await state('p2')).left === count - 1, 'and keeps what was done', await state('p2'));
    for (const i of order.slice(1)) await doThing('p2', i);
    if (ask) { await sleep(600); await inside('p2', `await sl(400); Q.pick(Q.def.ask.answer); await sl(300);`); }
    ok(await doneOn('p2', f), 'and can finish alone'); await leave('p2'); ok(await reportOpen('p2'), 'and report');
  }

  if (SCEN === 'reset') {
    await doThing('p1', 0); await sleep(600); if (judged) await start('p2', 1);
    await inn('p1', `S.state.flags={}; S.state.taken={}; S.state.shards=0; room.progress.base={flags:{},taken:{},notes:[],got:{},charge:0}; S.peers.progress.sendAll(true);`);
    await sleep(3000);
    const s = await state('p2'); ok(!s.active && !s.choice && s.marks === 0, 'start over while a friend is indoors closes the quest', s);
    await leave('p2'); ok(await inn('p2', `return !S.scene.isPaused() && S.state.area===S.world.start && S.free(S.px,S.py)`), 'and they come out at the beginning', await inn('p2', 'return [S.state.area,S.px,S.py]'));
  }

  if (SCEN === 'boss') {
    await start('p2', 0);
    await inn('p1', `await (async()=>{ S.state.shards=99; })(); hush(); S.scene.isPaused() && (window.timeRift.scene.stop('Interior'), S.scene.resume()); S.enterGate();`);
    const inFight = await all(async p => { for (let i = 0; i < 80; i++) { if (await inn(p, `return window.timeRift.scene.isActive('Battle')||window.timeRift.scene.isActive('Arena')`)) return true; await sleep(150); } return false; });
    ok(inFight.every(Boolean), 'the boss call pulls a friend out of the house', inFight);
    ok(await inn('p2', `return !window.timeRift.scene.isActive('Interior')`), 'and the house is closed');
  }
  const bad = [...new Set(errors)];
  ok(!bad.length, 'no errors', bad);
} catch (e) { console.log('FAIL crashed: ' + e.message.slice(0, 500)); failed++; console.log([...new Set(errors)].slice(0, 4)); }
console.log(`chapter ${CH} ${SCEN}: ${failed ? failed + ' failed' : 'all passed'} in ${at()}`);
await quit(failed ? 1 : 0);

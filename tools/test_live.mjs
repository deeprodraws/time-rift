// Real multiplayer on the real site: two separate browsers meet in a room through Firebase itself.
//   BASE=https://playtimerift.web.app node tools/test_live.mjs
// Checks a shared chapter (seeing each other, shared quests, your own load, someone leaving), then a Deep Archive match.
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path'; import { spawn } from 'node:child_process'; import { fileURLToPath } from 'node:url';
const BASE = (process.env.BASE || 'https://playtimerift.web.app').replace(/\/$/, ''), [ROLE, DIR] = process.argv.slice(2);
if (!ROLE) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'tr-live-')); let left = 2, bad = 0;
  for (const r of ['host', 'guest']) spawn(process.execPath, [fileURLToPath(import.meta.url), r, dir], { stdio: 'inherit', env: process.env }).on('exit', c => { if (c) bad = 1; if (!--left) { fs.rmSync(dir, { recursive: true, force: true }); console.log(bad ? 'SOMETHING FAILED' : 'all passed'); process.exit(bad); } });
} else {
  const { open, ev, sleep, shot, done, errs } = await import('./shots/play.mjs'); let fails = 0;
  const ok = (n, p, more = '') => { if (!p) fails++; console.log(p ? 'ok  ' : 'FAIL', ROLE + ':', n, more); };
  const put = (k, v = 1) => fs.writeFileSync(path.join(DIR, k), JSON.stringify(v)), get = async (k, s = 90) => { for (let i = 0; i < s * 5; i++) { try { return JSON.parse(fs.readFileSync(path.join(DIR, k), 'utf8')); } catch { await sleep(200); } } throw new Error('never got ' + k); };
  const till = async (js, s = 20) => { for (let i = 0; i < s * 5; i++) { if (await ev(`return !!(${js})`)) return true; await sleep(200); } return false; };
  const quit = async () => { ok('no script errors', !errs.length, errs.slice(0, 2).join(' | ').slice(0, 300)); process.exitCode = fails ? 1 : 0; const x = process.exit; process.exit = () => x(fails ? 1 : 0); await done(); };
  setTimeout(() => { ok('finished in time', false); quit(); }, 170000);
  process.on('unhandledRejection', e => { ok('ran to the end', false, String(e).slice(0, 300)); quit(); });
  const H = ROLE === 'host', me = H ? 'Hosty' : 'Guesty', other = H ? 'Guesty' : 'Hosty';
  await open(BASE + '/?menu&test=0'); await sleep(500); await till(`(()=>{const b=document.getElementById('sound-off');if(b)b.click();return document.getElementById('sound-gate')?.classList.contains('hidden')})()`);
  await till(`window.timeRift&&timeRift.scene.isActive('Menu')`, 60);
  // ---- a chapter together
  const code = H ? null : await get('code');
  const got = await ev(`const {Room}=await import('/src/net/Room.js'),{startChapter}=await import('/src/core/launch.js');const g=timeRift,meta=g.cache.json.get('chapterIndex').chapters.find(c=>c.id.startsWith('ch18-'));
    const room=${H ? `await Room.create(meta,'${me}')` : `await Room.join('${code}','${me}')`};window.room=room;${H ? 'await room.explore();' : ''}await new Promise(r=>setTimeout(r,300));room.removeAllListeners();startChapter(g.scene.getScene('Menu'),meta,room.players[room.uid].cls,{room});return room.code`);
  ok(H ? 'made room ' + got : 'joined room ' + got, !!got);
  ok('in the world', await till(`(()=>{const g=timeRift;if(g.scene.isActive('Cutscene')){const c=g.scene.getScene('Cutscene');if(c.next)c.scene.start(c.next.key,c.next.data)}window.S=g.scene.scenes.find(s=>s.world&&s.rows&&s.layer&&s.sys.isActive());return S&&S.peers})()`, 40)); if (H) put('code', got);
  await ev(`window.hush=setInterval(()=>{if(S.dialog&&S.dialog.active)S.dialog.hide?S.dialog.hide():S.dialog.advance()},300)`);
  const peer = `Object.keys(S.peers.peers).find(u=>S.peers.nameOf(u)==='${other}')`;
  ok('sees ' + other, await till(peer, 60)); put(ROLE + '_in'); await get(H ? 'guest_in' : 'host_in');
  if (H) {
    await ev(`S.state.flags.live_shared=1;S.state.flags.c18_carrying=1;S.state.flags.c18_carryItem='book';S.refresh()`); await sleep(500);
    const x = await ev(`S.px+=24;return S.px`); put('moved', x); await sleep(2000); await shot('live_host');
  } else {
    const x = await get('moved'); ok('gets the shared quest step', await till('S.state.flags.live_shared', 15)); await sleep(1500);
    ok('does not get the other player\'s load', !(await ev('return S.state.flags.c18_carrying')));
    ok('sees them where they walked', await ev(`const q=S.peers.peers[${peer}];return !!q&&!!q.view`), 'host at ' + x); await shot('live_guest'); put('seen');
  }
  if (H) { await get('seen'); await get('left'); ok('sees them leave', await till(`!(${peer})`, 20)); }
  await ev(`clearInterval(hush);await room.leave()`); if (!H) put('left');
  // ---- the Deep Archive
  await open(BASE + '/?menu&test=0').catch(() => {}); await sleep(1500);
  await till(`(()=>{const b=document.getElementById('sound-off');if(b)b.click();return document.getElementById('sound-gate')?.classList.contains('hidden')})()`); await till(`window.timeRift&&timeRift.scene.isActive('Menu')`, 60);
  await ev(`const g=timeRift;g.scene.start('Archive');g.scene.stop('Menu')`); ok('Deep Archive opens', await till(`(window.A=timeRift.scene.getScene('Archive'))&&A.sys.isActive()&&A.showHost`, 40)); await sleep(2500);
  if (H) { await ev(`A.showHost();A.field.value='${me}';A.netHost()`); ok('made an arena room', await till('A.net&&A.net.room&&A.net.room.code', 20)); put('acode', await ev('return A.net.room.code')); ok('friend arrives', await till('Object.keys(A.net.room.players).length===2', 60)); await sleep(800); await ev('A.netStart()'); }
  else { const c = await get('acode'); await ev(`const {Room}=await import('/src/net/Room.js');A.showJoin();A.field.value='${me}';A.netConnect(()=>Room.join('${c}','${me}','arena',A.myHero()),'Joining')`); ok('joined the arena room', await till('A.net&&A.net.room&&Object.keys(A.net.room.players).length===2', 25)); }
  ok('the match starts', await till(`A.net&&A.net.room.meta.status==='fighting'&&A.match`, 30)); await sleep(5000); await shot('live_arena_' + ROLE);
  put('fin_' + ROLE); await get(H ? 'fin_guest' : 'fin_host'); if (H) await sleep(1000); await ev('A.netLeave()'); await quit();
}

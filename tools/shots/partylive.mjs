// node partylive.mjs host|guest file : the real game, a real room, one browser each. They meet through `file`.
import fs from 'node:fs';
import { open, ev, shot, sleep, done, errs, chapter, hush } from './play.mjs';
setTimeout(async () => { if (globalThis.finished) return; console.log(role, 'took too long'); await done(); }, 108000);
const [role, file] = process.argv.slice(2), ID = 'ch21-russia-and-japan';
process.on('unhandledRejection', async e => { console.log(role, 'failed:', String(e).slice(0, 300)); await done(); });
process.on('uncaughtException', async e => { console.log(role, 'failed:', String(e).slice(0, 300)); await done(); });
const until = async (js, n = 260) => { for (let i = 0; i < n; i++) { if (await ev(`try{return !!(${js})}catch(e){return false}`)) return true; await sleep(150); } console.log(role, 'never:', js); return false; };
const say = (k, v) => fs.writeFileSync(file + '.' + k, String(v)), hear = async k => { for (let i = 0; i < 500; i++) { if (fs.existsSync(file + '.' + k)) return fs.readFileSync(file + '.' + k, 'utf8'); await sleep(150); } throw new Error('no ' + k); };
await open('http://127.0.0.1:8172/');
await until(`document.getElementById('sound-off')`);
for (let i = 0; i < 100 && !(await ev(`const b=document.getElementById('sound-off');b.click();return document.getElementById('sound-gate').classList.contains('hidden')`)); i++) await sleep(150);
await until(`window.timeRift&&timeRift.scene.isActive('Menu')`);
await ev(`window.Room=(await import('/src/net/Room.js')).Room;window.meta=timeRift.cache.json.get('chapterIndex').chapters.find(c=>c.id==='${ID}')`);
if (role === 'host') { say('code', await ev(`window.room=await Room.create(meta,'TestA');return room.code`)); await until(`Object.keys(room.players).length===2`); await sleep(500); await ev(`room.explore()`); }
else { const code = await hear('code'); await ev(`window.room=await Room.join('${code}','TestB')`); await until(`room.meta&&room.meta.status==='world'`); }
await ev(`const L=await (await import('/src/data/chapters.js')).loadChapter(meta);if(L.world.module)L.code=await import('/src/'+L.world.module);if(L.code.preload)await 0;
 timeRift.scene.getScene('Menu').scene.start('World',{mode:'firebase',chapter:L,room,players:room.buildRoster(),localPlayerId:room.uid,fresh:true})`);
await until(`(window.s=timeRift.scene.getScenes(true).find(q=>q.state&&q.layer&&q.dialog))`); await sleep(1500); await hush(); await sleep(400); await hush();
say(role + 'in', 1); await hear(role === 'host' ? 'guestin' : 'hostin');
if (role === 'host') {
  const r = await ev(`if(s.overlay)s.closeOverlay();s.code.act(s,'game:who');return !!s.overlay`); console.log('quest opened the game:', r);
  await until(`window.__learn&&__learn.party&&__learn.party.net`); await until(`__learn.party.net.joined().length===2`, 400); await sleep(500);
  await shot('live_host_lobby'); await ev(`__learn.party.go()`);
} else {
  await until(`s.children.list.some(o=>o.list&&o.list.some(t=>/wants to play/.test(t.text||'')))`, 500); await sleep(300); await shot('live_guest_invite');
  await ev(`s.input.keyboard.emit('keydown',{code:'KeyY'})`); await until(`window.__learn&&__learn.party`);
}
await until(`__learn.party.phase==='play'&&__learn.party.t>0`, 400);
await ev(`window.PP=__learn.party`);
for (let i = 0; i < 3; i++) { await ev(`const K=PP.keys;K.ArrowRight=${i % 2 ? 'false' : 'true'};K.ArrowLeft=${i % 2 ? 'true' : 'false'};K.ArrowDown=${role === 'host'};K.ArrowUp=${role !== 'host'}`); await sleep(700); await ev(`for(const k in PP.keys)PP.keys[k]=false`); await sleep(2600);
  console.log(role, 't', await ev(`return JSON.stringify([+PP.t.toFixed(1),PP.said.slice(0,40),PP.players.map(p=>[p.name,Math.round(p.x),Math.round(p.y),p.score])])`)); }
await shot('live_' + role + '_play');
if (role === 'host') { await ev(`PP.end(true)`); await until(`PP.phase==='results'`); await sleep(600); await shot('live_host_end'); await ev(`PP.leave(true)`); await sleep(900); console.log('quest flag:', await ev(`return JSON.stringify([!!s.state.flags.who_played,!!s.overlay])`)); say('end', 1); await sleep(2500); }
else { await hear('end'); await sleep(800); console.log('guest after host left game: starter gone handled', await ev(`return JSON.stringify([PP.phase,PP.players.filter(p=>p.gone).map(p=>p.name)])`)); await ev(`PP.leave(false)`); }
await ev(`room.leave()`); await sleep(500);
globalThis.finished = true; await done();

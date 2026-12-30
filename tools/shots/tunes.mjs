// node tunes.mjs [game keys] : does each minigame play its own track, does it jump back at the loop end, and does it stop when you leave?
import { open, ev, key, cmd, sleep, done } from './play.mjs';
setTimeout(async () => { console.log('took too long'); await done(); }, 75000); process.on('uncaughtException', async e => { console.log('failed:', String(e).slice(0, 500)); await done(); });
const ALL = [[23, 'march'], [26, 'airlift'], [28, 'lead'], [21, 'who'], [25, 'lanes'], [24, 'britain'], [26, 'thaw'], [27, 'regimes'], [22, 'peace'], [24, 'zones'], [23, 'demands']], names = process.argv.slice(2), ONLY = names.length ? ALL.filter(([, k]) => names.includes(k)) : ALL;
let first = true; for (const [ch, k] of ONLY) {
  const url = `http://127.0.0.1:8172/tools/party.html?ch=${ch}&k=${k}`; if (first) await open(url); else await cmd('Page.navigate', { url }); first = false; await sleep(700);
  for (let i = 0; i < 80 && !(await ev(`return !!(window.__learn&&window.__learn.party)`)); i++) await sleep(150); await key('ArrowLeft');
  console.log(k, await ev(`const {music}=await import('/src/core/music.js');const {LoopTape}=await import('/src/core/looptape.js');for(let i=0;i<60&&!(music.state().seconds>0.3);i++)await new Promise(r=>setTimeout(r,100));const a=music.state();return a.wanted+' '+a.file+' playing '+a.playing+' at '+a.seconds.toFixed(1)`));
  if (k === 'march') console.log('  jump:', await ev(`const {LOOP_POINTS}=await import('/src/core/looppoints.js');const {LoopTape}=await import('/src/core/looptape.js');const f='assets/music/minigames/mg-march.mp3',c=new AudioContext(),t=new LoopTape(f,LOOP_POINTS[f],()=>c);t.volume=0;await t.play();t.currentTime=LOOP_POINTS[f][1]-0.5;await new Promise(r=>setTimeout(r,1200));const at=t.currentTime;t.pause();return 'half a second before '+LOOP_POINTS[f][1]+', then 1.2 s later at '+at.toFixed(1)`));
  await ev(`__learn.party.leave(false)`); await sleep(700); console.log('  after leaving:', await ev(`const {music}=await import('/src/core/music.js');const a=music.state();return a.wanted+' playing '+a.playing`));
} await done();

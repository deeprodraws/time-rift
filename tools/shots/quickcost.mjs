// node quickcost.mjs CH KEY ... : how long one frame's own code takes in each quick moment, at 4x slowdown like a Chromebook
import { open, cmd, ev, sleep, done, errs } from './play.mjs';
setTimeout(async () => { console.log('took too long'); await done(); process.exit(1); }, 80000);
const a = process.argv.slice(2);
for (let i = 0; i < a.length; i += 2) {
  if (!i) await open('http://127.0.0.1:8172/tools/quick.html?ch=' + a[0] + '&k=' + a[1]); else await cmd('Page.navigate', { url: `http://127.0.0.1:8172/tools/quick.html?ch=${a[i]}&k=${a[i + 1]}` });
  await sleep(1200); for (let j = 0; j < 100 && !(await ev(`return !!(window.__quick&&__quick.kind&&__quick.phase==='open')`).catch(() => false)); j++) await sleep(150);
  await sleep(1500); console.log(a[i + 1], 'frames a second, drawn without a graphics card:', await ev(`let n=0;const f=()=>n++;__quick.S.game.events.on('postrender',f);const t=performance.now();await new Promise(r=>setTimeout(r,3000));__quick.S.game.events.off('postrender',f);return Math.round(n/(performance.now()-t)*1000)`));
  await cmd('Emulation.setCPUThrottlingRate', { rate: 4 });
  console.log(a[i], a[i + 1], JSON.stringify(await ev(`const Q=__quick,t=performance.now();let n=0;for(;n<200;n++)Q.kind.tick&&Q.kind.tick(Q,0.0001);const ms=(performance.now()-t)/n;let objs=0;const w=c=>{objs++;(c.list||[]).forEach(w)};w(Q.view);w(Q.hud);return{msPerFrame:+ms.toFixed(2),objects:objs}`)));
  await cmd('Emulation.setCPUThrottlingRate', { rate: 1 });
}
await done(); process.exit(0);

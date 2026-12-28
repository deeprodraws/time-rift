// node fleetload.mjs [slowdown 4] : which pictures of Treasure Fleet take longest to paint on a slow computer, in groups.
import { open, ev, sleep, done, cmd } from './play.mjs';
setTimeout(async () => { console.log('took too long'); await done(); }, 40000);
await open(`http://127.0.0.1:8172/tools/party.html?ch=1&k=firedrill`);
for (let i = 0; i < 160 && !(await ev('return !!(window.timeRift&&timeRift.scene.getScenes(true)[0]&&window.__learn)')); i++) await sleep(150);
await sleep(1500); await cmd('Emulation.setCPUThrottlingRate', { rate: +(process.argv[2] || 4) });
console.log(await ev(`const S=timeRift.scene.getScenes(true)[0],T=S.textures,g={};const A=await import('/src/minigames/party/fleet-art.js');let last=null,t=performance.now(),t0=t;const mark=n=>{const z=performance.now();if(last)g[last]=(g[last]||0)+z-t;last=n&&n.replace(/[0-9]*(_[0-9u w]+)?$/,'').replace(/_[a-e]_/,'_isle_');t=z};const add=T.createCanvas;T.createCanvas=function(n,...a){mark(n);return add.call(this,n,...a)};A.paintAll(S);mark(null);T.createCanvas=add;return 'all '+Math.round(performance.now()-t0)+' | '+Object.entries(g).sort((a,b)=>b[1]-a[1]).slice(0,16).map(([k,v])=>k+' '+Math.round(v)).join(', ')`)); await done();

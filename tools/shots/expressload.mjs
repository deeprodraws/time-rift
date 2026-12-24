// The longest freeze while Siberian Express paints itself, each piece alone, on a computer 4 times slower. node expressload.mjs [slowdown]
import { open, ev, sleep, done, cmd } from './play.mjs';
setTimeout(async () => { console.log('took too long'); await done(); }, 50000);
await open('http://127.0.0.1:8172/tools/party.html?ch=1&k=firedrill');
for (let i = 0; i < 100 && !(await ev('return !!(window.timeRift&&window.timeRift.scene.scenes.length)')); i++) await sleep(150);
await sleep(1500); await cmd('Emulation.setCPUThrottlingRate', { rate: +(process.argv[2] || 4) });
console.log(await ev(`const S=timeRift.scene.getScenes(true)[0],A=await import('/src/minigames/party/express-art.js'),out=[];const go=(n,f)=>{const t=performance.now();f(S);out.push([n,Math.round(performance.now()-t)])};go('title',A.titleTex);A.BITES.forEach((f,i)=>go(i,f));for(let i=0;i<4;i++)go('page'+i,s=>A.pageTex(s,i));return 'all '+out.reduce((a,b)=>a+b[1],0)+' ms | '+out.map(a=>a.join(':')).join(' ')`)); await done();

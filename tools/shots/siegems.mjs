// The Frozen Siege: how long the build and a repaint of the broken wall take
import { open, ev, sleep, done } from './play.mjs';
setTimeout(done, 50000);
await open('http://127.0.0.1:8172/tools/party.html?ch=3&k=catapult');
for (let i = 0; i < 200 && !(await ev('return !!(window.__learn&&window.__learn.party)')); i++) await sleep(150);
await sleep(2500);
console.log(await ev(`const P=__learn.party,m=await import('/src/minigames/party/siege-art.js');P.lobbyAt=0;let a=performance.now();P.go();const b=performance.now()-a;await new Promise(r=>setTimeout(r,1500));const d=[1,2,3,4,5,6,7,8].map(i=>({x:375+i*22,y:i%2?158:176,r:15,kind:i%2?'gap':'hole',seed:i*13,patched:i>5})),o=[];for(let i=0;i<6;i++){a=performance.now();m.paintWall(P.S,d);o.push((performance.now()-a).toFixed(1))}return 'build '+b.toFixed(0)+' ms, repaint '+o.join(' ')`));
await done();

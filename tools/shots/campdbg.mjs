// Two Camps: walk every stone spot to both camps on the grid and in short steps, and name any walk that gets stuck
import { open, ev, sleep, done } from './play.mjs';
const quit = setTimeout(done, 50000);
await open('http://127.0.0.1:8172/tools/party.html?ch=1&k=firedrill');
for (let i = 0; i < 200 && !(await ev('return !!(window.__learn&&window.__learn.party)')); i++) await sleep(150);
console.log(await ev(`const m=await import('/src/minigames/party/camps.js');const P=__learn.party;P.lobbyAt=0;P.go();P.S.events.off('update',P.up);
const c=m.camps,out=[];const walk=(x,y,tx,ty)=>{const p={x,y,kx:0,ky:0,z:0,lx:x,ly:y};let n=0,vx=0,vy=0;const tr=[];for(;n<600&&Math.hypot(tx-p.x,ty-p.y)>16;n++){const w=m.way(p.x,p.y,tx,ty);vx+=(w[0]*110-vx)*.33;vy+=(w[1]*110-vy)*.33;p.x+=vx*.025;p.y+=vy*.025;c.mine(P,p,.025);if(n%60==0)tr.push((p.x|0)+','+(p.y|0))}return (n>=600?'STUCK ':'ok ')+(n*.025).toFixed(1)+'s '+(n>=600?tr.join(' '):'')};
for(const [x,y] of [[188,146],[292,146],[90,206],[196,238],[284,240],[392,206],[148,208],[334,206]])for(const [tx,ty] of [[88,132],[392,132]])out.push(x+','+y+' > '+tx+' '+walk(x,y,tx,ty)+' | back '+walk(tx,ty,x,y));return out.join('\\n')`));
clearTimeout(quit); await done();

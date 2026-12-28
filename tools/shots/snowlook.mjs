// node snowlook.mjs : staged close looks at Snowball Square: a right hit, a wrong one, the big snowball's warning, on the ice, on the street,
// and three rules: a wall gives cover, a sleigh only nudges, the words name what the ball will hit.
import fs from 'node:fs';
import { open, ev, sleep, done } from './play.mjs';
const DIR = (process.env.SHOTS || process.env.TEMP + '/timerift-shots').replace(/\\/g, '/') + '/lf/';
setTimeout(async () => { console.log('took too long'); await done(); }, 54000);
process.on('unhandledRejection', async e => { console.log('failed:', String(e).slice(0, 600)); await done(); });
await open(`http://127.0.0.1:8172/tools/party.html?ch=14&k=beards`);
for (let i = 0; i < 200 && !(await ev(`return !!(window.__learn&&window.__learn.party)`)); i++) await sleep(150);
await ev(`window.M=await import('/src/minigames/party/snow.js');window.P=__learn.party;var G=window.G=timeRift;G.loop.sleep();const R0=G.scene.render;G.scene.render=()=>{};window.T=performance.now();const D0=Date.now()-T;Date.now=()=>Math.round(D0+T);
window.adv=s=>{for(let i=0;i<Math.round(s*60);i++){T+=1000/60;G.step(T,1000/60)}};window.key=(c,d)=>window.dispatchEvent(new KeyboardEvent(d?'keydown':'keyup',{code:c,key:c,bubbles:true}));window.tap=c=>{key(c,1);key(c,0)};
window.grab=()=>{G.scene.render=R0;T+=1;G.step(T,1);G.scene.render=()=>{};return G.canvas.toDataURL('image/png')};P.lobbyAt=0;P.go();adv(5.4);window.me=P.me;P.game.bot=()=>{};
window.put=(x,y,d)=>{Object.assign(me,{x,y,lx:x,ly:y,vx:0,vy:0,kx:0,ky:0,dir:d,stun:0,lock:0,cool:0,safe:P.t+99})};window.want=b=>{while(P.game.item(P,me).b!==b)me.n++};
window.under=(i,y,d)=>{for(let k=0;k<3;k++){const x=M.sleighX(i,k,P.t+.2);if(x>90&&x<420){put(x,y,d);return x}}adv(1);return under(i,y,d)}`);
const snap = async n => fs.writeFileSync(`${DIR}look_${n}.png`, Buffer.from((await ev(`return grab()`)).split(',')[1], 'base64'));
await ev(`want(0);under(0,152,6);adv(.03);tap('Space');adv(.1)`); await snap('1throw'); await ev(`adv(.32)`); await snap('2right');
await ev(`adv(4);want(0);under(1,192,2);adv(.03);tap('Space');adv(.5)`); await snap('3wrong');
await ev(`P.rolls[0].t=P.t+2;adv(1.2)`); await snap('4warn'); await ev(`adv(2.8)`); await snap('5roll');
await ev(`adv(3);want(1);put(172,226,2);me.x=172;adv(.02)`); await snap('6ice'); await ev(`put(240,112,0)`); await snap('7street');
console.log(await ev(`const out=[];const b=P.players[1];P.rolls.forEach(r=>r.over=true);P.players.slice(2).forEach((q,i)=>Object.assign(q,{x:60+i*20,y:150,lx:60+i*20,ly:150}));
 const shoot=(x,y,dir,bx,by)=>{put(x,y,dir);Object.assign(b,{x:bx,y:by,lx:bx,ly:by,safe:0,stun:0,kx:0,ky:0,vx:0,vy:0});adv(.02);b.x=bx;b.y=by;const s=b.snowy||0;me.cool=0;me.lock=0;tap('Space');adv(.6);return (b.snowy||0)>s};
 out.push('open field hit '+shoot(300,160,0,350,160));out.push('behind a wall hit '+shoot(240,186,0,312,186));out.push('too far hit '+shoot(100,160,0,240,160));
 put(240,122,2);let y=122;me.stun=0;for(let i=0;i<600;i++){adv(1/60);y=Math.min(y,me.y)}out.push('a sleigh pushed me from y 122 to '+y.toFixed(0)+', stun '+Math.max(0,me.stun).toFixed(2));
 out.push('words: up '+M.aims(240,170,6)+' down '+M.aims(240,170,2)+' side '+M.aims(240,170,0)+' slanting '+M.aims(240,203,7)+' from street down '+M.aims(118,122,2));return out.join('\\n')`));
// quitting while a snowball and a tween are in the air
await ev(`want(0);under(1,192,2);adv(.03);tap('Space');adv(.35);P.leave(false);adv(3)`); console.log('quit in the middle: closed ' + await ev('return P.dead'));
await done();

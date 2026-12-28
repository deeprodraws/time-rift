// node futbollook.mjs : rules of Street Football by hand-stepped time with real keys: nobody gets stuck, every goal can be reached from many places,
// the dots tell the truth, a keeper stops a shot without costing an answer, a ball in the air while the signs change is no answer, solemn facts stay quiet, quitting works.
import fs from 'node:fs';
import { open, ev, sleep, done } from './play.mjs';
setTimeout(async () => { console.log('took too long'); await done(); }, 56000);
process.on('unhandledRejection', async e => { console.log('failed:', String(e).slice(0, 900)); await done(); });
await open(`http://127.0.0.1:8172/tools/party.html?ch=27&k=regimes`);
for (let i = 0; i < 200 && !(await ev(`return !!(window.__learn&&window.__learn.party)`)); i++) await sleep(150);
await ev(`window.P=__learn.party;var G=window.G=timeRift;G.loop.sleep();window.R0=G.scene.render;G.scene.render=()=>{};window.T=performance.now();const D0=Date.now()-T;Date.now=()=>Math.round(D0+T);
window.adv=s=>{for(let i=0;i<Math.round(s*60);i++){T+=1000/60;G.step(T,1000/60)}};window.K=(c,d)=>window.dispatchEvent(new KeyboardEvent(d?'keydown':'keyup',{code:c,key:c,bubbles:true}));window.walk=(x,y,s)=>{const w=[[x<0,'ArrowLeft'],[x>0,'ArrowRight'],[y<0,'ArrowUp'],[y>0,'ArrowDown']];w.forEach(([q,c])=>q&&K(c,1));adv(s);w.forEach(([q,c])=>q&&K(c,0))};window.tap=c=>{K(c,1);K(c,0)};
window.grab=()=>{G.scene.render=R0;T+=1;G.step(T,1);G.scene.render=()=>{};return G.canvas.toDataURL('image/png')};
while(P.pages)P.pages.key('Space');P.lobbyAt=0;P.go();adv(3.6);window.me=P.me;P.game.bot=()=>{};window.put=(x,y,h)=>{Object.assign(me,{x,y,vx:0,vy:0,stun:0,cool:0,h});me.ball.st='feet';me.ball.x=x;me.ball.y=y}`);
const snap = async n => fs.writeFileSync(`${process.env.SHOTS}/lf/fb_look_${n}.png`, Buffer.from((await ev(`return grab()`)).split(',')[1], 'base64'));
await ev(`P.t=6;adv(.05);put(120,206,0);walk(1,0,.55)`); await snap('1dribble'); await ev(`put(268,210,-1.57);adv(.02);walk(0,-1,.1);window.keep0=P.game.stops;P.game.stops=()=>false;me.q=P.goals[2].item;me.hint=false;adv(.02)`); await snap('2aim');
await ev(`tap('Space');adv(.12)`); await snap('3fly'); await ev(`adv(.16)`); await snap('4net'); await ev(`adv(.5)`); await snap('5cheer');
await ev(`P.note.setVisible(false);me.q=P.goals[0].item;me.lock=0;me.hint=true;put(200,196,3.14);walk(-1,0,.1)`); await snap('6side'); await ev(`tap('Space');adv(.42)`); await snap('7sidenet');
await ev(`P.game.stops=()=>true;me.lock=0;me.q=P.goals[1].item;me.hint=false;put(140,200,-1.57);walk(0,-1,.05);const r=me.right,w=me.wrong;tap('Space');adv(.42);window.sv='stopped shot: right '+(me.right-r)+' wrong '+(me.wrong-w)+' question kept '+!!me.q`); await snap('8saved'); await ev(`P.game.stops=keep0;adv(2)`);
console.log(await ev(`return sv+', ball back '+me.ball.st`));
console.log(await ev(`const out=[];let bad=[],n=0;
 for(let x=64;x<=416;x+=32)for(let y=156;y<=218;y+=20)for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1],[1,1],[-1,-1],[1,-1],[-1,1]]){P.t=5;put(x,y,0);adv(.02);const u=me.x,v=me.y;walk(a,b,.4);n++;const wall=(a>0&&u>400)||(a<0&&u<80)||(b>0&&v>205)||(b<0&&v<170);if(!wall&&Math.hypot(me.x-u,me.y-v)<14)bad.push([x,y,a,b].join())}
 out.push('short runs '+n+', going nowhere '+bad.length);
 const hit=[0,0,0,0];let all=0;for(let x=64;x<=416;x+=8)for(let y=156;y<=220;y+=8){all++;const s=new Set();for(let h=0;h<8;h++){const l=P.game.land(...P.game.foot({x,y,h:h*Math.PI/4}),h*Math.PI/4);if(l.g>=0)s.add(l.g)}s.forEach(d=>hit[d]++)}out.push('of '+all+' places, a kick in one of eight directions reaches each goal from '+hit.join(' '));
 let blk=0,tot=0;for(let t=0;t<60;t+=.13)for(let i=0;i<4;i++)for(let k=-28;k<=28;k+=4){tot++;const g=P.goals[i];if(P.game.stops(i,g.x+k,184+k,t))blk++}out.push('a shot anywhere in a goal at any time is stopped '+Math.round(100*blk/tot)+'%');
 let lie=0;P.t=5;for(let k=0;k<40;k++){P.t=5;put(70+k*8.7,158+k%5*14,(k%8)*Math.PI/4);const l=P.game.land(...P.game.foot(me),me.h);me.q=null;me.lock=99;P.game.act(P,me);const to=me.ball.to;if(to.g!==l.g||Math.hypot(to.x-l.x,to.y-l.y)>.01)lie++;adv(.02)}out.push('dots that lie '+lie);
 P.t=28.5;P.set=0;me.lock=0;put(268,210,-1.57);me.q=P.goals[2].item;const r=me.right,w=me.wrong;P.game.stops=()=>false;tap('Space');P.t=28.95;adv(1);out.push('ball in the air while the signs change: answers '+(me.right-r+me.wrong-w));return out.join('\\n')`));
await ev(`P.game.stops=()=>false;P.t=40;adv(.2);const i=P.goals.findIndex(g=>g.item.solemn),g=P.goals[i];window.gi=i;me.lock=0;me.hint=false;me.q=g.item;if(g.side){put(g.side<0?200:280,190,g.side<0?3.14:0);walk(g.side,0,.05)}else{put(g.x,205,-1.57);walk(0,-1,.05)}me.q=g.item;me.hint=false;const c0=P.folk.map(f=>f.cheer).join();const p0=P.parts.length;const r0=me.right;tap('Space');adv(.75);window.qq='solemn, counted right '+(me.right-r0)+' '+g.item.a+': neighbors cheer '+(P.folk.map(f=>f.cheer).join()!==c0)+', jump '+(P.t-(me.cheer||-9)<1)+', stars '+P.parts.filter(q=>q.im.texture.key==='pt_star').length`); await snap('9quiet'); console.log(await ev('return qq'));
await ev(`P.t=92;adv(2.2)`); await snap('fin');
console.log(await ev(`K('ArrowUp',1);adv(.2);P.leave(false);adv(2);return 'quit in the middle: closed '+P.dead`)); await done();

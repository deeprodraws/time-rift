// node paperlook.mjs : rules of Paris Paperboy by hand-stepped time with real keys: nobody gets stuck, how far it rolls on, every door can be hit from
// many places, the dots tell the truth, a changed sign cannot be answered by an old paper, quitting works. Also saves pictures of throws and of the dog.
import fs from 'node:fs';
import { open, ev, sleep, done } from './play.mjs';
setTimeout(async () => { console.log('took too long'); await done(); }, 56000);
process.on('unhandledRejection', async e => { console.log('failed:', String(e).slice(0, 900)); await done(); });
await open(`http://127.0.0.1:8172/tools/party.html?ch=22&k=peace`);
for (let i = 0; i < 200 && !(await ev(`return !!(window.__learn&&window.__learn.party)`)); i++) await sleep(150);
await ev(`window.P=__learn.party;var G=window.G=timeRift;G.loop.sleep();window.R0=G.scene.render;G.scene.render=()=>{};window.T=performance.now();const D0=Date.now()-T;Date.now=()=>Math.round(D0+T);
window.adv=s=>{for(let i=0;i<Math.round(s*60);i++){T+=1000/60;G.step(T,1000/60)}};window.K=(c,d)=>window.dispatchEvent(new KeyboardEvent(d?'keydown':'keyup',{code:c,key:c,bubbles:true,keyCode:{ArrowLeft:37,ArrowUp:38,ArrowRight:39,ArrowDown:40,Space:32}[c]}));window.walk=(x,y,s)=>{const w=[[x<0,'ArrowLeft'],[x>0,'ArrowRight'],[y<0,'ArrowUp'],[y>0,'ArrowDown']];w.forEach(([q,c])=>q&&K(c,1));adv(s);w.forEach(([q,c])=>q&&K(c,0))};window.tap=c=>{K(c,1);K(c,0)};
window.grab=()=>{G.scene.render=R0;T+=1;G.step(T,1);G.scene.render=()=>{};return G.canvas.toDataURL('image/png')};
while(P.pages)P.pages.key('Space');P.lobbyAt=0;P.go();adv(3.6);window.me=P.me;window.bot0=P.game.bot;P.game.bot=()=>{};window.put=(x,y,h)=>Object.assign(me,{x,y,vx:0,vy:0,stun:0,cool:0,...(h==null?{}:{h})})`);
const snap = async n => fs.writeFileSync(`${process.env.SHOTS}/lf/pp_look_${n}.png`, Buffer.from((await ev(`return grab()`)).split(',')[1], 'base64'));
await ev(`P.t=8;adv(.05);me.lock=0;me.q=null;adv(.05);me.hint=false;const w=P.doors.findIndex(d=>d.item!==me.q&&d.i===1||d.item!==me.q&&d.i===2),d=P.doors[w];put(d.x+(w===1?-4:4),214,-Math.PI/2);me.goal=w;adv(.05);walk(0,-1,.15)`); await snap('1aim');
await ev(`tap('Space');adv(.2)`); await snap('2fly'); await ev(`adv(.55)`); await snap('3wrong'); await ev(`adv(.7)`); await snap('4dog'); await ev(`adv(.9)`); await snap('5home');
await ev(`put(200,214,0);me.lock=0;me.q=P.doors[3].item;me.hint=false;adv(.05);walk(1,0,.5);tap('Space');adv(.18)`); await snap('6side');
console.log(await ev(`const out=[];let bad=[],n=0;
 for(let x=16;x<=464;x+=28)for(let y=146;y<=222;y+=19)for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1],[1,1],[-1,-1],[1,-1],[-1,1]]){P.t=5;put(x,y);adv(.02);const u=me.x,v=me.y;walk(a,b,.5);n++;const wall=(a>0&&u>455)||(a<0&&u<25)||(b>0&&v>215)||(b<0&&v<175);if(!wall&&Math.hypot(me.x-u,me.y-v)<14)bad.push([x,y,a,b].join())}
 out.push('half-second rides '+n+', going nowhere '+bad.length+' '+bad.slice(0,6).join(' '));
 P.t=5;put(100,215);walk(1,0,1);const u=me.x;adv(1.5);out.push('one second of riding '+Math.round(u-100)+' px, then rolls on '+Math.round(me.x-u)+' px');
 const hit=[0,0,0,0];let all=0;for(let x=20;x<=460;x+=10)for(let y=150;y<=222;y+=8){all++;const s=new Set();for(let h=0;h<8;h++){const l=P.game.land(x,y,h*Math.PI/4);if(l.door>=0)s.add(l.door)}s.forEach(d=>hit[d]++)}out.push('of '+all+' places, a throw in one of eight directions reaches each door from '+hit.join(' '));return out.join('\\n')`));
console.log(await ev(`const out=[];const got=[];const s0=P.game.deliver;P.game.deliver=function(Q,p,i){if(p===me)got.push(i+(P.doors[i].item===p.q?' right':' wrong'));return s0.call(this,Q,p,i)};
 const fresh=()=>{me.lock=0;me.q=null;me.hint=false;got.length=0;adv(.05)};
 for(const [n,x,y,a,b] of [['up to door 2',150,215,0,-1],['up and left to door 1',122,212,-1,-1],['left to door 1',150,158,-1,0],['right to door 4',330,158,1,0],['up and right to door 3',262,212,1,-1]]){P.t=5;put(x,y);fresh();walk(a,b,.25);const l=P.game.land(me.x,me.y,me.h).door;tap('Space');adv(.9);out.push(n+' '+[me.x,me.y,me.h].map(v=>v.toFixed(1))+': dots say door '+(l+1)+', answer '+(got.join()||'none'))}
 P.t=28.55;put(150,200);me.lock=0;me.q=P.doors[1].item;me.h=-Math.PI/2;got.length=0;tap('Space');adv(1);out.push('a paper in the air while the signs change: answers '+got.length);return out.join('\\n')`));
console.log(await ev(`K('ArrowUp',1);adv(.2);P.leave(false);adv(2);return 'quit in the middle: closed '+P.dead`)); await done();

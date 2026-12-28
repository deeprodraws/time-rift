// node canoelook.mjs : rules of Net Casters by hand-stepped time with real keys, and close pictures of one throw from start to end.
import fs from 'node:fs';
import { open, ev, sleep, done } from './play.mjs';
setTimeout(async () => { console.log('took too long'); await done(); }, 56000);
process.on('unhandledRejection', async e => { console.log('failed:', String(e).slice(0, 900)); await done(); });
await open(`http://127.0.0.1:8172/tools/party.html?ch=28&k=ghana`);
for (let i = 0; i < 200 && !(await ev(`return !!(window.__learn&&window.__learn.party)`)); i++) await sleep(150);
await ev(`await document.fonts.ready`); await sleep(1200);
await ev(`window.P=__learn.party;var G=window.G=timeRift;G.loop.sleep();window.R0=G.scene.render;G.scene.render=()=>{};window.T=performance.now();const D0=Date.now()-T;Date.now=()=>Math.round(D0+T);
window.adv=s=>{for(let i=0;i<Math.round(s*60);i++){T+=1000/60;G.step(T,1000/60)}};window.K=(c,d)=>window.dispatchEvent(new KeyboardEvent(d?'keydown':'keyup',{code:c,key:c,bubbles:true}));window.walk=(x,y,s)=>{const w=[[x<0,'ArrowLeft'],[x>0,'ArrowRight'],[y<0,'ArrowUp'],[y>0,'ArrowDown']];w.forEach(([q,c])=>q&&K(c,1));adv(s);w.forEach(([q,c])=>q&&K(c,0))};window.tap=c=>{K(c,1);K(c,0)};
window.grab=()=>{G.scene.render=R0;T+=1;G.step(T,1);G.scene.render=()=>{};return G.canvas.toDataURL('image/png')};
while(P.pages)P.pages.key('Space');P.lobbyAt=0;P.go();adv(3.6);window.me=P.me;P.game.bot=()=>{};window.put=(x,y,f)=>{Object.assign(me,{x,y,vx:0,vy:0,cool:0,face:f,h:f,dir:((Math.round(f/(Math.PI/4))%8)+8)%8});me.net.st='home'};
window.at=(b,f,q,hint)=>{const [x,y]=P.game.school(P,b,P.t+.46);put(Math.max(46,Math.min(434,x-Math.cos(f)*66)),Math.max(160,Math.min(210,y-Math.sin(f)*66*.62)),f);me.q=q||P.six.find(o=>o.b===b);me.hint=!!hint;me.lock=0}`);
const snap = async n => fs.writeFileSync(`${process.env.SHOTS}/lf/look_${n}.png`, Buffer.from((await ev(`return grab()`)).split(',')[1], 'base64'));
if (process.argv[2] !== 'rules') {
  await ev(`P.t=9;at(0,0);adv(.02);tap('Space');adv(.1)`); await snap('a1'); await ev('adv(.13)'); await snap('a2'); await ev('adv(.16)'); await snap('a3'); await ev('adv(.12)'); await snap('a4'); await ev('adv(.16)'); await snap('a5'); await ev('adv(.3)'); await snap('a6'); await ev('adv(.26)'); await snap('a7'); await ev('adv(.25)'); await snap('a8');
  await ev(`adv(2);at(1,Math.PI,P.six.find(o=>o.b===2));tap('Space');adv(1.25)`); await snap('b1wrong');
  await ev(`P.t=30;adv(.1);at(1,-Math.PI/2);tap('Space');adv(.42)`); await snap('b2up'); await ev(`adv(2);at(2,Math.PI*.75);tap('Space');adv(.38)`); await snap('b3diag'); await ev(`P.t=55;adv(.6);put(240,206,-1.571);walk(0,-1,.35)`); await snap('b4wave');
}
console.log(await ev(`const out=[];P.t=10;adv(.1);let bad=0,n=0;for(let x=50;x<=430;x+=38)for(let y=160;y<=206;y+=14)for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1],[1,1],[-1,-1],[1,-1],[-1,1]]){P.t=10;put(x,y,0);adv(.02);const u=me.x,v=me.y;walk(a,b,.4);n++;const wall=(a>0&&u>416)||(a<0&&u<64)||(b>0&&v>200)||(b<0&&v<168);if(!wall&&Math.hypot(me.x-u,me.y-v)<14)bad++}out.push('short trips '+n+', going nowhere '+bad);
 const hit=[1e9,1e9,1e9],mixd=[0];for(let t=0;t<91;t+=.5){const c=[0,0,0];for(let x=46;x<=434;x+=12)for(let y=160;y<=210;y+=9)for(let h=0;h<8;h++){const l=P.game.land(x,y,h*Math.PI/4),i=P.game.under(P,...l,t);if(i>=0)c[i]++}c.forEach((v,i)=>hit[i]=Math.min(hit[i],v));let d=1e9;for(const [i,j] of [[0,1],[0,2],[1,2]]){const a=P.game.school(P,i,t),b=P.game.school(P,j,t);d=Math.min(d,Math.hypot((a[0]-b[0])/42,(a[1]-b[1])/25))}if(d<1)mixd[0]++}out.push('fewest throws of '+(33*6*8)+' that catch each school at any moment '+hit.join(' ')+', half seconds with two schools on top of each other '+mixd[0]);
 let lie=0;for(let k=0;k<40;k++){P.t=10+k*.01;put(60+k*9,160+k%5*11,(k%8)*Math.PI/4);const l=P.game.land(Math.round(me.x),Math.round(me.y),me.face);me.q=null;me.lock=99;P.game.act(P,me);if(Math.hypot(me.net.x-l[0],me.net.y-l[1])>.01)lie++}out.push('rings that lie '+lie);
 P.t=12;at(0,0,null);me.net.st='home';const r=me.right,w=me.wrong,q=me.q;put(q&&P.game.school(P,0,12)[0]>240?60:420,206,0);me.face=me.x<240?Math.PI:0;tap('Space');adv(1.6);out.push('empty net: answers '+(me.right-r+me.wrong-w)+', question kept '+(me.q===q));
 for(const h of [0,1]){P.t=14;const s=P.six.find(o=>o.solemn);at(2,P.game.school(P,2,14)[0]<150?Math.PI:0,s,false);const c0=me.cheer;tap('Space');adv(.85);const lp=P.parts.filter(o=>/leap/.test(o.im.texture.key)).length;adv(.5);out.push('solemn: right '+me.right+', jump '+(c0!==me.cheer)+', leaping fish '+lp);if(h)break;adv(3)}
 K('ArrowUp',1);tap('Space');adv(.2);P.leave(false);adv(2);out.push('quit in the middle of a throw: closed '+P.dead);return out.join('\\n')`)); await done();

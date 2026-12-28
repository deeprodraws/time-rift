// node coffeelook.mjs : staged close looks at Coffeehouse Rush: a tall tower leaning, about to fall, falling, a wrong order, a drop off the gallery.
import fs from 'node:fs';
import { open, ev, sleep, done } from './play.mjs';
const DIR = (process.env.SHOTS || process.env.TEMP + '/timerift-shots').replace(/\\/g, '/') + '/lf/';
setTimeout(async () => { console.log('took too long'); await done(); }, 54000);
process.on('unhandledRejection', async e => { console.log('failed:', String(e).slice(0, 600)); await done(); });
await open(`http://127.0.0.1:8172/tools/party.html?ch=11&k=coffee`);
for (let i = 0; i < 200 && !(await ev(`return !!(window.__learn&&window.__learn.party)`)); i++) await sleep(150);
await ev(`window.P=__learn.party;var G=window.G=timeRift;G.loop.sleep();const R0=G.scene.render;G.scene.render=()=>{};window.T=performance.now();const D0=Date.now()-T;Date.now=()=>Math.round(D0+T);
window.adv=s=>{for(let i=0;i<Math.round(s*60);i++){T+=1000/60;G.step(T,1000/60)}};window.key=(c,d)=>window.dispatchEvent(new KeyboardEvent(d?'keydown':'keyup',{code:c,key:c,bubbles:true}));
window.grab=()=>{G.scene.render=R0;T+=1;G.step(T,1);G.scene.render=()=>{};return G.canvas.toDataURL('image/png')};P.lobbyAt=0;P.go();adv(5);window.me=P.me;window.put=(x,y,n)=>{Object.assign(me,{x,y,vx:0,vy:0,tower:n,lx:0,ly:0,wx:0,wy:0,stun:0,edge:0,safe:P.t+99})}`);
const snap = async n => fs.writeFileSync(`${DIR}look_${n}.png`, Buffer.from((await ev(`return grab()`)).split(',')[1], 'base64'));
await ev(`put(170,212,5);key('ArrowRight',1);adv(.5);key('ArrowRight',0);key('ArrowLeft',1);adv(.22)`); await snap('1lean');
await ev(`key('ArrowLeft',0);put(300,215,8);me.lx=1.02;adv(.2)`); await snap('2edge');
await ev(`adv(.5)`); await snap('3crash'); await ev(`adv(.6)`); await snap('4coins');
await ev(`put(112,146,4);adv(.05);const G2=P.game,w=G2.near(P,me);while(me.order===w.i)G2.next(P,me);key('Space',1);key('Space',0);adv(.35)`); await snap('5wrong');
await ev(`put(110,146,4);me.stun=0;adv(.1);key('ArrowDown',1);adv(.33)`); await snap('6drop'); console.log(await ev(`return [me.x,me.y,me.z,me.tower,me.lx].map(v=>v.toFixed(2)).join()`));
await ev(`key('ArrowDown',0);put(400,144,3);const b=P.players[1];Object.assign(b,{x:330,y:160,tower:1,stun:0});b.hunt=me;b.huntTill=P.t+3;b.huntAt=P.t+.9;me.safe=0;adv(.4)`); await snap('7hunt'); await ev(`adv(.65)`); await snap('8shoved');
await done();

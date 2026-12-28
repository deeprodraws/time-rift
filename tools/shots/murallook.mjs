// node murallook.mjs : rules of Mural Masters, by hand-stepped time with real keys: moving never answers, a bucket does; every corner can be painted; the picture of a splash,
// a wrong answer and the rain; every explanation fits its strip; a long pause does no harm; quitting in the middle.
import fs from 'node:fs';
import { open, ev, sleep, done } from './play.mjs';
const DIR = (process.env.SHOTS || process.env.TEMP + '/timerift-shots').replace(/\\/g, '/') + '/lf/';
setTimeout(async () => { console.log('took too long'); await done(); }, 56000);
process.on('unhandledRejection', async e => { console.log('failed:', String(e).slice(0, 900)); await done(); });
await open(`http://127.0.0.1:8172/tools/party.html?ch=23&k=demands`);
for (let i = 0; i < 200 && !(await ev(`return !!(window.__learn&&window.__learn.party)`)); i++) await sleep(150);
await ev(`window.P=__learn.party;var G=window.G=timeRift;G.loop.sleep();const R0=G.scene.render;G.scene.render=()=>{};window.T=performance.now();const D0=Date.now()-T;Date.now=()=>Math.round(D0+T);
window.adv=s=>{for(let i=0;i<Math.round(s*60);i++){T+=1000/60;G.step(T,1000/60)}};window.K=(c,d)=>window.dispatchEvent(new KeyboardEvent(d?'keydown':'keyup',{code:c,key:c,bubbles:true}));window.walk=(x,y,s)=>{const w=[[x<0,'ArrowLeft'],[x>0,'ArrowRight'],[y<0,'ArrowUp'],[y>0,'ArrowDown']];w.forEach(([q,c])=>q&&K(c,1));adv(s);w.forEach(([q,c])=>q&&K(c,0))};
window.grab=()=>{G.scene.render=R0;T+=1;G.step(T,1);G.scene.render=()=>{};return G.canvas.toDataURL('image/png')};
while(P.pages)P.pages.key('Space');P.lobbyAt=0;P.go();adv(3.6);window.me=P.me;window.B0=P.game.bot;P.game.bot=()=>{};window.put=(x,y,d)=>Object.assign(me,{x,y,vx:0,vy:0,dir:d})`);
const snap = async n => fs.writeFileSync(`${DIR}ml_${n}.png`, Buffer.from((await ev(`return grab()`)).split(',')[1], 'base64'));
console.log(await ev(`const out=[];const n0=me.n;put(100,150,0);walk(1,0,2.6);walk(-1,1,1);out.push('moved for 3.6 s: questions answered '+(me.n-n0)+', cells painted '+P.wall.g.reduce((a,v)=>a+v,0));
 me.asked=P.t;me.cool=0;K('Space',1);K('Space',0);adv(.5);out.push('bucket thrown the moment a question appears: answers '+(me.n-n0));return out.join('\\n')`));
// a right answer on the first practice question, frame by frame
await ev(`const b=me.q.b;put(36+b*136+40,170,0);me.cool=0;adv(.05);K('Space',1);K('Space',0)`); for (const [n, s] of [['r0', 0.12], ['r1', 0.14], ['r2', 0.25], ['r3', 0.3], ['r4', 0.6]]) { await ev(`adv(${s})`); await snap(n); }
console.log(await ev(`return 'right: '+me.score+' points, right '+me.right+' (practice does not count)'`));
await ev(`adv(3);const b=(me.q.b+1)%3;put(36+b*136+40,170,0);me.cool=0;adv(.05);K('Space',1);K('Space',0)`); for (const [n, s] of [['w1', 0.35], ['w2', 0.7], ['w3', 0.5]]) { await ev(`adv(${s})`); await snap(n); }
console.log(await ev(`const out=['wrong: '+me.wrong];
 // every corner within reach of a brush
 const seenBefore=P.wall.g.slice();P.wall.g.fill(0);const M0=P.game.mine;P.game.mine=()=>{};me.q=null;for(let y=113;y<=231;y+=6)for(const [a,d] of [[1,0],[-1,4]]){for(let x=42;x<=438;x+=5){for(const dir of [d,2,6]){put(x,y,dir);P.game.brush(P,me)}}}out.push('cells no brush can reach: '+P.wall.g.reduce((a,v)=>a+(v?0:1),0));
 const bad=[];for(const q of P.spec.items){P.game.say(P,q.why,'#000',1);const t=P.note.list[1];if(t.height>17||t.width>456||parseInt(t.style.fontSize)<13)bad.push(q.t+' '+t.style.fontSize)}out.push('explanations that do not fit at size 13 or 14: '+bad.length+' '+bad.join(' | '));
 for(const q of P.spec.items){P.said='';P.ask('Which part of the wall does this belong to?',q.t);if(parseInt(P.plankB.style.fontSize)<15)bad.push(q.t)}out.push('questions shrunk: '+(bad.length));
 P.game.mine=M0;P.t=60;adv(.1);out.push('after a long pause: rain steps '+P.wall.ep+', scenes out '+P.figs.filter(f=>f.on).length);return out.join('\\n')`));
console.log(await ev(`K('ArrowUp',1);adv(.2);P.leave(false);adv(2);return 'quit in the middle: closed '+P.dead`));
await done();

// node walllook.mjs : pictures and rules of Wall Breakers by hand-stepped time with real keys. One test blow is no answer, a crack is still
// there when you come back, three blows are not enough and four are, blows while the street moves on count for nothing, Romania stays quiet, quitting works.
import fs from 'node:fs';
import { open, ev, sleep, done } from './play.mjs';
setTimeout(async () => { console.log('took too long'); await done(); }, 56000);
process.on('unhandledRejection', async e => { console.log('failed:', String(e).slice(0, 900)); await done(); });
await open(`http://127.0.0.1:8172/tools/party.html?ch=30&k=bloc`);
for (let i = 0; i < 200 && !(await ev(`return !!(window.__learn&&window.__learn.party)`)); i++) await sleep(150);
await ev(`window.P=__learn.party;var G=window.G=timeRift;G.loop.sleep();window.R0=G.scene.render;G.scene.render=()=>{};window.T=performance.now();const D0=Date.now()-T;Date.now=()=>Math.round(D0+T);
window.adv=s=>{for(let i=0;i<Math.round(s*60);i++){T+=1000/60;G.step(T,1000/60)}};window.K=(c,d)=>window.dispatchEvent(new KeyboardEvent(d?'keydown':'keyup',{code:c,key:c,bubbles:true}));window.tap=c=>{K(c,1);K(c,0)};
window.grab=()=>{G.scene.render=R0;T+=1;G.step(T,1);G.scene.render=()=>{};return G.canvas.toDataURL('image/png')};
window.go=i=>{const want=P.set*480+60+120*i-11;for(let n=0;n<400&&Math.abs(P.me.x-want)>6;n++){const c=P.me.x<want?'ArrowRight':'ArrowLeft';K(c,1);adv(1/60);K(c,0)}adv(.05)};
while(P.pages)P.pages.key('Space');P.lobbyAt=0;P.go();P.game.bot=()=>{};`);
const snap = async n => fs.writeFileSync(`${process.env.SHOTS}/lf/wl_look_${n}.png`, Buffer.from((await ev(`return grab()`)).split(',')[1], 'base64'));
await ev(`adv(1.5)`); await snap('0start'); await ev(`adv(3.6);window.me=P.me;window.right=()=>P.walls[P.set].findIndex(o=>o.item===me.q);window.sc=()=>me.right+me.wrong+me.ok`);
console.log(await ev(`const g=right(),w=(g+1)%4,a=sc();go(w);tap('Space');adv(.3);const h=me.hits[w];go(g);for(let i=0;i<3;i++){tap('Space');adv(.3)}const b=sc();const kept=me.hits[w];go(w);const c=sc();go(g);return 'one blow counted '+h+', three blows are an answer: '+(b!==a)+', the first crack is still there: '+(kept===1&&me.hits[g]===3)+', walking past is an answer: '+(c!==b)`));
await snap('1three'); await ev(`tap('Space');adv(.05)`); await snap('2back'); await ev(`adv(.05)`); await snap('3hit'); await ev(`adv(.25)`); await snap('4open'); await ev(`adv(.8)`); await snap('5come'); await ev(`adv(1.4)`);
await ev(`const g=(right()+1)%4;me.hint=false;go(g);for(let i=0;i<4;i++){tap('Space');adv(.27)}adv(.15)`); await snap('6wrong');
console.log(await ev(`P.t=20;const g=2;go(g);P.t=28.1;me.lock=0;adv(.1);const a=sc();for(let i=0;i<9;i++){tap('Space');adv(.27)}return 'blows while everybody walks on are an answer: '+(sc()!==a)+', x on the screen '+Math.round(me.x-P.camX)`));
await ev(`P.t=40;me.lock=0;me.q=null;adv(.2);P.set=1;const k=[1,2].find(k=>P.walls[k].some(o=>o.item.solemn));window.k=k`);
console.log(await ev(`if(!k)return 'no Romania this time';P.t=k===1?42:66;adv(.1);const o=P.walls[k].find(o=>o.item.solemn);me.q=o.item;me.hint=false;me.hits=[0,0,0,0];go(o.i);const n=P.guests.length,f=P.folk.map(f=>f.cheer).join(),r=me.right;for(let i=0;i<4;i++){tap('Space');adv(.27)}adv(.6);return 'Romania: right '+(me.right-r)+', cheering '+(P.folk.map(f=>f.cheer).join()!==f||P.guests.length!==n||P.t-(me.cheer||-9)<1.5)`)); await snap('7quiet');
await ev(`P.t=74;adv(3);for(const p of P.players)p.got[2]=3;adv(2)`); await snap('8snow'); await ev(`for(const p of P.players)p.ok=${process.env.OK || 9};P.t=90.8;adv(1.6)`); await snap('9fin'); await ev(`adv(1.5)`); await snap('9fin2'); await ev(`adv(3)`); await snap('9fin3');
console.log(await ev(`P.leave(false);adv(1);return 'quit: closed '+P.dead`)); await done();

// node snowmp.mjs [hit] : two pretend friends play Snowball Square in real time; do both screens agree, and do both reach the end?
import { open, ev, shot, sleep, done } from './play.mjs';
setTimeout(async () => { console.log('took too long'); await done(); }, 54000);
process.on('unhandledRejection', async e => { console.log('failed:', String(e).slice(0, 600)); await done(); });
await open(`http://127.0.0.1:8172/tools/party.html?ch=14&k=beards&mp=2`);
const F = i => `document.querySelectorAll('iframe')[${i}].contentWindow`;
const until = async (js, n = 150) => { for (let i = 0; i < n; i++) { if (await ev(`try{return !!(${js})}catch(e){return false}`)) return true; await sleep(100); } console.log('never:', js); return false; };
await until(`${F(0)}.__learn&&${F(0)}.__learn.party`);
await until(`${F(1)}.s&&${F(1)}.s.children.list.some(o=>o.list&&o.list.some(t=>/wants to play/.test(t.text||'')))`);
await sleep(300);
await ev(`const w=${F(1)};w.dispatchEvent(new w.KeyboardEvent('keydown',{code:'KeyY',key:'y',keyCode:89}))`);
await until(`${F(1)}.__learn&&${F(1)}.__learn.party`); await sleep(500);
await ev(`${F(0)}.__learn.party.go()`);
await until(`${F(1)}.__learn.party.phase==='play'`);
await ev(`for(const i of [0,1]){const w=${F('i').replace("'i'", 'i')},P=w.__learn.party;w.PP=P;const real=P.frame.bind(P);
 const drive=()=>{const me=P.me;if(!me||P.phase!=='play'||P.t<0)return;me.ix=me.iy=0;me.skill=.95;me.atk=1e9;P.game.bot(P,me,1/60);const K=P.keys;K.ArrowRight=me.ix>.3;K.ArrowLeft=me.ix<-.3;K.ArrowDown=me.iy>.3;K.ArrowUp=me.iy<-.3};
 P.frame=dt=>{drive();real(dt)};P.S.events.off('update',P.up);P.up=(t,d)=>P.frame(Math.min(d,60)/1000);P.S.events.on('update',P.up)}`);
const look = () => ev(`const a=${F(0)}.PP,b=${F(1)}.PP,f=P=>P.players.map(p=>[p.x,p.y,p.score,p.right+'-'+p.wrong]),A=f(a),B=f(b),sl=P=>P.sleds.flat().map(s=>Math.round(s.im.x)).join();
 return JSON.stringify({t:[a.t.toFixed(2),b.t.toFixed(2)],off:A.map((p,i)=>Math.round(Math.hypot(p[0]-B[i][0],p[1]-B[i][1]))),A:A.map(p=>p[2]+' '+p[3]).join(', '),B:B.map(p=>p[2]+' '+p[3]).join(', '),sleighsA:sl(a),sleighsB:sl(b),factA:a.game.item(a,a.me).t,factB:b.game.item(b,b.me).t})`);
if (process.argv[2] === 'hit') {      // Sam throws at Alex, who stands still: do both screens show it?
  await ev(`for(const i of [0,1]){const P=document.querySelectorAll('iframe')[i].contentWindow.PP;P.game.bot=()=>{};P.frame=P.constructor.prototype.frame.bind(P);P.splats=[];const s=P.game.struck;P.game.struck=function(Q,o,by,v){P.splats.push(by.name+' hit '+o.name);return s.call(this,Q,o,by,v)}}`);
  await until(`${F(0)}.PP.t>1`);
  await ev(`const a=${F(0)}.PP,b=${F(1)}.PP;for(const k in a.keys)a.keys[k]=false;for(const k in b.keys)b.keys[k]=false;Object.assign(a.me,{x:250,y:200,vx:0,vy:0,dir:0});Object.assign(b.me,{x:310,y:200,vx:0,vy:0})`); await sleep(700);
  console.log('before', await look()); await ev(`const w=${F(0)};w.dispatchEvent(new w.KeyboardEvent('keydown',{code:'Space',key:' '}))`); await sleep(330); await shot('mp_hit'); await sleep(500); console.log('after ', await look());
  console.log(await ev(`return [0,1].map(i=>{const P=document.querySelectorAll('iframe')[i].contentWindow.PP;return P.me.name+"'s screen: "+P.splats.join('; ')}).join('\\n')`)); await done();
}
const out = [];
for (let n = 0; n < 8; n++) { await sleep(3000); out.push(await look()); if (n === 2) await shot('mp_snow'); }
await ev(`for(const i of [0,1])${F('i').replace("'i'", 'i')}.PP.t0-=58000`); await sleep(3000); out.push(await look());
await until(`${F(0)}.PP.phase==='results'&&${F(1)}.PP.phase==='results'`); await sleep(1200); await shot('mp_snow_end');
out.push(await ev(`return JSON.stringify([0,1].map(i=>{const P=document.querySelectorAll('iframe')[i].contentWindow.PP;return {phase:P.phase,won:P.won,me:P.me.name,sc:P.players.map(p=>p.name+' '+p.score).join(', ')}}))`));
console.log(out.join('\n'));
await done();

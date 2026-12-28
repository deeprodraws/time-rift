// node elephantsmp.mjs [hit] : two pretend friends play the Elephant Cup in real time; do both screens agree, and do both reach the end?
import { open, ev, shot, sleep, done } from './play.mjs';
setTimeout(async () => { console.log('took too long'); await done(); }, 54000);
process.on('unhandledRejection', async e => { console.log('failed:', String(e).slice(0, 600)); await done(); });
await open(`http://127.0.0.1:8172/tools/party.html?ch=18&k=reform&mp=2`);
const F = i => `document.querySelectorAll('iframe')[${i}].contentWindow`;
const until = async (js, n = 150) => { for (let i = 0; i < n; i++) { if (await ev(`try{return !!(${js})}catch(e){return false}`)) return true; await sleep(100); } console.log('never:', js); return false; };
await until(`${F(0)}.__learn&&${F(0)}.__learn.party`);
await until(`${F(1)}.s&&${F(1)}.s.children.list.some(o=>o.list&&o.list.some(t=>/wants to play/.test(t.text||'')))`);
await sleep(300);
await ev(`const w=${F(1)};w.dispatchEvent(new w.KeyboardEvent('keydown',{code:'KeyY',key:'y',keyCode:89}))`);
await until(`${F(1)}.__learn&&${F(1)}.__learn.party`); await sleep(500);
await ev(`for(const i of [0,1]){const w=document.querySelectorAll('iframe')[i].contentWindow;const L=w.__learn.party;for(let k=0;k<9&&L.pages;k++)L.pages.key('Space')}`); await sleep(500);
await until(`${F(0)}.__learn.party.net.joined().length>1`, 60); if(process.env.DBG)console.log(await ev(`return JSON.stringify([0,1].map(i=>{const L=document.querySelectorAll('iframe')[i].contentWindow.__learn;return L&&[L.party.phase,!!L.party.pages,Object.keys(L.party.net.seats()).map(u=>L.party.net.seats()[u].pgo)]}))`));
await ev(`${F(0)}.__learn.party.go()`);
await until(`${F(1)}.__learn.party.phase==='play'`);
await ev(`for(const i of [0,1]){const w=${F('i').replace("'i'", 'i')},P=w.__learn.party;w.PP=P;const real=P.frame.bind(P);
 const drive=()=>{const me=P.me;if(!me||P.phase!=='play'||P.t<0)return;me.ix=me.iy=0;me.skill=.95;me.pace=1;me.atk=1e9;P.game.bot(P,me,1/60);const K=P.keys;K.ArrowRight=me.ix>.3;K.ArrowLeft=me.ix<-.3;K.ArrowDown=me.iy>.3;K.ArrowUp=me.iy<-.3};
 P.frame=dt=>{drive();real(dt)};P.S.events.off('update',P.up);P.up=(t,d)=>P.frame(Math.min(d,60)/1000);P.S.events.on('update',P.up)}`);
const look = () => ev(`const a=${F(0)}.PP,b=${F(1)}.PP,f=P=>P.players.map(p=>[p.x,p.y,p.score,p.right+'-'+p.wrong,p.ball.x,p.ball.y]),A=f(a),B=f(b),g=P=>P.gates.map(q=>q.t.text.replace(/\\n/g,' ')).join('/');
 return JSON.stringify({t:[a.t.toFixed(2),b.t.toFixed(2)],offEle:A.map((p,i)=>Math.round(Math.hypot(p[0]-B[i][0],p[1]-B[i][1]))),offBall:A.map((p,i)=>Math.round(Math.hypot(p[4]-B[i][4],p[5]-B[i][5]))),A:A.map(p=>p[2]+' '+p[3]).join(', '),B:B.map(p=>p[2]+' '+p[3]).join(', '),sameGates:g(a)===g(b),nameA:a.me.q&&a.me.q.a,nameB:b.me.q&&b.me.q.a,right:[a,b].map(P=>!P.me.q||P.gates.some(q=>q.item===P.me.q))})`);
if (process.argv[2] === 'hit') {      // Sam kicks Alex's ball away: do both screens show it, and does it come home?
  await ev(`for(const i of [0,1]){const P=document.querySelectorAll('iframe')[i].contentWindow.PP;P.game.bot=()=>{};P.frame=P.constructor.prototype.frame.bind(P)}`);
  await until(`${F(0)}.PP.t>1`);
  await ev(`const a=${F(0)}.PP,b=${F(1)}.PP;for(const P of [a,b])for(const k in P.keys)P.keys[k]=false;for(const P of [a,b])for(const p of P.players)if(P.owns(p)&&p.bot){p.x=40;p.y=200;p.ball.x=60;p.ball.y=210}
   Object.assign(a.me,{x:320,y:205,dir:6});Object.assign(a.me.ball,{x:400,y:225,vx:0,vy:0});Object.assign(b.me,{x:290,y:215,dir:0});Object.assign(b.me.ball,{x:330,y:180,vx:0,vy:0,back:null})`); await sleep(700);
  const ball = () => ev(`return [0,1].map(i=>{const P=document.querySelectorAll('iframe')[i].contentWindow.PP,p=P.players[1];return P.me.name+"'s screen: Alex's ball at "+Math.round(p.ball.x)+','+Math.round(p.ball.y)+', knocks '+(p.knocks||0)}).join(' | ')`);
  console.log('before  ', await ball()); await ev(`const w=${F(0)};w.PP.me.dir=6;w.dispatchEvent(new w.KeyboardEvent('keydown',{code:'Space',key:' '}))`); await sleep(260); await shot('mp_hit'); console.log('0.3 s   ', await ball()); await sleep(500); console.log('0.8 s   ', await ball()); await sleep(3500); console.log('4.3 s   ', await ball()); await done(); process.exit();
}
const out = [];
for (let n = 0; n < 5; n++) { await sleep(2400); out.push(await look()); if (n === 2) await shot('mp_el'); }
await ev(`for(const i of [0,1])${F('i').replace("'i'", 'i')}.PP.t0-=24500`); await sleep(4500); out.push(await look()); await sleep(4500); out.push(await look()); await shot('mp_el2');
await ev(`for(const i of [0,1])${F('i').replace("'i'", 'i')}.PP.t0-=43000`); await sleep(1500); out.push(await look());
await until(`${F(0)}.PP.phase==='results'&&${F(1)}.PP.phase==='results'`); await sleep(1200); await shot('mp_el_end');
out.push(await ev(`return JSON.stringify([0,1].map(i=>{const P=document.querySelectorAll('iframe')[i].contentWindow.PP;return {phase:P.phase,won:P.won,me:P.me.name,sc:P.players.map(p=>p.name+' '+p.score).join(', ')}}))`));
console.log(out.join('\n'));
await done();

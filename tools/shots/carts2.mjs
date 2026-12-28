// node carts2.mjs : two players in a pretend room drive the cart race against each other to the end, in real time.
import { open, ev, shot, sleep, done } from './play.mjs';
setTimeout(async () => { console.log('took too long'); await done(); }, 150000);
await open('http://127.0.0.1:8172/tools/party.html?ch=1&k=cuneiform&mp=2');
const F = i => `document.querySelectorAll('iframe')[${i}].contentWindow`;
const until = async (js, n = 200) => { for (let i = 0; i < n; i++) { if (await ev(`try{return !!(${js})}catch(e){return false}`)) return true; await sleep(150); } console.log('never:', js); return false; };
await until(`${F(0)}.__learn&&${F(0)}.__learn.party`);
await until(`${F(1)}.s&&${F(1)}.s.children.list.some(o=>o.list&&o.list.some(t=>/wants to play/.test(t.text||'')))`); await sleep(400);
await ev(`const w=${F(1)};w.dispatchEvent(new w.KeyboardEvent('keydown',{code:'KeyY',key:'y',keyCode:89}))`);
await until(`${F(1)}.__learn&&${F(1)}.__learn.party`); await sleep(500);
await ev(`${F(0)}.__learn.party.go()`); await until(`${F(1)}.__learn.party.phase==='play'`);
await ev(`window.fr=[0,0];for(const i of [0,1]){const w=document.querySelectorAll('iframe')[i].contentWindow,P=w.__learn.party;w.PP=P;P.me.skill=i?.8:.95;const real=P.frame.bind(P);
 P.frame=dt=>{window.fr[i]++;const me=P.me;if(P.phase==='play'&&P.t>0&&!me.state){me.ix=0;P.game.bot(P,me,dt);P.keys.ArrowRight=me.ix>.3;P.keys.ArrowLeft=me.ix<-.3}real(dt)};P.S.events.off('update',P.up);P.up=(t,d)=>P.frame(Math.min(d,60)/1000);P.S.events.on('update',P.up)}`);
for (let n = 0; n < 24; n++) {
  await sleep(4500); if (n === 3 || n === 6) await shot('mp_' + n);
  const o = JSON.parse(await ev(`const a=${F(0)}.PP,b=${F(1)}.PP,f=P=>P.players.map(p=>[p.lx,p.s,p.next,p.state,p.score]);const A=f(a),B=f(b);return JSON.stringify({t:[a.t.toFixed(1),b.t.toFixed(1)],side:A.map((p,i)=>Math.round(Math.abs(p[0]-B[i][0]))),along:A.map((p,i)=>Math.round(Math.abs(p[1]-B[i][1]))),nextA:A.map(p=>p[2]).join(),nextB:B.map(p=>p[2]).join(),st:A.map(p=>p[3]).join()+'|'+B.map(p=>p[3]).join(),sc:A.map(p=>p[4]).join()+'|'+B.map(p=>p[4]).join(),fr:window.fr.join(),ph:a.phase+b.phase})`));
  console.log(JSON.stringify(o)); if (o.ph === 'resultsresults') break;
}
await shot('mp_end'); console.log(await ev(`return JSON.stringify([${F(0)}.PP.won,${F(1)}.PP.won,${F(0)}.PP.me.passed,${F(1)}.PP.me.passed])`));
await done();

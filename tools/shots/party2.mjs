// node party2.mjs ch key : two players in a pretend room. Player 1 starts, player 2 gets the invite and joins.
import fs from 'node:fs';
import { open, ev, shot, sleep, done, cmd } from './play.mjs';
setTimeout(async () => { console.log('took too long'); await done(); }, 110000);
const [ch, k] = process.argv.slice(2);
await open(`http://127.0.0.1:8172/tools/party.html?ch=${ch}&k=${k}&mp=2`);
const F = i => `document.querySelectorAll('iframe')[${i}].contentWindow`;
const until = async (js, n = 200) => { for (let i = 0; i < n; i++) { if (await ev(`try{return !!(${js})}catch(e){return false}`)) return true; await sleep(150); } console.log('never:', js); return false; };
await until(`${F(0)}.__learn&&${F(0)}.__learn.party`);
await until(`${F(1)}.s&&${F(1)}.s.children.list.some(o=>o.list&&o.list.some(t=>/wants to play/.test(t.text||'')))`);
await sleep(400); await shot(`mp_${k}_1invite`);
await ev(`const w=${F(1)};w.dispatchEvent(new w.KeyboardEvent('keydown',{code:'KeyY',key:'y',keyCode:89}))`);
await until(`${F(1)}.__learn&&${F(1)}.__learn.party`); await sleep(600);
await shot(`mp_${k}_2lobby`);
await ev(`${F(0)}.__learn.party.go()`);
await until(`${F(1)}.__learn.party.phase==='play'`);
// both players: walk about with the right answers most of the time
await ev(`for(const i of [0,1]){const w=document.querySelectorAll('iframe')[i].contentWindow,P=w.__learn.party;w.PP=P;const g=P.game.id;let m={};
 P.game.bot2=1;const real=P.frame.bind(P);const drive=()=>{const me=P.me;if(!me||P.phase!=='play'||P.t<0)return;const was=me.bot;me.ix=me.iy=0;me.skill=.9;me.lane=me.lane||0;P.game.bot(P,me,1/60);const K=P.keys;K.ArrowRight=me.ix>.3;K.ArrowLeft=me.ix<-.3;K.ArrowDown=me.iy>.3;K.ArrowUp=me.iy<-.3};
 P.frame=dt=>{drive();real(dt)};P.S.events.off('update',P.up);P.up=(t,d)=>P.frame(Math.min(d,60)/1000);P.S.events.on('update',P.up)}`);
const same = [];
for (let n = 0; n < 5; n++) {
  await sleep(4500);
  same.push(await ev(`const a=${F(0)}.PP,b=${F(1)}.PP;const f=P=>P.players.map(p=>[p.name,Math.round(p.x),Math.round(p.y),p.score,p.state,p.gone?1:0]);const A=f(a),B=f(b);return JSON.stringify({t:[a.t.toFixed(1),b.t.toFixed(1)],q:a.said===b.said,off:A.map((p,i)=>Math.round(Math.hypot(p[1]-B[i][1],p[2]-B[i][2]))),A:A.map(p=>p[3]).join(),B:B.map(p=>p[3]).join()})`));
  if (n === 1 || n === 3) await shot(`mp_${k}_${3 + n}play`);
}
console.log(ch, k, '\n ' + same.join('\n '));
await done();

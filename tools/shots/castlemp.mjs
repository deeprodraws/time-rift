// node castlemp.mjs : two pretend friends play Castle Climb in real time; do both screens agree, and do both reach the end?
import { open, ev, shot, sleep, done } from './play.mjs';
const out = [];
setTimeout(async () => { console.log(out.join('\n'), 'took too long', await ev(`return JSON.stringify([0,1].map(i=>{const P=${F('i')}.PP;return [P.t,P.phase,P.players.map(p=>[p.q,p.lv,p.done,p.y|0,p.rail])]}))`)); await done(); }, 56000);
process.on('unhandledRejection', async e => { console.log('failed:', String(e).slice(0, 600)); await done(); });
await open(`http://127.0.0.1:8172/tools/party.html?ch=16&k=unify&mp=2`); const T0 = Date.now();
const F = i => `document.querySelectorAll('iframe')[${i}].contentWindow`;
const until = async (js, n = 150) => { for (let i = 0; i < n; i++) { if (await ev(`try{return !!(${js})}catch(e){return false}`)) return true; await sleep(100); } console.log('never:', js); return false; };
await until(`${F(0)}.__learn&&${F(0)}.__learn.party`);
await until(`${F(1)}.s&&${F(1)}.s.children.list.some(o=>o.list&&o.list.some(t=>/wants to play/.test(t.text||'')))`);
await sleep(300);
await ev(`const w=${F(1)};w.dispatchEvent(new w.KeyboardEvent('keydown',{code:'KeyY',key:'y',keyCode:89}))`);
await until(`${F(1)}.__learn&&${F(1)}.__learn.party`); await sleep(400);
// both read the four story pages, then the starter starts
for (let k = 0; k < 4; k++) { await ev(`for(const i of [0,1]){const w=${F('i')};if(w.__learn.party.pages)w.__learn.party.pages.key('Space')}`); await sleep(150); }
await sleep(900); await ev(`${F(0)}.__learn.party.go()`);
console.log('second player joined:', await until(`${F(1)}.__learn.party.phase==='play'`));
await ev(`for(const i of [0,1]){const w=${F('i')},P=w.__learn.party;w.PP=P;const real=P.frame.bind(P);
 const drive=()=>{const me=P.me;if(!me||P.phase!=='play'||P.t<0||me.stun>0)return;me.ix=0;me.skill=${process.argv[2]||1};if(me.on)me.read=Math.min(me.read,P.t+.05);P.game.bot(P,me,1/60);const K=P.keys;K.ArrowRight=me.ix>.3;K.ArrowLeft=me.ix<-.3};
 P.frame=dt=>{drive();real(dt)};P.S.events.off('update',P.up);P.up=(t,d)=>P.frame(Math.min(d,60)/1000);P.S.events.on('update',P.up)}`);
const look = () => ev(`const a=${F(0)}.PP,b=${F(1)}.PP,f=P=>P.players.map(p=>[p.x,p.y,p.score,p.right+'-'+p.wrong,p.q]),A=f(a),B=f(b);return JSON.stringify({t:[a.t.toFixed(1),b.t.toFixed(1)],off:A.map((p,i)=>Math.round(Math.hypot(p[0]-B[i][0],p[1]-B[i][1]))),scoreA:A.map(p=>p[2]).join(),scoreB:B.map(p=>p[2]).join(),floorA:A.map(p=>p[4]).join(),floorB:B.map(p=>p[4]).join(),sameBanners:a.players.every((p,i)=>JSON.stringify(p.plan.map(q=>q.good))===JSON.stringify(b.players[i].plan.map(q=>q.good))),ownOrder:JSON.stringify(a.players[0].plan.map(q=>q.good))!==JSON.stringify(a.players[1].plan.map(q=>q.good))})`);
for (let n = 0; n < 2; n++) { await sleep(3000); out.push(await look());  }
// lift both to floor 13, so that they climb the last three floors for real
 await ev(`for(const i of [0,1]){const P=${F('i')}.PP,me=P.me;for(let f=me.q;f<13;f++)me.open[f]=1;me.q=me.lv=13;me.on=true;me.rail=false;me.y=1884-1352;me.x=292;me.goal=null}`); await sleep(6000); out.push(await look()); await shot('mp_castle'); out.push(await look());
await until(`${F(0)}.PP.phase==='results'&&${F(1)}.PP.phase==='results'`, 230); await sleep(1000); await shot('mp_castle_end');
out.push(await ev(`return JSON.stringify([0,1].map(i=>{const P=${F('i')}.PP;return {phase:P.phase,ended:+P.t.toFixed(1),top:P.players.map(p=>p.done).join('/'),won:P.won,me:P.me.name,sc:P.players.map(p=>p.name+' '+p.score).join(', ')}}))`));
console.log(out.join('\n'), '| took', Date.now() - T0);
await done();
